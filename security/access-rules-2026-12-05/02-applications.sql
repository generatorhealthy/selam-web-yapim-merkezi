-- CANDIDATE ONLY. Preserve public submissions and existing staff update policies.
CREATE FUNCTION public.guard_application_initial_state() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE role_name text:=coalesce(nullif(current_setting('role',true),'none'),session_user);
BEGIN
 IF role_name='service_role' OR (role_name IN ('postgres','supabase_admin') AND session_user IN ('postgres','supabase_admin'))
 OR (auth.uid() IS NOT NULL AND public.is_admin_or_staff_user()) THEN RETURN NEW; END IF;
 IF TG_TABLE_NAME='specialist_applications' THEN
  IF NEW.status IS DISTINCT FROM 'yeni' OR NEW.handled_by IS NOT NULL OR NEW.handled_by_user_id IS NOT NULL OR NEW.notes IS NOT NULL THEN
   RAISE EXCEPTION 'application_management_fields_forbidden' USING ERRCODE='42501';
  END IF;
 ELSE
  IF NEW.status IS DISTINCT FROM 'new' OR NEW.admin_notes IS NOT NULL THEN
   RAISE EXCEPTION 'application_management_fields_forbidden' USING ERRCODE='42501';
  END IF;
 END IF;
 NEW.created_at:=clock_timestamp(); NEW.updated_at:=NEW.created_at;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.guard_application_initial_state() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER application_initial_state BEFORE INSERT ON public.specialist_applications
 FOR EACH ROW EXECUTE FUNCTION public.guard_application_initial_state();
CREATE TRIGGER application_initial_state BEFORE INSERT ON public.career_applications
 FOR EACH ROW EXECUTE FUNCTION public.guard_application_initial_state();
ALTER POLICY "Anyone can submit applications" ON public.specialist_applications
 WITH CHECK (status='yeni' AND handled_by IS NULL AND handled_by_user_id IS NULL AND notes IS NULL
  OR (auth.uid() IS NOT NULL AND public.is_admin_or_staff_user()));
ALTER POLICY "Anyone can submit career applications" ON public.career_applications
 WITH CHECK (status='new' AND admin_notes IS NULL OR (auth.uid() IS NOT NULL AND public.is_admin_or_staff_user()));