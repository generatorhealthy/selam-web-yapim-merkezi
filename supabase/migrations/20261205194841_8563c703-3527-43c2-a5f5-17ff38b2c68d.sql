CREATE OR REPLACE FUNCTION public.restore_from_backup(p_backup_id bigint, p_table_name text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN IF NOT public.panel_admin_call_ok() THEN RAISE EXCEPTION 'Yetkisiz' USING ERRCODE='42501'; END IF;
PERFORM public.restore_from_backup_impl(p_backup_id,p_table_name); END $$;
CREATE OR REPLACE FUNCTION public.create_full_database_backup(p_backup_type text DEFAULT 'automatic', p_created_by uuid DEFAULT NULL, p_notes text DEFAULT NULL) RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN IF NOT public.panel_admin_call_ok() THEN RAISE EXCEPTION 'Yetkisiz' USING ERRCODE='42501'; END IF;
RETURN public.create_full_database_backup_impl(p_backup_type,p_created_by,p_notes); END $$;