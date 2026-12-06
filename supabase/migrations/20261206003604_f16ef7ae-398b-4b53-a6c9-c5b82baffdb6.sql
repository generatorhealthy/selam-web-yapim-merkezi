CREATE OR REPLACE FUNCTION public.registration_staff_for(_uid uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE lower(u.email)
    WHEN 'songul@doktorumol.com.tr' THEN 'Songül'
    WHEN 'sema@doktorumol.com.tr' THEN 'Sema'
    WHEN 'ali@ali.com' THEN 'İrem'
    WHEN 'muhasebe@doktorumol.com.tr' THEN 'Fatih'
  END FROM auth.users u WHERE u.id = _uid
$$;
REVOKE EXECUTE ON FUNCTION public.registration_staff_for(uuid) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.my_registration_staff_name()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.registration_staff_for(auth.uid())
$$;
REVOKE EXECUTE ON FUNCTION public.my_registration_staff_name() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_registration_staff_name() TO authenticated;

CREATE OR REPLACE FUNCTION public.stamp_staff_registration_owner()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n text;
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' THEN NEW.staff_name := OLD.staff_name; NEW.created_by := OLD.created_by; RETURN NEW; END IF;
  n := public.registration_staff_for(auth.uid());
  IF n IS NULL THEN RAISE EXCEPTION 'Bu hesap kayıt personeline bağlı değil.'; END IF;
  NEW.staff_name := n; NEW.created_by := auth.uid();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_stamp_staff_registration_owner ON public.staff_registrations;
CREATE TRIGGER trg_stamp_staff_registration_owner BEFORE INSERT OR UPDATE ON public.staff_registrations
FOR EACH ROW EXECUTE FUNCTION public.stamp_staff_registration_owner();