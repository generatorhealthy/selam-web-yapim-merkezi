ALTER POLICY "Admin manages all partners" ON public.partners
  USING ((SELECT public.is_admin_user())) WITH CHECK ((SELECT public.is_admin_user()));
ALTER POLICY "Admin manages all referrals" ON public.partner_referrals
  USING ((SELECT public.is_admin_user())) WITH CHECK ((SELECT public.is_admin_user()));

CREATE OR REPLACE FUNCTION public.guard_customer_billing_amount()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.amount IS DISTINCT FROM OLD.amount
    AND NOT (COALESCE(auth.role()='service_role',false)
      OR (session_user IN ('postgres','supabase_admin') AND current_setting('role',true) IN ('none','postgres','supabase_admin'))
      OR (auth.uid() IS NOT NULL AND public.is_admin_user())) THEN
    RAISE EXCEPTION 'customer_billing_admin_required' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.guard_customer_billing_amount() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.guard_customer_billing_amount() TO service_role;
CREATE TRIGGER guard_customer_billing_amount BEFORE UPDATE ON public.automatic_orders
FOR EACH ROW EXECUTE FUNCTION public.guard_customer_billing_amount();
