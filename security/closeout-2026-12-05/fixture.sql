-- Explicit minimal SYNTHETIC fixture, never a production migration or historical replay.
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,email_confirmed_at timestamptz);
CREATE TABLE public.user_profiles(user_id uuid PRIMARY KEY,role text,is_approved boolean);
CREATE TABLE public.specialists(id uuid PRIMARY KEY,user_id uuid,created_at timestamptz);
CREATE TABLE public.synthetic_ad_receipts(user_id uuid PRIMARY KEY,accepted boolean);
CREATE FUNCTION public.staff_hours_ok() RETURNS boolean LANGUAGE sql AS $$SELECT true$$;
CREATE FUNCTION public.panel_gate_ok() RETURNS boolean LANGUAGE sql AS $$SELECT true$$;
CREATE FUNCTION public.has_receipted_advertising_consent(p_user uuid) RETURNS boolean LANGUAGE sql AS $$
 SELECT coalesce((SELECT accepted FROM public.synthetic_ad_receipts WHERE user_id=p_user),false)
$$;
CREATE TABLE public.meta_capi_events(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),event_key text UNIQUE,event_id text,
 event_name text,user_id uuid,payload jsonb,status text);
INSERT INTO auth.users VALUES('11111111-1111-4111-8111-111111111111','owner@example.invalid','2026-12-05T12:00:00Z');
INSERT INTO public.user_profiles VALUES('11111111-1111-4111-8111-111111111111','admin',true);
INSERT INTO public.specialists VALUES('33333333-3333-4333-8333-333333333333','11111111-1111-4111-8111-111111111111','2026-12-05T11:00:00Z');
INSERT INTO public.synthetic_ad_receipts VALUES('11111111-1111-4111-8111-111111111111',true);