SELECT cron.unschedule('hoppa-recurring-daily-v1');

REVOKE SELECT ON public.hoppa_subscriptions, public.hoppa_charges FROM authenticated;

ALTER TABLE public.garanti_settings
  ALTER COLUMN package_providers
  SET DEFAULT '{"expert_os":"garanti","expert_os_plus":"garanti"}'::jsonb;