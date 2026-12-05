-- CANDIDATE ONLY. Release together with the reviewed capability transport and web callers.
-- Old report rows are preserved; no historical row is assigned a new owner.
CREATE TABLE public.analytics_write_capabilities (
 session_id text PRIMARY KEY, kind text NOT NULL, row_id uuid NOT NULL,
 token_hash text NOT NULL, expires_at timestamptz NOT NULL DEFAULT now()+interval '2 days'
);
GRANT SELECT, INSERT ON public.analytics_write_capabilities TO service_role;
ALTER TABLE public.analytics_write_capabilities ENABLE ROW LEVEL SECURITY;
CREATE POLICY analytics_capabilities_service_read ON public.analytics_write_capabilities FOR SELECT TO service_role USING(true);
CREATE POLICY analytics_capabilities_service_insert ON public.analytics_write_capabilities FOR INSERT TO service_role WITH CHECK(true);
CREATE POLICY staff_working_hours_only ON public.analytics_write_capabilities AS RESTRICTIVE FOR ALL TO authenticated
 USING((SELECT public.staff_hours_ok())) WITH CHECK((SELECT public.staff_hours_ok()));
CREATE POLICY panel_gate_required ON public.analytics_write_capabilities AS RESTRICTIVE FOR ALL TO authenticated
 USING((SELECT public.panel_gate_ok())) WITH CHECK((SELECT public.panel_gate_ok()));

CREATE FUNCTION public.open_analytics_capability(p_kind text,p_hash text,p_initial jsonb) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE sid text; rid uuid;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'server_required' USING ERRCODE='42501'; END IF;
 IF p_kind NOT IN ('registration','website') OR p_kind IS NULL OR p_hash IS NULL OR p_hash !~ '^[a-f0-9]{64}$'
  OR jsonb_typeof(p_initial) IS DISTINCT FROM 'object' OR octet_length(p_initial::text)>12000 THEN RAISE EXCEPTION 'analytics_input_invalid'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_object_keys(p_initial) k WHERE k NOT IN ('visitor_id','referrer','utm_source','utm_medium','utm_campaign','utm_content','utm_term','landing_url','user_agent','device_type','page_url')) THEN RAISE EXCEPTION 'analytics_server_fields_forbidden'; END IF;
 sid:=CASE WHEN p_kind='registration' THEN 'reg_' ELSE 'session_' END||gen_random_uuid()::text;
 IF p_kind='registration' THEN
  INSERT INTO public.registration_analytics(session_id,visitor_id,referrer,utm_source,utm_medium,utm_campaign,utm_content,utm_term,landing_url,user_agent,device_type,current_step,max_step_reached,completed)
  VALUES(sid,p_initial->>'visitor_id',p_initial->>'referrer',p_initial->>'utm_source',p_initial->>'utm_medium',p_initial->>'utm_campaign',p_initial->>'utm_content',p_initial->>'utm_term',p_initial->>'landing_url',p_initial->>'user_agent',p_initial->>'device_type',1,1,false) RETURNING id INTO rid;
 ELSE
  IF length(coalesce(p_initial->>'page_url','')) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'page_required'; END IF;
  INSERT INTO public.website_analytics(session_id,page_url,referrer,user_agent)
  VALUES(sid,p_initial->>'page_url',p_initial->>'referrer',p_initial->>'user_agent') RETURNING id INTO rid;
 END IF;
 INSERT INTO public.analytics_write_capabilities(session_id,kind,row_id,token_hash) VALUES(sid,p_kind,rid,p_hash);
 RETURN sid;
END $$;
REVOKE EXECUTE ON FUNCTION public.open_analytics_capability(text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.open_analytics_capability(text,text,jsonb) TO service_role;

CREATE FUNCTION public.update_analytics_capability(p_session text,p_hash text,p_patch jsonb) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE c public.analytics_write_capabilities; step int; seconds int;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'server_required' USING ERRCODE='42501'; END IF;
 SELECT * INTO c FROM public.analytics_write_capabilities WHERE session_id=p_session AND token_hash=p_hash AND expires_at>now() FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'analytics_capability_denied' USING ERRCODE='42501'; END IF;
 IF jsonb_typeof(p_patch) IS DISTINCT FROM 'object' OR octet_length(p_patch::text)>24000 THEN RAISE EXCEPTION 'analytics_input_invalid'; END IF;
 IF c.kind='registration' THEN
  IF EXISTS(SELECT 1 FROM jsonb_object_keys(p_patch) k WHERE k NOT IN ('current_step','step_timestamps','click_events','time_on_page','left')) THEN RAISE EXCEPTION 'analytics_server_fields_forbidden'; END IF;
  step:=(p_patch->>'current_step')::int; seconds:=(p_patch->>'time_on_page')::int;
  IF (step IS NOT NULL AND step NOT BETWEEN 1 AND 10) OR (seconds IS NOT NULL AND seconds NOT BETWEEN 0 AND 172800)
   OR (p_patch ? 'step_timestamps' AND (jsonb_typeof(p_patch->'step_timestamps')<>'object' OR octet_length((p_patch->'step_timestamps')::text)>4000))
   OR (p_patch ? 'click_events' AND (jsonb_typeof(p_patch->'click_events')<>'array' OR octet_length((p_patch->'click_events')::text)>20000)) THEN RAISE EXCEPTION 'analytics_input_invalid'; END IF;
  UPDATE public.registration_analytics SET current_step=coalesce(step,current_step),max_step_reached=greatest(coalesce(max_step_reached,1),coalesce(step,1)),
   time_on_page=greatest(coalesce(time_on_page,0),coalesce(seconds,0)),
   step_timestamps=coalesce(step_timestamps,'{}'::jsonb)||coalesce(p_patch->'step_timestamps','{}'::jsonb),
   click_events=coalesce(p_patch->'click_events',click_events),last_activity_at=clock_timestamp(),
   left_at=CASE WHEN (p_patch->>'left')::boolean THEN clock_timestamp() ELSE left_at END WHERE id=c.row_id AND session_id=c.session_id;
 ELSE
  IF EXISTS(SELECT 1 FROM jsonb_object_keys(p_patch) k WHERE k<>'page_url') THEN RAISE EXCEPTION 'analytics_server_fields_forbidden'; END IF;
  IF p_patch ? 'page_url' AND length(coalesce(p_patch->>'page_url','')) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'page_required'; END IF;
  UPDATE public.website_analytics SET page_url=coalesce(p_patch->>'page_url',page_url),last_active=clock_timestamp() WHERE id=c.row_id AND session_id=c.session_id;
 END IF;
 RETURN FOUND;
END $$;
REVOKE EXECUTE ON FUNCTION public.update_analytics_capability(text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.update_analytics_capability(text,text,jsonb) TO service_role;

CREATE FUNCTION public.complete_analytics_registration(p_session text,p_hash text,p_user uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE c public.analytics_write_capabilities; verified_email text;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'server_required' USING ERRCODE='42501'; END IF;
 SELECT * INTO c FROM public.analytics_write_capabilities WHERE session_id=p_session AND kind='registration' AND token_hash=p_hash AND expires_at>now() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'analytics_capability_denied' USING ERRCODE='42501'; END IF;
 SELECT email INTO verified_email FROM auth.users WHERE id=p_user AND email_confirmed_at IS NOT NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'verified_user_required' USING ERRCODE='42501'; END IF;
 UPDATE public.registration_analytics SET completed=true,specialist_user_id=p_user,specialist_email=verified_email,last_activity_at=clock_timestamp()
 WHERE id=c.row_id AND (specialist_user_id IS NULL OR specialist_user_id=p_user);
 IF NOT FOUND THEN RAISE EXCEPTION 'analytics_identity_conflict' USING ERRCODE='42501'; END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.complete_analytics_registration(text,text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.complete_analytics_registration(text,text,uuid) TO service_role;

-- Requires capability-aware web transport before this cutover is approved.
DROP POLICY "Anyone can insert registration analytics" ON public.registration_analytics;
DROP POLICY "Update recent session analytics" ON public.registration_analytics;
DROP POLICY "Allow analytics tracking inserts" ON public.website_analytics;
DROP POLICY "Session analytics update" ON public.website_analytics;
REVOKE INSERT, UPDATE ON public.registration_analytics,public.website_analytics FROM anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.update_registration_analytics(text,integer,jsonb,jsonb,integer,boolean,boolean) FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.attach_signup_identity_to_analytics(text,uuid,text,text) FROM PUBLIC,anon,authenticated;