ALTER TABLE public.specialists ADD COLUMN IF NOT EXISTS profile_only boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.get_public_specialist_by_slug(p_slug text)
 RETURNS TABLE(id uuid, name text, specialty text, bio text, profile_picture text, rating numeric, reviews_count integer, city text, consultation_fee numeric, consultation_type text, experience integer, education text, hospital text, university text, certifications text, online_consultation boolean, face_to_face_consultation boolean, address text, phone text, email text, working_hours_start text, working_hours_end text, available_days text[], available_time_slots jsonb, faq text, seo_title text, seo_description text, seo_keywords text, user_id uuid, slug text, interests text[])
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT s.id, s.name, s.specialty, s.bio, s.profile_picture, s.rating, s.reviews_count, s.city, s.consultation_fee,
    s.consultation_type, s.experience, s.education, s.hospital, s.university, s.certifications, s.online_consultation,
    s.face_to_face_consultation, s.address, NULL::text, NULL::text,
    s.working_hours_start, s.working_hours_end, s.available_days, s.available_time_slots, s.faq, s.seo_title, s.seo_description,
    s.seo_keywords, s.user_id, s.slug, s.interests
  FROM public.specialists s
  WHERE s.slug = p_slug AND (s.is_active = true OR s.profile_only = true)
  LIMIT 1;
$function$;

CREATE OR REPLACE FUNCTION public.is_specialist_booking_closed(p_specialist_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT COALESCE((SELECT profile_only FROM public.specialists WHERE id = p_specialist_id), false) $$;
GRANT EXECUTE ON FUNCTION public.is_specialist_booking_closed(uuid) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.block_profile_only_appointments()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.specialists WHERE id = NEW.specialist_id AND profile_only = true) THEN
    RAISE EXCEPTION 'Bu uzman şu anda randevu kabul etmemektedir.';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS block_profile_only_appointments ON public.appointments;
CREATE TRIGGER block_profile_only_appointments BEFORE INSERT ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.block_profile_only_appointments();