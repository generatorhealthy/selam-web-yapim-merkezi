-- CANDIDATE ONLY. Existing BEFORE triggers remain authoritative and unchanged.
ALTER POLICY "Authenticated users can create orders" ON public.orders
 WITH CHECK (
  (status='pending' AND approved_at IS NULL AND approved_by IS NULL
   AND payment_transaction_id IS NULL AND subscription_reference_code IS NULL
   AND iyzico_customer_reference_code IS NULL AND coalesce(payment_status,'pending') IN ('pending','failed')
   AND NOT coalesce(invoice_sent,false) AND invoice_number IS NULL AND invoice_date IS NULL
   AND deleted_at IS NULL AND coalesce(is_first_order,true) AND coalesce(subscription_month,1)=1 AND parent_order_id IS NULL)
  OR (auth.uid() IS NOT NULL AND public.is_admin_or_staff_user())
 );
ALTER POLICY "Anyone can create appointments" ON public.appointments
 WITH CHECK (
  (status='pending' AND NOT coalesce(created_by_specialist,false)
   AND admin_review_required AND admin_released_at IS NULL AND admin_released_by IS NULL
   AND (patient_user_id IS NULL OR patient_user_id=auth.uid()))
  OR (auth.uid() IS NOT NULL AND (public.is_admin_or_staff_user()
   OR EXISTS(SELECT 1 FROM public.specialists s WHERE s.id=specialist_id AND s.user_id=auth.uid())))
 );