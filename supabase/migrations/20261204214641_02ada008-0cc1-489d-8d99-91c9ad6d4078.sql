ALTER TABLE public.panel_gate_config ADD COLUMN IF NOT EXISTS paused_on date;
UPDATE public.panel_gate_config SET paused_on = DATE '2026-12-05' WHERE id = 1;
CREATE OR REPLACE FUNCTION public.panel_gate_ok()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT auth.uid() IS NULL
      OR NOT COALESCE((SELECT enabled FROM public.panel_gate_config WHERE id = 1), false)
      OR COALESCE((SELECT paused_on FROM public.panel_gate_config WHERE id = 1) = (now() AT TIME ZONE 'Europe/Istanbul')::date, false)
      OR NOT EXISTS (SELECT 1 FROM public.user_profiles WHERE user_id = auth.uid()
                     AND role IN ('admin','staff','legal','muhasebe','partner'))
      OR EXISTS (SELECT 1 FROM public.panel_gate_sessions s
                 WHERE s.user_id = auth.uid()
                   AND s.session_id::text = (auth.jwt() ->> 'session_id')
                   AND s.expires_at > now());
$$;