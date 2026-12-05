-- Read-only production definition snapshot; loaded only into synthetic tests.
CREATE OR REPLACE FUNCTION public.guard_appointment_admin_review()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP='INSERT' THEN
    NEW.admin_review_required := NOT coalesce(NEW.created_by_specialist,false);
    NEW.admin_released_at := NULL;
    NEW.admin_released_by := NULL;
    IF NEW.admin_review_required THEN NEW.status := 'pending'; END IF;
    RETURN NEW;
  END IF;
  IF NEW.admin_review_required IS DISTINCT FROM OLD.admin_review_required THEN
    RAISE EXCEPTION 'appointment_review_fields_immutable' USING ERRCODE='42501';
  END IF;
  IF NEW.admin_released_at IS DISTINCT FROM OLD.admin_released_at
     OR NEW.admin_released_by IS DISTINCT FROM OLD.admin_released_by THEN
    IF NOT public.is_admin_user() OR NOT OLD.admin_review_required
       OR OLD.admin_released_at IS NOT NULL OR OLD.status <> 'pending'
       OR NEW.status <> 'pending' OR NEW.admin_released_at IS NULL
       OR NEW.specialist_id IS DISTINCT FROM OLD.specialist_id THEN
      RAISE EXCEPTION 'appointment_review_fields_immutable' USING ERRCODE='42501';
    END IF;
    NEW.admin_released_at := clock_timestamp();
    NEW.admin_released_by := auth.uid();
  END IF;
  IF OLD.admin_review_required AND OLD.admin_released_at IS NULL THEN
    IF NEW.specialist_id IS DISTINCT FROM OLD.specialist_id AND NOT public.is_admin_user() THEN
      RAISE EXCEPTION 'appointment_review_admin_required' USING ERRCODE='42501';
    END IF;
    IF NEW.status IN ('confirmed','completed') THEN
      RAISE EXCEPTION 'appointment_release_before_specialist_confirmation' USING ERRCODE='42501';
    END IF;
  END IF;
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.guard_appointment_insert_decision()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); effective_role text := coalesce(nullif(current_setting('role',true),'none'),session_user);
BEGIN
IF effective_role='service_role' OR (effective_role IN ('postgres','supabase_admin') AND session_user IN ('postgres','supabase_admin')) OR (session_user IN ('authenticator','postgres','supabase_admin') AND current_setting('request.jwt.claim.role',true)='service_role') THEN RETURN NEW; END IF;
IF uid IS NOT NULL AND (public.is_admin_or_staff_user() OR EXISTS(SELECT 1 FROM public.specialists s WHERE s.id=NEW.specialist_id AND s.user_id=uid)) THEN RETURN NEW; END IF;
IF coalesce(NEW.status,'pending')<>'pending' OR coalesce(NEW.created_by_specialist,false) THEN RAISE EXCEPTION 'appointment_decision_forbidden' USING ERRCODE='42501'; END IF;
IF NEW.patient_user_id IS NOT NULL AND NEW.patient_user_id IS DISTINCT FROM uid THEN RAISE EXCEPTION 'appointment_identity_forbidden' USING ERRCODE='42501'; END IF;
NEW.status:='pending'; NEW.created_by_specialist:=false;
RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.guard_confirmed_offer_price()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE expected numeric; trusted boolean;
BEGIN
  trusted := coalesce(auth.role()='service_role',false)
    OR (session_user='postgres' AND current_setting('role',true) IN ('none','postgres'))
    OR (auth.uid() IS NOT NULL AND public.is_admin_or_staff_user());
  IF trusted AND NEW.is_first_order IS FALSE AND NEW.subscription_month > 1
    AND EXISTS (SELECT 1 FROM public.orders prior
      WHERE prior.status IN ('approved','completed') AND prior.deleted_at IS NULL
        AND lower(trim(prior.customer_email))=lower(trim(NEW.customer_email))
        AND coalesce(prior.subscription_month,1)<NEW.subscription_month
        AND (NEW.parent_order_id IS NULL OR NEW.parent_order_id=prior.id
          OR NEW.parent_order_id=prior.parent_order_id)) THEN
    RETURN NEW;
  END IF;
  IF NEW.is_first_order IS FALSE OR coalesce(NEW.subscription_month,1)<>1
    OR NEW.parent_order_id IS NOT NULL THEN
    RAISE EXCEPTION 'renewal_server_evidence_required' USING ERRCODE='23514';
  END IF;
  expected := CASE NEW.package_type WHEN 'ozel-firsat' THEN 4000 WHEN 'kayit-linki' THEN 5000
    WHEN 'aktif-odeme' THEN 4000 WHEN 'abonelik-devami' THEN 3600 WHEN 'odeme-linki' THEN 3000 WHEN 'premium-plus' THEN 7500 ELSE NULL END;
  IF expected IS NULL THEN
    RAISE EXCEPTION 'new_sale_package_not_allowed' USING ERRCODE='23514';
  END IF;
  IF NEW.amount IS NOT NULL AND NEW.amount IS DISTINCT FROM expected THEN
    RAISE EXCEPTION 'offer_price_mismatch' USING ERRCODE='23514';
  END IF;
  IF NEW.payment_method IS NULL OR NEW.payment_method NOT IN ('bank_transfer','credit_card') THEN
    RAISE EXCEPTION 'new_sale_payment_method_not_allowed' USING ERRCODE='23514';
  END IF;
  NEW.amount := expected;
  NEW.package_name := CASE WHEN NEW.package_type IN ('aktif-odeme','abonelik-devami','odeme-linki')
    THEN 'Premium Paket - Abonelik Devamı' WHEN NEW.package_type='premium-plus' THEN 'Premium Plus Paket' ELSE 'Premium Paket - Özel Fırsat' END;
  NEW.is_first_order := true;
  NEW.subscription_month := 1;
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.guard_payment_client_writes()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE privileged boolean;
BEGIN
  privileged := COALESCE(auth.role() = 'service_role',false)
    OR (session_user = 'postgres' AND current_setting('role',true) IN ('none','postgres'))
    OR (auth.uid() IS NOT NULL AND CASE WHEN TG_TABLE_NAME='user_profiles' THEN public.is_admin_user() ELSE public.is_admin_or_staff_user() END);
  IF TG_TABLE_NAME = 'user_profiles' THEN
    IF TG_OP = 'INSERT' AND session_user = 'supabase_auth_admin'
      AND current_setting('role',true) IN ('none','supabase_auth_admin')
      AND NEW.role::text IN ('user','specialist','patient') AND NOT COALESCE(NEW.is_approved,false)
      AND EXISTS(SELECT 1 FROM auth.users u WHERE u.id=NEW.user_id AND lower(trim(u.email))=lower(trim(NEW.email))) THEN
      RETURN NEW;
    END IF;
  END IF;
  IF privileged THEN RETURN NEW; END IF;
  IF TG_TABLE_NAME = 'orders' THEN
    IF TG_OP <> 'INSERT' OR COALESCE(NEW.status,'pending') <> 'pending'
      OR NEW.approved_at IS NOT NULL OR NEW.approved_by IS NOT NULL
      OR NEW.payment_transaction_id IS NOT NULL
      OR NEW.subscription_reference_code IS NOT NULL
      OR NEW.iyzico_customer_reference_code IS NOT NULL
      OR COALESCE(NEW.payment_status,'pending') NOT IN ('pending','failed')
      OR COALESCE(NEW.invoice_sent,false) OR NEW.invoice_number IS NOT NULL THEN
      RAISE EXCEPTION 'payment_server_confirmation_required' USING ERRCODE='42501';
    END IF;
  ELSIF TG_TABLE_NAME = 'specialists' THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.user_id IS DISTINCT FROM auth.uid() OR auth.uid() IS NULL
        OR COALESCE(NEW.is_active,false)
        OR NEW.registration_source IS DISTINCT FROM 'self_registration'
        OR NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id=auth.uid() AND lower(trim(u.email))=lower(trim(NEW.email))) THEN
        RAISE EXCEPTION 'specialist_server_identity_required' USING ERRCODE='42501';
      END IF;
    ELSIF NEW.user_id IS DISTINCT FROM OLD.user_id
      OR NEW.email IS DISTINCT FROM OLD.email
      OR NEW.is_active IS DISTINCT FROM OLD.is_active
      OR NEW.registration_source IS DISTINCT FROM OLD.registration_source THEN
      RAISE EXCEPTION 'specialist_privileged_change_required' USING ERRCODE='42501';
    END IF;
  ELSIF TG_TABLE_NAME = 'user_profiles' THEN
    IF TG_OP='INSERT' THEN
      IF NEW.user_id IS DISTINCT FROM auth.uid() OR COALESCE(NEW.is_approved,false)
        OR NEW.role::text NOT IN ('user','specialist','patient') THEN
        RAISE EXCEPTION 'profile_privileged_change_required' USING ERRCODE='42501';
      END IF;
    ELSIF NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.role IS DISTINCT FROM OLD.role
      OR NEW.is_approved IS DISTINCT FROM OLD.is_approved THEN
      RAISE EXCEPTION 'profile_privileged_change_required' USING ERRCODE='42501';
    END IF;
  END IF;
  RETURN NEW;
END $function$;
