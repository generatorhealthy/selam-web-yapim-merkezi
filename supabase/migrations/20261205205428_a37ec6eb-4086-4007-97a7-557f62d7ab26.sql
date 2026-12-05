CREATE TABLE public.specialist_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  specialist_id uuid NOT NULL REFERENCES public.specialists(id) ON DELETE CASCADE,
  asker_name text NOT NULL,
  asker_phone text NOT NULL,
  question text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX specialist_questions_status_idx ON public.specialist_questions(status, created_at DESC);
CREATE INDEX specialist_questions_specialist_idx ON public.specialist_questions(specialist_id);
GRANT SELECT, UPDATE, DELETE ON public.specialist_questions TO authenticated;
GRANT ALL ON public.specialist_questions TO service_role;
ALTER TABLE public.specialist_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Panel can view questions" ON public.specialist_questions FOR SELECT TO authenticated
USING ((SELECT public.is_admin_or_staff()) OR (status='approved' AND EXISTS(SELECT 1 FROM public.specialists s WHERE s.id=specialist_id AND s.user_id=(SELECT auth.uid()))));
CREATE POLICY "Panel can review questions" ON public.specialist_questions FOR UPDATE TO authenticated
USING ((SELECT public.is_admin_or_staff())) WITH CHECK ((SELECT public.is_admin_or_staff()) AND status IN ('pending','approved','rejected'));
CREATE POLICY "Panel can delete questions" ON public.specialist_questions FOR DELETE TO authenticated
USING ((SELECT public.is_admin_or_staff()));
CREATE POLICY panel_gate_required ON public.specialist_questions AS RESTRICTIVE FOR ALL TO authenticated
USING ((SELECT public.panel_gate_ok())) WITH CHECK ((SELECT public.panel_gate_ok()));
CREATE POLICY staff_working_hours_only ON public.specialist_questions AS RESTRICTIVE FOR ALL TO authenticated
USING ((SELECT public.staff_hours_ok())) WITH CHECK ((SELECT public.staff_hours_ok()));

CREATE OR REPLACE FUNCTION public.specialist_question_submit(p_proof_hash text, p_specialist_id uuid, p_name text, p_question text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c appointment_phone_challenges; result uuid;
BEGIN
 IF p_proof_hash !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'phone_verification_required'; END IF;
 IF length(trim(p_name)) NOT BETWEEN 2 AND 100 OR length(trim(p_question)) NOT BETWEEN 10 AND 1000 THEN RAISE EXCEPTION 'invalid_question'; END IF;
 IF NOT EXISTS(SELECT 1 FROM specialists WHERE id=p_specialist_id AND is_active AND COALESCE(profile_only,false)=false) THEN RAISE EXCEPTION 'invalid_specialist'; END IF;
 SELECT * INTO c FROM appointment_phone_challenges WHERE proof_hash=p_proof_hash FOR UPDATE;
 IF NOT FOUND OR c.verified_at IS NULL OR c.expires_at<=clock_timestamp() OR c.consumed_at IS NOT NULL THEN RAISE EXCEPTION 'phone_verification_required'; END IF;
 IF (SELECT count(*) FROM specialist_questions WHERE asker_phone=c.phone AND created_at>now()-interval '1 day')>=5 THEN RAISE EXCEPTION 'too_many_questions'; END IF;
 UPDATE appointment_phone_challenges SET consumed_at=clock_timestamp() WHERE id=c.id;
 INSERT INTO specialist_questions(specialist_id,asker_name,asker_phone,question) VALUES(p_specialist_id,trim(p_name),c.phone,trim(p_question)) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.specialist_question_submit(text,uuid,text,text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.specialist_question_submit(text,uuid,text,text) TO service_role;