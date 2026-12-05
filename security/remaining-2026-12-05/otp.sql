-- OFFLINE: not a migration and not applied to production.
-- Existing otp_codes shape must be verified before separately approved integration.
CREATE OR REPLACE FUNCTION public.issue_specialist_otp(p_phone text, p_user_id uuid, p_code text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF p_phone IS NULL OR p_phone !~ '^905[0-9]{9}$' OR p_code IS NULL OR p_code !~ '^[0-9]{6}$' OR p_user_id IS NULL THEN RETURN false; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('specialist-otp:' || p_phone, 0));
  IF NOT EXISTS (SELECT 1 FROM public.specialists WHERE user_id = p_user_id AND is_active IS TRUE) THEN RETURN false; END IF;
  IF (SELECT count(*) FROM public.otp_codes WHERE phone = p_phone AND created_at > clock_timestamp() - interval '10 minutes') >= 3 THEN RETURN false; END IF;
  UPDATE public.otp_codes SET is_used = true WHERE phone = p_phone AND is_used IS FALSE;
  INSERT INTO public.otp_codes(phone, user_id, code, expires_at, failed_attempts, is_used)
    VALUES(p_phone, p_user_id, p_code, clock_timestamp() + interval '5 minutes', 0, false);
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.issue_specialist_otp(text,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.issue_specialist_otp(text,uuid,text) TO service_role;

CREATE OR REPLACE FUNCTION public.consume_specialist_otp(p_phone text, p_code text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE challenge public.otp_codes%ROWTYPE; attempts integer;
BEGIN
  IF p_phone IS NULL OR p_phone !~ '^905[0-9]{9}$' THEN RETURN NULL; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('specialist-otp:' || p_phone, 0));
  SELECT * INTO challenge FROM public.otp_codes WHERE phone = p_phone AND is_used IS FALSE
    ORDER BY created_at DESC,id DESC LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF challenge.expires_at <= clock_timestamp() OR challenge.user_id IS NULL OR coalesce(challenge.failed_attempts,0) >= 5 THEN
    UPDATE public.otp_codes SET is_used = true WHERE id = challenge.id; RETURN NULL;
  END IF;
  IF p_code IS NULL OR p_code !~ '^[0-9]{6}$' OR p_code <> challenge.code THEN
    attempts := coalesce(challenge.failed_attempts,0) + 1;
    UPDATE public.otp_codes SET failed_attempts = attempts,is_used = (attempts >= 5) WHERE id = challenge.id;
    RETURN NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.specialists WHERE user_id = challenge.user_id AND is_active IS TRUE) THEN
    UPDATE public.otp_codes SET is_used = true WHERE id = challenge.id; RETURN NULL;
  END IF;
  UPDATE public.otp_codes SET is_used = true WHERE id = challenge.id;
  RETURN challenge.user_id;
END $$;
REVOKE ALL ON FUNCTION public.consume_specialist_otp(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.consume_specialist_otp(text,text) TO service_role;