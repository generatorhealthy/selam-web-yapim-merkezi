-- Approved phase 1: no historical row mutation, no provider cancellation.
DO $$
DECLARE j record;
BEGIN
  FOR j IN SELECT jobid FROM cron.job WHERE jobname ILIKE '%iyzico%' OR jobname ILIKE '%hoppa%' OR command ILIKE '%iyzico%' OR command ILIKE '%hoppa%'
  LOOP PERFORM cron.alter_job(j.jobid, active := false); END LOOP;
END $$;

DROP POLICY "Iyzico settings policy" ON public.iyzico_settings;
CREATE POLICY "Admins read retired iyzico settings" ON public.iyzico_settings
FOR SELECT TO authenticated USING (public.is_admin_user());
-- Existing restrictive panel gate, working hours and isolation policies remain.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.iyzico_settings, public.hoppa_subscriptions, public.hoppa_charges FROM PUBLIC, anon, authenticated, service_role;

-- Keep signature/history dependencies without allowing old financial writes.
CREATE OR REPLACE FUNCTION public.settle_iyzico_payment(p_order_id uuid, p_payment_key text, p_subscription_ref text, p_customer_ref text, p_charge_ref text, p_amount numeric, p_currency text, p_paid_at timestamptz, p_source text, p_binding text, p_session_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION 'Retired payment provider' USING ERRCODE = '42501';
END $$;
REVOKE EXECUTE ON FUNCTION public.settle_iyzico_payment(uuid,text,text,text,text,numeric,text,timestamptz,text,text,uuid) FROM PUBLIC, anon, authenticated, service_role;
