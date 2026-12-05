CREATE TABLE public.garanti_checkout_tokens (
  order_id uuid PRIMARY KEY REFERENCES public.orders(id) ON DELETE CASCADE,
  token_hash text NOT NULL CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.garanti_checkout_tokens TO service_role;
ALTER TABLE public.garanti_checkout_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY staff_working_hours_only ON public.garanti_checkout_tokens AS RESTRICTIVE FOR ALL TO authenticated USING ((SELECT public.staff_hours_ok())) WITH CHECK ((SELECT public.staff_hours_ok()));
CREATE POLICY panel_gate_required ON public.garanti_checkout_tokens AS RESTRICTIVE FOR ALL TO authenticated USING ((SELECT public.panel_gate_ok())) WITH CHECK ((SELECT public.panel_gate_ok()));

-- Binds a one-time card checkout secret (hash only) to a fresh pending card order; first writer wins, no read-back.
CREATE OR REPLACE FUNCTION public.register_garanti_checkout(_order_id uuid, _token_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _token_hash IS NULL OR _token_hash !~ '^[0-9a-f]{64}$' THEN RETURN false; END IF;
  IF NOT EXISTS (SELECT 1 FROM orders WHERE id = _order_id AND status = 'pending' AND deleted_at IS NULL
                 AND created_at > now() - interval '15 minutes') THEN RETURN false; END IF;
  INSERT INTO garanti_checkout_tokens(order_id, token_hash) VALUES (_order_id, _token_hash) ON CONFLICT (order_id) DO NOTHING;
  RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.register_garanti_checkout(uuid, text) FROM public;
GRANT EXECUTE ON FUNCTION public.register_garanti_checkout(uuid, text) TO anon, authenticated, service_role;