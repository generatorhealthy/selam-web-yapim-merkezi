-- CANDIDATE ONLY. No historical row updates. Separate release approval required.
CREATE TABLE public.consent_write_receipts (
 log_id uuid PRIMARY KEY REFERENCES public.user_consent_logs(id),
 user_id uuid NOT NULL, recorded_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
GRANT SELECT, INSERT ON public.consent_write_receipts TO service_role;
ALTER TABLE public.consent_write_receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY consent_receipts_service_read ON public.consent_write_receipts FOR SELECT TO service_role USING (true);
CREATE POLICY consent_receipts_service_insert ON public.consent_write_receipts FOR INSERT TO service_role WITH CHECK (true);
CREATE POLICY staff_working_hours_only ON public.consent_write_receipts AS RESTRICTIVE FOR ALL TO authenticated
 USING ((SELECT public.staff_hours_ok())) WITH CHECK ((SELECT public.staff_hours_ok()));
CREATE POLICY panel_gate_required ON public.consent_write_receipts AS RESTRICTIVE FOR ALL TO authenticated
 USING ((SELECT public.panel_gate_ok())) WITH CHECK ((SELECT public.panel_gate_ok()));

CREATE FUNCTION public.guard_consent_provenance() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE role_name text:=coalesce(nullif(current_setting('role',true),'none'),session_user);
 uid uuid:=auth.uid(); verified_email text;
BEGIN
 IF TG_OP<>'INSERT' THEN
  IF EXISTS(SELECT 1 FROM public.consent_write_receipts WHERE log_id=OLD.id) THEN
   RAISE EXCEPTION 'verified_consent_append_only' USING ERRCODE='42501';
  END IF;
  IF TG_OP='DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
 END IF;
 IF role_name='service_role' OR (role_name IN ('postgres','supabase_admin') AND session_user IN ('postgres','supabase_admin')) THEN RETURN NEW; END IF;
 -- Legacy signup is a declaration, not verified account consent. Keep its row,
 -- but never allow it to masquerade as a server-issued receipt.
 IF uid IS NULL THEN
  NEW.user_id:=NULL;
 ELSE
  IF NEW.user_id IS NOT NULL AND NEW.user_id IS DISTINCT FROM uid THEN
   RAISE EXCEPTION 'consent_identity_mismatch' USING ERRCODE='42501';
  END IF;
  SELECT email INTO verified_email FROM auth.users WHERE id=uid;
  NEW.user_id:=uid; NEW.email:=verified_email;
 END IF;
 NEW.source:='legacy_unverified'; NEW.document_hash:=NULL; NEW.ip_address:=NULL;
 NEW.metadata:=jsonb_build_object('verification_method','unverified_legacy');
 NEW.accepted_at:=clock_timestamp();
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.guard_consent_provenance() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER consent_provenance_before BEFORE INSERT OR UPDATE OR DELETE ON public.user_consent_logs
 FOR EACH ROW EXECUTE FUNCTION public.guard_consent_provenance();

CREATE FUNCTION public.receipt_verified_consent() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE role_name text:=coalesce(nullif(current_setting('role',true),'none'),session_user);
BEGIN
 IF role_name='service_role' AND NEW.source='record_consent' AND NEW.user_id IS NOT NULL
  AND NEW.metadata->>'verification_method'='server_getUser'
  AND NEW.document_hash ~ '^[a-f0-9]{64}$'
  AND EXISTS(SELECT 1 FROM auth.users u WHERE u.id=NEW.user_id AND u.email_confirmed_at IS NOT NULL
   AND lower(u.email)=lower(NEW.email)) THEN
  INSERT INTO public.consent_write_receipts(log_id,user_id) VALUES(NEW.id,NEW.user_id);
 END IF;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.receipt_verified_consent() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER consent_receipt_after AFTER INSERT ON public.user_consent_logs
 FOR EACH ROW EXECUTE FUNCTION public.receipt_verified_consent();

ALTER POLICY "Anyone can insert consent logs" ON public.user_consent_logs
 WITH CHECK (source='legacy_unverified'
  AND consent_type IN ('disclosure','explicit_consent','marketing_etk')
  AND (user_id IS NULL OR user_id=auth.uid())
  AND document_hash IS NULL AND metadata->>'verification_method'='unverified_legacy');

CREATE FUNCTION public.has_receipted_advertising_consent(p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 SELECT coalesce((SELECT l.accepted FROM public.user_consent_logs l
 JOIN public.consent_write_receipts r ON r.log_id=l.id AND r.user_id=l.user_id
 WHERE l.user_id=p_user AND l.consent_type='advertising'
 ORDER BY r.recorded_at DESC,r.log_id DESC LIMIT 1),false);
$$;
REVOKE EXECUTE ON FUNCTION public.has_receipted_advertising_consent(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.has_receipted_advertising_consent(uuid) TO service_role;