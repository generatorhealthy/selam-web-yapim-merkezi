ALTER TABLE public.specialist_questions ADD COLUMN asker_phone_hash text;
UPDATE public.specialist_questions SET asker_phone_hash = encode(extensions.digest(asker_phone,'sha256'),'hex');
ALTER TABLE public.specialist_questions DROP COLUMN asker_phone;
CREATE INDEX specialist_questions_phone_hash_idx ON public.specialist_questions(asker_phone_hash, created_at);
CREATE OR REPLACE FUNCTION public.specialist_question_submit(p_proof_hash text, p_specialist_id uuid, p_name text, p_question text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c appointment_phone_challenges; result uuid; h text;
BEGIN
 IF p_proof_hash !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'phone_verification_required'; END IF;
 IF length(trim(p_name)) NOT BETWEEN 2 AND 100 OR length(trim(p_question)) NOT BETWEEN 10 AND 1000 THEN RAISE EXCEPTION 'invalid_question'; END IF;
 IF NOT EXISTS(SELECT 1 FROM specialists WHERE id=p_specialist_id AND is_active AND COALESCE(profile_only,false)=false) THEN RAISE EXCEPTION 'invalid_specialist'; END IF;
 SELECT * INTO c FROM appointment_phone_challenges WHERE proof_hash=p_proof_hash FOR UPDATE;
 IF NOT FOUND OR c.verified_at IS NULL OR c.expires_at<=clock_timestamp() OR c.consumed_at IS NOT NULL THEN RAISE EXCEPTION 'phone_verification_required'; END IF;
 h := encode(extensions.digest(c.phone,'sha256'),'hex');
 IF (SELECT count(*) FROM specialist_questions WHERE asker_phone_hash=h AND created_at>now()-interval '1 day')>=5 THEN RAISE EXCEPTION 'too_many_questions'; END IF;
 UPDATE appointment_phone_challenges SET consumed_at=clock_timestamp() WHERE id=c.id;
 INSERT INTO specialist_questions(specialist_id,asker_name,asker_phone_hash,question) VALUES(p_specialist_id,trim(p_name),h,trim(p_question)) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.specialist_question_submit(text,uuid,text,text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.specialist_question_submit(text,uuid,text,text) TO service_role;