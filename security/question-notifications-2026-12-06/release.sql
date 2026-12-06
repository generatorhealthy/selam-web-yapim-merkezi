CREATE TABLE public.specialist_question_notifications (
  id uuid PRIMARY KEY REFERENCES public.specialist_questions(id) ON DELETE CASCADE,
  specialist_id uuid NOT NULL REFERENCES public.specialists(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  sms_id uuid NOT NULL UNIQUE
);
REVOKE ALL ON public.specialist_question_notifications FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE(read_at) ON public.specialist_question_notifications TO authenticated;
GRANT ALL ON public.specialist_question_notifications TO service_role;
ALTER TABLE public.specialist_question_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY owner_reads_approved_notifications ON public.specialist_question_notifications
FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.specialists s JOIN public.specialist_questions q ON q.specialist_id=s.id
    WHERE s.id=specialist_question_notifications.specialist_id AND s.user_id=(SELECT auth.uid())
      AND s.is_active IS TRUE AND q.id=specialist_question_notifications.id AND q.status='approved')
);
CREATE POLICY owner_marks_notification_read ON public.specialist_question_notifications
FOR UPDATE TO authenticated USING (
  EXISTS (SELECT 1 FROM public.specialists s JOIN public.specialist_questions q ON q.specialist_id=s.id
    WHERE s.id=specialist_question_notifications.specialist_id AND s.user_id=(SELECT auth.uid())
      AND s.is_active IS TRUE AND q.id=specialist_question_notifications.id AND q.status='approved')
) WITH CHECK (read_at IS NOT NULL);
CREATE POLICY panel_gate_required ON public.specialist_question_notifications AS RESTRICTIVE
FOR ALL TO authenticated USING ((SELECT public.panel_gate_ok())) WITH CHECK ((SELECT public.panel_gate_ok()));
CREATE POLICY staff_working_hours_only ON public.specialist_question_notifications AS RESTRICTIVE
FOR ALL TO authenticated USING ((SELECT public.staff_hours_ok())) WITH CHECK ((SELECT public.staff_hours_ok()));
CREATE INDEX specialist_question_notifications_owner_idx ON public.specialist_question_notifications(specialist_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.notify_approved_specialist_question()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE target_phone text; notice_id uuid; queued_id uuid := gen_random_uuid();
BEGIN
  IF NEW.status <> 'approved' OR OLD.status = 'approved' THEN RETURN NEW; END IF;
  IF auth.uid() IS NULL OR NOT public.is_admin_or_staff() OR NOT public.panel_gate_ok() OR NOT public.staff_hours_ok() THEN
    RAISE EXCEPTION 'question_review_authority_required' USING ERRCODE='42501';
  END IF;
  SELECT s.phone INTO target_phone FROM public.specialists s
    WHERE s.id=NEW.specialist_id AND s.is_active IS TRUE AND COALESCE(s.profile_only,false)=false;
  IF NOT FOUND THEN RAISE EXCEPTION 'question_specialist_inactive'; END IF;
  IF target_phone IS NULL OR length(regexp_replace(target_phone,'[^0-9]','','g')) NOT BETWEEN 10 AND 12 THEN
    RAISE EXCEPTION 'question_specialist_phone_missing';
  END IF;
  INSERT INTO public.specialist_question_notifications(id,specialist_id,sms_id)
    VALUES(NEW.id,NEW.specialist_id,queued_id) ON CONFLICT(id) DO NOTHING RETURNING id INTO notice_id;
  IF notice_id IS NOT NULL THEN
    INSERT INTO public.scheduled_sms(id,phone,message,scheduled_at)
      VALUES(queued_id,target_phone,
        'Doktorum Ol: Size yoneltilen yeni bir soru yonetim tarafindan onaylandi. Uzman panelinizde Gelen Sorular bolumunden gorebilirsiniz. https://doktorumol.com.tr/doktor-paneli',now());
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.notify_approved_specialist_question() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.notify_approved_specialist_question() TO service_role;
CREATE TRIGGER notify_approved_specialist_question AFTER UPDATE OF status ON public.specialist_questions
FOR EACH ROW EXECUTE FUNCTION public.notify_approved_specialist_question();
-- No historical backfill. Existing five-minute scheduled SMS worker handles delivery.
DO $$ BEGIN
  IF EXISTS(SELECT 1 FROM pg_publication WHERE pubname='supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.specialist_question_notifications;
  END IF;
END $$;