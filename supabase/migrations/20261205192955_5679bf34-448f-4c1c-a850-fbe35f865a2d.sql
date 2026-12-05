CREATE OR REPLACE FUNCTION public.guard_customer_billing_amount() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 IF (NEW.amount IS DISTINCT FROM OLD.amount OR NEW.paid_months IS DISTINCT FROM OLD.paid_months)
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