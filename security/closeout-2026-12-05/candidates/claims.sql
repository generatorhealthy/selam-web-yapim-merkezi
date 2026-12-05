-- OFFLINE CANDIDATE ONLY. No deployed migrations, triggers or release changes.
CREATE TABLE public.outbound_action_claims (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 action text NOT NULL, resource_id uuid NOT NULL, actor_id uuid NOT NULL,
 state text NOT NULL DEFAULT 'claimed',
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(), completed_at timestamptz,
 UNIQUE (action, resource_id)
);
GRANT SELECT, INSERT, UPDATE ON public.outbound_action_claims TO service_role;
ALTER TABLE public.outbound_action_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY outbound_claims_service ON public.outbound_action_claims FOR ALL TO service_role USING(true) WITH CHECK(true);
CREATE POLICY staff_working_hours_only ON public.outbound_action_claims AS RESTRICTIVE FOR ALL TO authenticated
 USING((SELECT public.staff_hours_ok())) WITH CHECK((SELECT public.staff_hours_ok()));
CREATE POLICY panel_gate_required ON public.outbound_action_claims AS RESTRICTIVE FOR ALL TO authenticated
 USING((SELECT public.panel_gate_ok())) WITH CHECK((SELECT public.panel_gate_ok()));

CREATE FUNCTION public.claim_outbound_action_v1(p_action text,p_resource uuid,p_actor uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE claim_id uuid;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'service_required' USING ERRCODE='42501'; END IF;
 IF p_actor IS NULL OR p_resource IS NULL OR p_action NOT IN ('disclosure','referral_whatsapp','meta_event','bulk_email') THEN
  RAISE EXCEPTION 'invalid_claim' USING ERRCODE='22023';
 END IF;
 INSERT INTO public.outbound_action_claims(action,resource_id,actor_id) VALUES(p_action,p_resource,p_actor)
 ON CONFLICT(action,resource_id) DO NOTHING RETURNING id INTO claim_id;
 RETURN claim_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.claim_outbound_action_v1(text,uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_outbound_action_v1(text,uuid,uuid) TO service_role;

CREATE FUNCTION public.finish_outbound_action_v1(p_claim uuid,p_state text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE changed integer;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'service_required' USING ERRCODE='42501'; END IF;
 IF p_state NOT IN ('sent','unknown') THEN RAISE EXCEPTION 'invalid_state' USING ERRCODE='22023'; END IF;
 UPDATE public.outbound_action_claims SET state=p_state,completed_at=clock_timestamp() WHERE id=p_claim AND state='claimed';
 GET DIAGNOSTICS changed=ROW_COUNT;
 RETURN changed=1;
END $$;
REVOKE EXECUTE ON FUNCTION public.finish_outbound_action_v1(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.finish_outbound_action_v1(uuid,text) TO service_role;

-- Only confirmed account registration stages, never caller-supplied PII or a prebuilt payload.
CREATE FUNCTION public.enqueue_registration_capi_v1(p_user uuid,p_specialist uuid,p_name text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE registered_at timestamptz; inserted uuid; v_key text;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'service_required' USING ERRCODE='42501'; END IF;
 IF p_user IS NULL OR p_specialist IS NULL OR p_name NOT IN ('Lead','CompleteRegistration') THEN RAISE EXCEPTION 'invalid_event' USING ERRCODE='22023'; END IF;
 SELECT s.created_at INTO registered_at FROM public.specialists s JOIN auth.users u ON u.id=s.user_id
 WHERE s.id=p_specialist AND s.user_id=p_user AND u.email_confirmed_at IS NOT NULL;
 IF registered_at IS NULL THEN RAISE EXCEPTION 'registration_unavailable' USING ERRCODE='42501'; END IF;
 IF NOT public.has_receipted_advertising_consent(p_user) THEN RETURN 'held'; END IF;
 v_key:=lower(p_name)||'_'||p_user::text;
 INSERT INTO public.meta_capi_events(event_key,event_id,event_name,user_id,payload,status)
 VALUES(v_key,v_key,p_name,p_user,jsonb_build_object('event_time',registered_at,'provenance','server_registration_v1'),'pending')
 ON CONFLICT(event_key) DO NOTHING RETURNING id INTO inserted;
 RETURN CASE WHEN inserted IS NULL THEN 'duplicate' ELSE 'created' END;
END $$;
REVOKE EXECUTE ON FUNCTION public.enqueue_registration_capi_v1(uuid,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.enqueue_registration_capi_v1(uuid,uuid,text) TO service_role;

CREATE TABLE public.bulk_email_batches (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), approved_by uuid NOT NULL,
 approved_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 recipients jsonb NOT NULL, subject text NOT NULL, html_content text NOT NULL
);
GRANT SELECT, INSERT ON public.bulk_email_batches TO service_role;
ALTER TABLE public.bulk_email_batches ENABLE ROW LEVEL SECURITY;
CREATE POLICY bulk_batches_service_read ON public.bulk_email_batches FOR SELECT TO service_role USING(true);
CREATE POLICY bulk_batches_service_insert ON public.bulk_email_batches FOR INSERT TO service_role WITH CHECK(true);
CREATE POLICY staff_working_hours_only ON public.bulk_email_batches AS RESTRICTIVE FOR ALL TO authenticated
 USING((SELECT public.staff_hours_ok())) WITH CHECK((SELECT public.staff_hours_ok()));
CREATE POLICY panel_gate_required ON public.bulk_email_batches AS RESTRICTIVE FOR ALL TO authenticated
 USING((SELECT public.panel_gate_ok())) WITH CHECK((SELECT public.panel_gate_ok()));

CREATE FUNCTION public.prepare_bulk_email_v1(p_actor uuid,p_recipients jsonb,p_subject text,p_html text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE batch_id uuid; recipient jsonb;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'service_required' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.user_profiles p JOIN auth.users u ON u.id=p.user_id
   WHERE p.user_id=p_actor AND p.role::text='admin' AND p.is_approved=true AND u.email_confirmed_at IS NOT NULL) THEN
  RAISE EXCEPTION 'admin_required' USING ERRCODE='42501';
 END IF;
 IF p_subject IS NULL OR length(trim(p_subject))=0 OR length(p_subject)>250 OR p_html IS NULL
  OR length(trim(p_html))=0 OR length(p_html)>200000 OR p_recipients IS NULL OR jsonb_typeof(p_recipients)<>'array' THEN
  RAISE EXCEPTION 'invalid_batch' USING ERRCODE='22023';
 END IF;
 IF jsonb_array_length(p_recipients)<1 OR jsonb_array_length(p_recipients)>500 THEN RAISE EXCEPTION 'invalid_recipients' USING ERRCODE='22023'; END IF;
 FOR recipient IN SELECT value FROM jsonb_array_elements(p_recipients) LOOP
  IF jsonb_typeof(recipient)<>'object' OR jsonb_typeof(recipient->'email') IS DISTINCT FROM 'string'
   OR length(recipient->>'email')>254 OR recipient->>'email' !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
   OR (recipient ? 'name' AND (jsonb_typeof(recipient->'name') IS DISTINCT FROM 'string' OR length(recipient->>'name')>200))
   OR EXISTS(SELECT 1 FROM jsonb_object_keys(recipient) k WHERE k NOT IN ('email','name')) THEN
   RAISE EXCEPTION 'invalid_recipient' USING ERRCODE='22023';
  END IF;
 END LOOP;
 INSERT INTO public.bulk_email_batches(approved_by,recipients,subject,html_content)
 VALUES(p_actor,p_recipients,p_subject,p_html) RETURNING id INTO batch_id;
 RETURN batch_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.prepare_bulk_email_v1(uuid,jsonb,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.prepare_bulk_email_v1(uuid,jsonb,text,text) TO service_role;