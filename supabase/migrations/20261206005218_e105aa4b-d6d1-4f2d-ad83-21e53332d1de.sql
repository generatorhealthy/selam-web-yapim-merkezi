DROP POLICY "Panel can view questions" ON public.specialist_questions;
CREATE POLICY "Panel can view questions" ON public.specialist_questions FOR SELECT
USING ((SELECT is_admin_or_staff()) OR (status = 'approved' AND EXISTS (SELECT 1 FROM specialists s WHERE s.id = specialist_questions.specialist_id AND s.user_id = (SELECT auth.uid()) AND s.is_active IS TRUE)));

DROP POLICY "Test results read policy" ON public.test_results;
CREATE POLICY "Test results read policy" ON public.test_results FOR SELECT
USING (is_admin_user() OR EXISTS (SELECT 1 FROM specialists s WHERE s.id = test_results.specialist_id AND s.user_id = auth.uid() AND s.is_active IS TRUE));

DROP POLICY "Specialists manage their own referral notes" ON public.client_referral_notes;
CREATE POLICY "Specialists manage their own referral notes" ON public.client_referral_notes FOR ALL
USING (EXISTS (SELECT 1 FROM specialists s WHERE s.id = client_referral_notes.specialist_id AND s.user_id = auth.uid() AND s.is_active IS TRUE))
WITH CHECK (EXISTS (SELECT 1 FROM specialists s WHERE s.id = client_referral_notes.specialist_id AND s.user_id = auth.uid() AND s.is_active IS TRUE));