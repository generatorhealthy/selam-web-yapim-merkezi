DROP POLICY IF EXISTS "Admin staff muhasebe view bank transfer notifications" ON public.bank_transfer_notifications;
CREATE POLICY "Admins view bank transfer notifications"
ON public.bank_transfer_notifications FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_profiles up WHERE up.user_id = auth.uid() AND up.role = 'admin' AND up.is_approved = true));