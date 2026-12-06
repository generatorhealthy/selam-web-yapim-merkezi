CREATE OR REPLACE FUNCTION public.get_growth_target_revenue()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE r jsonb;
BEGIN
  IF NOT (public.is_admin_user() AND public.panel_gate_ok()) THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;
  WITH s AS (SELECT lower(trim(email)) e FROM specialists WHERE is_active),
  m AS (SELECT DISTINCT ON (lower(trim(customer_email))) lower(trim(customer_email)) e, amount
        FROM automatic_orders ORDER BY lower(trim(customer_email)), is_active DESC, created_at DESC)
  SELECT jsonb_build_object('revenue', coalesce(sum(m.amount),0), 'matched', count(m.e), 'active', count(*))
  INTO r FROM s LEFT JOIN m ON m.e = s.e;
  RETURN r;
END $$;
REVOKE EXECUTE ON FUNCTION public.get_growth_target_revenue() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_growth_target_revenue() TO authenticated, service_role;