-- 1) Yedek ve yönetici RPC'lerine panel güvenlik kapısı (sarmalayıcı)
ALTER FUNCTION public.create_full_database_backup(text,uuid,text) RENAME TO create_full_database_backup_impl;
ALTER FUNCTION public.restore_from_backup(bigint,text) RENAME TO restore_from_backup_impl;
ALTER FUNCTION public.list_database_backups() RENAME TO list_database_backups_impl;
ALTER FUNCTION public.admin_update_specialist_slug(uuid,text) RENAME TO admin_update_specialist_slug_impl;
REVOKE ALL ON FUNCTION public.create_full_database_backup_impl(text,uuid,text), public.restore_from_backup_impl(bigint,text), public.list_database_backups_impl(), public.admin_update_specialist_slug_impl(uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_full_database_backup_impl(text,uuid,text), public.restore_from_backup_impl(bigint,text), public.list_database_backups_impl(), public.admin_update_specialist_slug_impl(uuid,text) TO service_role;

CREATE OR REPLACE FUNCTION public.panel_admin_call_ok() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT auth.uid() IS NULL AND (COALESCE(auth.role(),'')='service_role' OR session_user IN ('postgres','supabase_admin'))
      OR (auth.uid() IS NOT NULL AND COALESCE(public.is_admin_user(),false) AND COALESCE(public.panel_gate_ok(),false));
$$;
REVOKE ALL ON FUNCTION public.panel_admin_call_ok() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.panel_admin_call_ok() TO authenticated, service_role;

CREATE FUNCTION public.create_full_database_backup(p_backup_type text DEFAULT 'manual', p_created_by uuid DEFAULT NULL, p_notes text DEFAULT NULL) RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN IF NOT public.panel_admin_call_ok() THEN RAISE EXCEPTION 'Yetkisiz' USING ERRCODE='42501'; END IF;
RETURN public.create_full_database_backup_impl(p_backup_type,p_created_by,p_notes); END $$;
CREATE FUNCTION public.restore_from_backup(p_backup_id bigint, p_table_name text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN IF NOT public.panel_admin_call_ok() THEN RAISE EXCEPTION 'Yetkisiz' USING ERRCODE='42501'; END IF;
PERFORM public.restore_from_backup_impl(p_backup_id,p_table_name); END $$;
CREATE FUNCTION public.list_database_backups() RETURNS TABLE(id bigint, backup_timestamp timestamptz, backup_type text, backup_status text, tables_count integer, total_records integer, created_by uuid, notes text) LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN IF NOT public.panel_admin_call_ok() THEN RAISE EXCEPTION 'Yetkisiz' USING ERRCODE='42501'; END IF;
RETURN QUERY SELECT * FROM public.list_database_backups_impl(); END $$;
CREATE FUNCTION public.admin_update_specialist_slug(p_specialist_id uuid, p_new_slug text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN IF auth.uid() IS NULL OR NOT public.panel_admin_call_ok() THEN RETURN jsonb_build_object('success',false,'error','Yetkisiz'); END IF;
RETURN public.admin_update_specialist_slug_impl(p_specialist_id,p_new_slug); END $$;
REVOKE ALL ON FUNCTION public.create_full_database_backup(text,uuid,text), public.restore_from_backup(bigint,text), public.list_database_backups(), public.admin_update_specialist_slug(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_full_database_backup(text,uuid,text), public.restore_from_backup(bigint,text), public.list_database_backups(), public.admin_update_specialist_slug(uuid,text) TO authenticated, service_role;

-- 2) Anonim çalıştırma izinlerini kapat (iç kontrolleri zaten admin istiyor)
REVOKE EXECUTE ON FUNCTION public.admin_get_client_referrals(integer), public.admin_update_client_referral_notes(uuid,integer,integer,text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.auto_create_invoice_on_approval() FROM PUBLIC, anon, authenticated;

-- 3) Test sonucu eklemede temel doğrulama (rıza akışı değişmez)
CREATE OR REPLACE FUNCTION public.validate_public_test_result() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  IF COALESCE(auth.role(),'')='service_role' OR session_user IN ('postgres','supabase_admin') AND current_setting('role',true) IN ('none','postgres','supabase_admin') THEN RETURN NEW; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.tests t WHERE t.id=NEW.test_id) THEN RAISE EXCEPTION 'Geçersiz test' USING ERRCODE='22023'; END IF;
  IF NEW.specialist_id IS NULL OR NOT EXISTS (SELECT 1 FROM public.specialists s WHERE s.id=NEW.specialist_id AND s.is_active) THEN RAISE EXCEPTION 'Geçersiz uzman' USING ERRCODE='22023'; END IF;
  IF length(COALESCE(NEW.answers::text,''))>20000 OR length(COALESCE(NEW.results::text,''))>20000 OR length(COALESCE(NEW.patient_name,''))>120 OR length(COALESCE(NEW.patient_email,''))>255 THEN RAISE EXCEPTION 'Gönderi çok büyük' USING ERRCODE='22023'; END IF;
  NEW.status := 'completed';
  IF NEW.patient_user_id IS NOT NULL AND NEW.patient_user_id IS DISTINCT FROM auth.uid() THEN NEW.patient_user_id := auth.uid(); END IF;
  IF (SELECT count(*) FROM public.test_results r WHERE r.specialist_id=NEW.specialist_id AND r.created_at>now()-interval '10 minutes')>=20 THEN RAISE EXCEPTION 'Çok fazla gönderim, lütfen sonra deneyin' USING ERRCODE='54000'; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.validate_public_test_result() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER aa_validate_public_test_result BEFORE INSERT ON public.test_results FOR EACH ROW EXECUTE FUNCTION public.validate_public_test_result();