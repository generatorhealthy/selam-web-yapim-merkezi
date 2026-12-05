ALTER POLICY "Admin muhasebe update bank transfer notifications" ON public.bank_transfer_notifications
 USING (EXISTS (SELECT 1 FROM public.user_profiles up WHERE up.user_id = auth.uid() AND up.role = ANY (ARRAY['admin'::public.user_role,'muhasebe'::public.user_role]) AND up.is_approved = true))
 WITH CHECK (EXISTS (SELECT 1 FROM public.user_profiles up WHERE up.user_id = auth.uid() AND up.role = ANY (ARRAY['admin'::public.user_role,'muhasebe'::public.user_role]) AND up.is_approved = true));
ALTER POLICY "Admin staff muhasebe view bank transfer notifications" ON public.bank_transfer_notifications
 USING (EXISTS (SELECT 1 FROM public.user_profiles up WHERE up.user_id = auth.uid() AND up.role = ANY (ARRAY['admin'::public.user_role,'staff'::public.user_role,'muhasebe'::public.user_role]) AND up.is_approved = true));
ALTER POLICY "Admin delete bank transfer notifications" ON public.bank_transfer_notifications
 USING ((SELECT public.is_admin_user()));
ALTER POLICY "Legal proceedings consolidated policy" ON public.legal_proceedings TO authenticated;