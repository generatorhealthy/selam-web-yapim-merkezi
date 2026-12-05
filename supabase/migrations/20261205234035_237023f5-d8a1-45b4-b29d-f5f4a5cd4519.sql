CREATE TABLE public.staff_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_name text NOT NULL CHECK (staff_name IN ('Fatih','İrem','Sema','Songül')),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 30),
  email text CHECK (email IS NULL OR char_length(email) <= 200),
  user_role text NOT NULL DEFAULT 'Uzman' CHECK (char_length(user_role) <= 40),
  specialty text CHECK (specialty IS NULL OR char_length(specialty) <= 120),
  city text CHECK (city IS NULL OR char_length(city) <= 60),
  education text CHECK (education IS NULL OR char_length(education) <= 200),
  university text CHECK (university IS NULL OR char_length(university) <= 200),
  experience_years integer CHECK (experience_years IS NULL OR experience_years BETWEEN 0 AND 70),
  consultation_types text[] NOT NULL DEFAULT '{}',
  address text CHECK (address IS NULL OR char_length(address) <= 1000),
  registration_date date NOT NULL DEFAULT (now() AT TIME ZONE 'Europe/Istanbul')::date,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed','draft')),
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX staff_registrations_date_idx ON public.staff_registrations (registration_date DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff_registrations TO authenticated;
GRANT ALL ON public.staff_registrations TO service_role;
ALTER TABLE public.staff_registrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin and staff manage staff registrations" ON public.staff_registrations FOR ALL TO authenticated
  USING (public.is_admin_or_staff_user()) WITH CHECK (public.is_admin_or_staff_user());
CREATE POLICY panel_gate_required ON public.staff_registrations AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.panel_gate_ok())) WITH CHECK ((SELECT public.panel_gate_ok()));
CREATE POLICY staff_working_hours_only ON public.staff_registrations AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.staff_hours_ok())) WITH CHECK ((SELECT public.staff_hours_ok()));
CREATE POLICY reels_team_isolation ON public.staff_registrations AS RESTRICTIVE FOR ALL TO authenticated
  USING (NOT public.has_reels_team_access()) WITH CHECK (NOT public.has_reels_team_access());
CREATE TRIGGER staff_registrations_updated_at BEFORE UPDATE ON public.staff_registrations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Hedef paneli: aktif müşteri, aylık/haftalık kazanım ve kanal dağılımı (yalnız admin)
CREATE OR REPLACE FUNCTION public.get_growth_target_stats()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE r jsonb;
BEGIN
  IF NOT (public.is_admin_user() AND public.panel_gate_ok()) THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;
  WITH ao AS (
    SELECT lower(trim(customer_email)) email, is_active, created_at, updated_at FROM automatic_orders
  ), ch AS (
    SELECT DISTINCT ON (ao.email) ao.email,
      CASE
        WHEN ra.ref_code IS NOT NULL THEN 'referral'
        WHEN lower(coalesce(ra.utm_source,'')) ~ '(facebook|instagram|meta|fb|ig)' THEN 'social'
        WHEN lower(coalesce(ra.utm_medium,'')) ~ '(cpc|paid|ads)' OR lower(coalesce(ra.utm_source,'')) ~ 'google' AND coalesce(ra.utm_medium,'')<>'' THEN 'ads'
        WHEN lower(coalesce(ra.referrer,'')) ~ '(google|bing|yandex|yahoo)' THEN 'organic'
        WHEN ra.id IS NULL THEN 'unknown'
        ELSE 'direct'
      END channel
    FROM ao LEFT JOIN registration_analytics ra ON lower(trim(ra.specialist_email)) = ao.email
    WHERE ao.is_active
    ORDER BY ao.email, ra.created_at ASC NULLS LAST
  )
  SELECT jsonb_build_object(
    'active', (SELECT count(*) FROM ao WHERE is_active),
    'total', (SELECT count(*) FROM ao),
    'inactive_this_month', (SELECT count(*) FROM ao WHERE NOT is_active AND updated_at >= date_trunc('month', now() AT TIME ZONE 'Europe/Istanbul') AT TIME ZONE 'Europe/Istanbul'),
    'monthly', (SELECT coalesce(jsonb_agg(jsonb_build_object('month', m, 'new', n) ORDER BY m), '[]') FROM (
        SELECT to_char(date_trunc('month', created_at AT TIME ZONE 'Europe/Istanbul'), 'YYYY-MM') m, count(*) n
        FROM ao WHERE created_at >= now() - interval '13 months' GROUP BY 1) x),
    'daily', (SELECT coalesce(jsonb_agg(jsonb_build_object('day', d, 'new', n) ORDER BY d), '[]') FROM (
        SELECT to_char((created_at AT TIME ZONE 'Europe/Istanbul')::date, 'YYYY-MM-DD') d, count(*) n
        FROM ao WHERE created_at >= now() - interval '70 days' GROUP BY 1) y),
    'channels', (SELECT coalesce(jsonb_object_agg(channel, n), '{}') FROM (SELECT channel, count(*) n FROM ch GROUP BY 1) z)
  ) INTO r;
  RETURN r;
END $$;
REVOKE EXECUTE ON FUNCTION public.get_growth_target_stats() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_growth_target_stats() TO authenticated, service_role;