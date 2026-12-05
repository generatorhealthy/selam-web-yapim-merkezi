CREATE OR REPLACE FUNCTION public.guard_confirmed_offer_price()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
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
    THEN 'Expert OS Paket - Abonelik Devamı' WHEN NEW.package_type='premium-plus' THEN 'Expert OS Plus Paket' ELSE 'Expert OS Paket - Özel Fırsat' END;
  NEW.is_first_order := true;
  NEW.subscription_month := 1;
  RETURN NEW;
END $function$;

-- Old "Premium" names never reach new or edited orders (renewal copies, manual edits).
CREATE OR REPLACE FUNCTION public.normalize_order_package_name() RETURNS trigger
LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.package_name ~* 'premium' THEN
    NEW.package_name := regexp_replace(regexp_replace(NEW.package_name,'Premium\s*Plus','Expert OS Plus','gi'),'Premium(?!\s*Plus)','Expert OS','gi');
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.normalize_order_package_name() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER zz_normalize_order_package_name BEFORE INSERT OR UPDATE OF package_name ON public.orders
 FOR EACH ROW EXECUTE FUNCTION public.normalize_order_package_name();