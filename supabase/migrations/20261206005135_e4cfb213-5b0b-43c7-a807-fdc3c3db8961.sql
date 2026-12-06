DROP POLICY "Specialists and staff can view appointments" ON public.appointments;
CREATE POLICY "Specialists and staff can view appointments" ON public.appointments FOR SELECT
USING ((specialist_id IN (SELECT s.id FROM specialists s WHERE s.user_id = (SELECT auth.uid()) AND s.is_active IS TRUE))
  OR (SELECT is_admin_user()) OR (SELECT is_admin_or_staff_user()));