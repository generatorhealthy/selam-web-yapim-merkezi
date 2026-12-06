REVOKE ALL ON public.specialist_question_notifications FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE(read_at) ON public.specialist_question_notifications TO authenticated;
GRANT ALL ON public.specialist_question_notifications TO service_role;