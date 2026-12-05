CREATE OR REPLACE FUNCTION public.get_growth_target_stats()
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE r jsonb;
BEGIN
  IF NOT (public.is_admin_user() AND public.panel_gate_ok()) THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;
  WITH ao AS (
    SELECT lower(trim(email)) email, coalesce(is_active,false) is_active, created_at, updated_at FROM specialists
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
        FROM ao WHERE is_active AND created_at >= now() - interval '13 months' GROUP BY 1) x),
    'daily', (SELECT coalesce(jsonb_agg(jsonb_build_object('day', d, 'new', n) ORDER BY d), '[]') FROM (
        SELECT to_char((created_at AT TIME ZONE 'Europe/Istanbul')::date, 'YYYY-MM-DD') d, count(*) n
        FROM ao WHERE is_active AND created_at >= now() - interval '70 days' GROUP BY 1) y),
    'channels', (SELECT coalesce(jsonb_object_agg(channel, n), '{}') FROM (SELECT channel, count(*) n FROM ch GROUP BY 1) z)
  ) INTO r;
  RETURN r;
END $function$;