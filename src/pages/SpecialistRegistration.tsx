import { useState, useEffect, useRef, type ReactNode } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import FileUpload from "@/components/FileUpload";
import RegistrationAnalyticsTracker from "@/components/RegistrationAnalyticsTracker";
import InterestsSelector from "@/components/InterestsSelector";
import { hasSuggestedInterests, getSuggestedInterests } from "@/lib/specialistInterests";
import { sendSms } from "@/services/smsService";
import { translateAuthError } from "@/utils/authErrors";
import { trackMetaLead } from "@/lib/metaCapi";
import { trackLeadEvent, trackLeadEventOnce } from "@/lib/leadTracking";
import { isValidEmail, normalizeTrMobile } from "@/lib/registrationForm";
import { saveSpecialistProfileOnce } from "@/lib/registrationCompletion";
import {
  User, Mail, Lock, Stethoscope, MapPin, GraduationCap, Camera, Sparkles,
  Check, Loader2, Eye, EyeOff, Calculator, Phone, ShieldCheck, Gift, ArrowLeft, ArrowRight,
  Minus, Plus, Info, ChevronDown, Search, Star, Building2, Briefcase, Globe, Users, Wand2, RefreshCw,
  AlertCircle, Award, Heart, HelpCircle, X, FileText, BadgeCheck
} from "lucide-react";
import "./specialist-registration.css";

const PRIORITY_SPECIALTIES = [
  "Psikolog", "Psikolojik Danışmanlık", "Klinik Psikolog", "Aile Danışmanı", "Cildiye", "Kadın Doğum ve Hastalıkları", "Diş Hekimi"
];

const OTHER_SPECIALTIES = [
  "Acil Tıp", "Aile Hekimliği", "Aile ve İlişki Danışmanı", "Aile ve Sosyal Yaşam Danışmanlığı",
  "Akupunktur", "Alerji Hastalıkları", "Algoloji (Fiziksel Tıp ve Rehabilitasyon)",
  "Algoloji (Noroloji)", "Androloji", "Anestezi ve Reanimasyon", "Baş ve Boyun Cerrahisi",
  "Beyin ve Sinir Cerrahisi", "Bilişsel Davranışçı Terapi", "Çift Terapisi", "Cinsel Terapi",
  "Çocuk Cerrahisi", "Çocuk Endokrinolojisi", "Çocuk Gelişimi", "Çocuk Sağlığı ve Hastalıkları",
  "Çocuk ve Ergen Psikiyatristi", "Dil ve Konuşma Terapisti", "Diyetisyen",
  "Eğitim Danışmanlığı", "Göz Hastalıkları", "İlişki Danışmanı", "Psikiyatri",
  "Genel Cerrahi", "Romatoloji", "Tıbbi Onkoloji"
];

const ALL_SPECIALTIES = [...PRIORITY_SPECIALTIES, "---", ...OTHER_SPECIALTIES];

const CITIES = [
  "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Amasya", "Ankara", "Antalya", "Artvin",
  "Aydın", "Balıkesir", "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa",
  "Çanakkale", "Çankırı", "Çorum", "Denizli", "Diyarbakır", "Edirne", "Elazığ", "Erzincan",
  "Erzurum", "Eskişehir", "Gaziantep", "Giresun", "Gümüşhane", "Hakkâri", "Hatay", "Isparta",
  "Mersin", "İstanbul", "İzmir", "Kars", "Kastamonu", "Kayseri", "Kırklareli", "Kırşehir",
  "Kocaeli", "Konya", "Kütahya", "Malatya", "Manisa", "Kahramanmaraş", "Mardin", "Muğla",
  "Muş", "Nevşehir", "Niğde", "Ordu", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop",
  "Sivas", "Tekirdağ", "Tokat", "Trabzon", "Tunceli", "Şanlıurfa", "Uşak", "Van",
  "Yozgat", "Zonguldak", "Aksaray", "Bayburt", "Karaman", "Kırıkkale", "Batman", "Şırnak",
  "Bartın", "Ardahan", "Iğdır", "Yalova", "Karabük", "Kilis", "Osmaniye", "Düzce"
];

interface FAQItem {
  question: string;
  answer: string;
}

const Field = ({ label, required, icon: Icon, children }: { label: string; required?: boolean; icon?: any; children: ReactNode }) => (
  <div className="sr-field">
    <label className="sr-label">{label}{required && <span className="sr-req"> *</span>}</label>
    <div className={`sr-input-wrap${Icon ? " has-icon" : ""}`}>
      {Icon && <Icon className="sr-input-ic" />}
      {children}
    </div>
  </div>
);

const NavButtons = ({ onBack, onNext, nextLabel, loading, loadingLabel, disabledBack }: { onBack?: () => void; onNext: () => void; nextLabel: string; loading?: boolean; loadingLabel?: string; disabledBack?: boolean }) => (
  <div className="sr-nav">
    {onBack && <button type="button" className="sr-back" onClick={onBack} disabled={disabledBack} aria-label="Geri"><ArrowLeft className="w-5 h-5" /></button>}
    <button type="button" className="sr-next" onClick={onNext} disabled={loading}>
      {loading ? <><Loader2 className="w-5 h-5 animate-spin" />{loadingLabel}</> : <>{nextLabel}{nextLabel === "Devam Et" && <ArrowRight className="w-5 h-5" />}</>}
    </button>
  </div>
);


const SpecialistRegistration = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [createdUserId, setCreatedUserId] = useState("");
  const [createdUserEmail, setCreatedUserEmail] = useState("");
  const referralCodeRef = useRef<string | null>(null);
  const completingRef = useRef(false);

  useEffect(() => {
    // ?ref= parametresi reklam linklerinde kırpılmış/bozuk gelebiliyor.
    // Bu yüzden ham query string üzerinden de güvenli şekilde okuyoruz.
    let fromUrl: string | null = null;
    try {
      fromUrl = searchParams.get("ref");
    } catch {
      fromUrl = null;
    }
    if (!fromUrl && typeof window !== "undefined") {
      const raw = new URLSearchParams(window.location.search).get("ref");
      if (raw) {
        try { fromUrl = decodeURIComponent(raw); } catch { fromUrl = raw.replace(/%[0-9A-Fa-f]?$/g, ""); }
      }
    }
    const stored = typeof window !== "undefined" ? localStorage.getItem("partner_ref") : null;
    const code = (fromUrl || stored || "").replace(/\+/g, " ").trim();
    if (code) {
      referralCodeRef.current = code;
      try { localStorage.setItem("partner_ref", code); } catch {}
      if (fromUrl && typeof window !== "undefined") {
        try { localStorage.setItem("partner_ref_landing", window.location.href); } catch {}
      }
    }

  }, [searchParams]);


  const registerPartnerReferral = async (userId: string, userEmail: string) => {
    const code = referralCodeRef.current;
    // Kanıt verileri: hangi oturum, hangi link
    const sessionId =
      typeof window !== "undefined" ? sessionStorage.getItem("reg_analytics_session") : null;
    const landingUrl =
      (typeof window !== "undefined" ? localStorage.getItem("partner_ref_landing") : null) ||
      (typeof window !== "undefined" ? window.location.href : null);

    // Kayıt analitiği oturumunu gerçek kullanıcıyla eşleştir (tahmine gerek kalmasın)
    if (sessionId) {
      try {
        await supabase.rpc("attach_signup_identity_to_analytics" as any, {
          p_session_id: sessionId,
          p_specialist_user_id: userId,
          p_specialist_email: userEmail,
          p_ref_code: code || null,
        });
      } catch (err) {
        console.error("Analitik kimlik eşleştirme hatası:", err);
      }
    }

    if (!code) return;
    try {
      await supabase.rpc("register_partner_referral" as any, {
        p_referral_code: code,
        p_specialist_user_id: userId,
        p_specialist_email: userEmail,
        p_specialist_name: formData.name || email.split("@")[0],
        p_specialist_phone: phone || null,
        p_session_id: sessionId,
        p_landing_url: landingUrl,
      });
    } catch (err) {
      console.error("Partner referral kaydı hatası:", err);
    }
  };




  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showReferralInput, setShowReferralInput] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    specialty: "",
    city: "",
    education: "",
    university: "",
    experience: "",
    online_consultation: true,
    face_to_face_consultation: false,
    address: "",
  });

  const [profilePicture, setProfilePicture] = useState("");
  const [certifications, setCertifications] = useState("");
  const [faqItems, setFaqItems] = useState<FAQItem[]>([]);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [referralCode, setReferralCode] = useState("");
  const [specialtyOpen, setSpecialtyOpen] = useState(false);
  const [specialtyQuery, setSpecialtyQuery] = useState("");
  const specialtyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!specialtyOpen) return;
    const close = (e: MouseEvent) => { if (specialtyRef.current && !specialtyRef.current.contains(e.target as Node)) setSpecialtyOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [specialtyOpen]);

  // Kapasite Öngörü Aracı — yalnızca kullanıcının kendi girdileriyle hesaplanır
  const [calcFee, setCalcFee] = useState("");
  const [calcSessions, setCalcSessions] = useState("");
  const monthlyCapacity = (parseInt(calcSessions) || 0) * 4;
  const monthlyTotal = monthlyCapacity * (parseInt(calcFee) || 0);

  // Checkout sırasında girilen davet kodunu otomatik doldur
  useEffect(() => {
    try {
      const pending = localStorage.getItem('pending_referral_code');
      if (pending) setReferralCode(pending);
    } catch (e) { /* ignore */ }
  }, []);

  // Hatırlatma linkindeki ?email= parametresini otomatik doldur
  useEffect(() => {
    try {
      const fromUrl = searchParams.get("email");
      if (fromUrl) setEmail(fromUrl.trim());
    } catch { /* ignore */ }
  }, [searchParams]);

  // Açık oturum varsa ve uzman henüz onaylanmamışsa kaldığı yerden (2. adım) devam et
  useEffect(() => {
    let cancelled = false;
    const resumeIncompleteRegistration = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user || cancelled) return;
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('is_approved, role, email, phone')
          .eq('user_id', session.user.id)
          .maybeSingle();
        if (cancelled || !profile) return;
        if (profile.role === 'specialist' && !profile.is_approved) {
          const { data: existing, error: existingError } = await supabase
            .from('specialists')
            .select('id')
            .eq('user_id', session.user.id)
            .limit(1)
            .maybeSingle();
          if (cancelled) return;
          if (existingError) throw existingError;
          if (existing) {
            // Profil zaten tamamlanmış: tekrar form doldurtma, panele gönder
            navigate('/doktor-paneli', { replace: true, state: { tab: 'profile' } });
            return;
          }
          setCreatedUserId(session.user.id);
          setCreatedUserEmail(session.user.email || profile.email || "");
          if (profile.email) setEmail(profile.email);
          if (profile.phone) setPhone(profile.phone);
          setCurrentStep(3);
          toast.success("Kaldığınız yerden devam ediyorsunuz.");
        }
      } catch (e) { /* sessiz geç */ }
    };
    void resumeIncompleteRegistration();
    return () => { cancelled = true; };
  }, []);

  // Uzmanlık alanı seçildiğinde önerilen ilgi alanlarını otomatik seç
  useEffect(() => {
    if (!formData.specialty) return;
    const suggested = getSuggestedInterests(formData.specialty);
    if (suggested.length === 0) return;
    setInterests(prev => (prev && prev.length > 0 ? prev : suggested));
  }, [formData.specialty]);

  useEffect(() => {
    if (currentStep === 1) {
      // Yalnız kaba teknik sınıflar (kişisel veri yok): cihaz, tarayıcı, uygulama içi kaynak, bot/ön yükleme sinyalleri
      const ua = navigator.userAgent || "";
      const app = /Instagram/i.test(ua) ? "instagram" : /FBAN|FBAV|FB_IAB/i.test(ua) ? "facebook" : "none";
      const browser = app !== "none" ? `${app}_inapp` : /Edg\//.test(ua) ? "edge" : /CriOS|Chrome\//.test(ua) ? "chrome" : /Firefox|FxiOS/.test(ua) ? "firefox" : /Safari/.test(ua) ? "safari" : "other";
      const os = /iPhone|iPad|iPod/.test(ua) ? "ios" : /Android/.test(ua) ? "android" : /Windows/.test(ua) ? "windows" : /Mac OS/.test(ua) ? "macos" : "other";
      trackLeadEventOnce("registration_form_view", "registration_form_view", {
        device: window.innerWidth < 768 ? "mobile" : "desktop",
        os, browser, app,
        visibility: document.visibilityState,
        webdriver: !!(navigator as any).webdriver,
      });
    }
    if (currentStep === 2) trackLeadEventOnce("step_2_view", "step_2_view");
  }, [currentStep]);

  const steps = [
    { num: 1, label: "Hesap", icon: User },
    { num: 2, label: "Kapasite", icon: Calculator },
    { num: 3, label: "Bilgiler", icon: Stethoscope },
    { num: 4, label: "Profil", icon: Camera },
    { num: 5, label: "Profil Yayınlama", icon: Check },
  ];

  const displayStep = currentStep;

  // Huni analitiği 4 adımlı geçmiş veriyle uyumlu kalsın: Kapasite sekmesi hesap öncesi kabul edilir.
  const analyticsStep = currentStep <= 2 ? 1 : currentStep - 1;

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCreateAccount = async () => {
    const dev = typeof window !== "undefined" && window.innerWidth < 768 ? "mobile" : "desktop";
    trackLeadEvent("step_1_submit_attempt", { form_version: "v2_2026-10-07", device: dev });
    const fail = (field: string, type: string, msg: string) => {
      trackLeadEvent("validation_error", { form_version: "v2_2026-10-07", field_name: field, error_type: type, step: 1 });
      toast.error(msg);
    };
    if (!email.trim()) return fail("email", "required", "Lütfen e-posta adresinizi girin.");
    if (!isValidEmail(email)) return fail("email", "invalid_format", "Geçerli bir e-posta adresi girin.");
    if (!phone.trim()) return fail("phone", "required", "Lütfen telefon numaranızı girin.");
    const phoneNorm = normalizeTrMobile(phone);
    if (!phoneNorm) return fail("phone", "invalid_format", "Geçerli bir cep telefonu girin (örn. 0532 123 45 67).");
    if (!password) return fail("password", "required", "Lütfen bir şifre belirleyin.");
    if (password.length < 6) return fail("password", "too_short", "Şifre en az 6 karakter olmalıdır.");
    setPhone(phoneNorm);

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            role: 'specialist',
            name: email.split('@')[0],
          }
        }
      });

      if (error) {
        if (error.message.includes("already registered")) {
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (signInError) {
            toast.error("Bu e-posta adresi kayıtlı ancak şifre hatalı. Lütfen doğru şifreyi girin.");
            return;
          }

          if (signInData.user) {
            const { data: profile } = await supabase
              .from('user_profiles')
              .select('is_approved')
              .eq('user_id', signInData.user.id)
              .maybeSingle();

            if (profile?.is_approved) {
              toast.error("Bu e-posta adresi ile zaten onaylı bir üyelik bulunmaktadır.");
              await supabase.auth.signOut();
              return;
            }

            const { data: existing, error: existingError } = await supabase
              .from('specialists')
              .select('id')
              .eq('user_id', signInData.user.id)
              .limit(1)
              .maybeSingle();
            if (existingError) throw existingError;
            if (existing) {
              navigate('/doktor-paneli', { replace: true, state: { tab: 'profile' } });
              return;
            }

            setCreatedUserId(signInData.user.id);
            setCreatedUserEmail(email);
            void registerPartnerReferral(signInData.user.id, email);
            toast.success("Mevcut hesabınızla devam ediliyor.");
            void trackMetaLead({ email, phone: phoneNorm, external_id: signInData.user.id });
            setCurrentStep(2);
          }
          return;
        } else {
          toast.error(translateAuthError(error.message));
        }
        return;
      }

      if (data.user) {
        // Insert profile - use separate update for phone since types may not include it
        const { error: profileError } = await supabase.from('user_profiles').insert({
          user_id: data.user.id,
          email: email,
          name: email.split('@')[0],
          role: 'specialist' as any,
          is_approved: false,
        });
        if (profileError) {
          console.error('Profile creation error:', profileError);
        }
        
        // Update phone separately to ensure it's saved
        if (phoneNorm) {
          const { error: phoneError } = await supabase
            .from('user_profiles')
            .update({ phone: phoneNorm } as any)
            .eq('user_id', data.user.id);
          if (phoneError) console.error('Phone update error:', phoneError);
        }

        setCreatedUserId(data.user.id);
        setCreatedUserEmail(email);
        void registerPartnerReferral(data.user.id, email);
        toast.success("Hesabınız oluşturuldu!");
        void trackMetaLead({ email, phone: phoneNorm, external_id: data.user.id });
        trackLeadEvent("registration_started");
        setCurrentStep(2);
      }
    } catch (err: any) {
      toast.error("Hesap oluşturulurken bir hata oluştu.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateAndProceed = async () => {
    if (!formData.name || !formData.specialty || !formData.city) {
      toast.error("Lütfen Ad Soyad, Uzmanlık ve Şehir alanlarını doldurun.");
      return;
    }

    setIsGeneratingAI(true);

    const templateSeoTitle = `${formData.name} - Randevu Al | Doktorum Ol`.slice(0, 65);
    const templateKeywords = `${formData.name}, ${formData.specialty}, Doktorum Ol`;
    const templateFaq: FAQItem[] = [
      { question: `${formData.name} ile nasıl iletişime geçerim?`, answer: `${formData.name} ile iletişime geçmek için 0 216 706 06 11 numarası üzerinden ulaşabilirsiniz.` },
      { question: `${formData.name} için nasıl randevu alabilirim?`, answer: `${formData.name} ile online veya telefonla randevu alabilirsiniz.` },
      { question: `${formData.name} hangi branş üzerinden danışmanlık veriyor?`, answer: `${formData.name}, ${formData.specialty} olarak danışmanlık vermektedir.` },
    ];

    setSeoTitle(templateSeoTitle);
    setSeoKeywords(templateKeywords);
    setFaqItems(templateFaq);

    try {
      const response = await supabase.functions.invoke('generate-specialist-content', {
        body: {
          name: formData.name,
          specialty: formData.specialty,
          city: formData.city,
          education: formData.education,
          university: formData.university,
          experience: formData.experience,
          online_consultation: formData.online_consultation,
          face_to_face_consultation: formData.face_to_face_consultation,
        }
      });

      if (response.data && !response.error) {
        if (response.data.seo_description) setSeoDescription(response.data.seo_description);
        if (response.data.bio) setBio(response.data.bio);
        if (response.data.seo_title) setSeoTitle(response.data.seo_title);
        if (response.data.seo_keywords) setSeoKeywords(response.data.seo_keywords);
        if (response.data.faq) setFaqItems(response.data.faq);
        toast.success("İçerikler yapay zeka tarafından oluşturuldu!");
      }
    } catch (err) {
      console.error("AI content generation error:", err);
      toast.info("Yapay zeka içerikleri oluşturulamadı, manuel olarak düzenleyebilirsiniz.");
    } finally {
      setIsGeneratingAI(false);
      setCurrentStep(4);

    }
  };

  const handleComplete = async () => {
    if (completingRef.current) return;
    if (!createdUserId) {
      toast.error('Lütfen hesabınıza giriş yapıp tekrar deneyin.');
      return;
    }
    if (!profilePicture) {
      toast.error("Lütfen profil fotoğrafınızı yükleyin. Profil fotoğrafı zorunludur.");
      return;
    }
    completingRef.current = true;
    setIsLoading(true);
    try {
      const faqString = faqItems.length > 0 ? JSON.stringify(faqItems) : null;

      const created = await saveSpecialistProfileOnce(
        () => supabase.from('specialists').select('id').eq('user_id', createdUserId).limit(1).maybeSingle(),
        () => supabase.from('specialists').insert({
        name: formData.name,
        specialty: formData.specialty,
        city: formData.city,
        email: createdUserEmail,
        phone: phone || "0 216 706 06 11",
        bio: bio || null,
        education: formData.education || null,
        university: formData.university || null,
        experience: formData.experience ? parseInt(formData.experience) : null,
        address: formData.face_to_face_consultation ? (formData.address || null) : null,
        profile_picture: profilePicture || null,
        certifications: certifications || null,
        faq: faqString,
        online_consultation: formData.online_consultation,
        face_to_face_consultation: formData.face_to_face_consultation,
        user_id: createdUserId,
        is_active: false,
        registration_source: 'self_registration',
        seo_title: seoTitle || null,
        seo_description: seoDescription || null,
        seo_keywords: seoKeywords || null,
        interests: interests.length > 0 ? interests : [],
        referral_signup_code: referralCode.trim().toUpperCase() || null,
      } as any));

      if (!created) {
        navigate('/doktor-paneli', { replace: true, state: { tab: 'profile' } });
        return;
      }

      toast.success("Uzman profiliniz başarıyla oluşturuldu!");
      void trackMetaLead({
        event_name: "CompleteRegistration",
        email: createdUserEmail || email,
        phone,
        first_name: formData.name?.split(" ")[0],
        last_name: formData.name?.split(" ").slice(1).join(" "),
        city: formData.city,
        external_id: createdUserId,
        lead_event_source: "Doktorumol Uzman Profil Tamamlandı",
      });
      trackLeadEvent("registration_completed");
      trackLeadEvent("profile_completed", { city: formData.city });
      // Profil oluştu: paket ekranı yerine doğrudan profil düzenleme sayfasına
      navigate('/doktor-paneli', { replace: true, state: { tab: 'profile', justRegistered: true } });

      // E-posta gönder (arka planda)
      try {
        await supabase.functions.invoke('send-specialist-welcome-email', {
          body: { name: formData.name, email: createdUserEmail || email }
        });
        console.log('Welcome email sent to', createdUserEmail || email);
      } catch (emailErr) {
        console.error('Welcome email error:', emailErr);
      }

      // SMS gönder (arka planda)
      if (phone) {
        try {
          const smsMessage = `Sayın ${formData.name}, Doktorumol.com.tr profiliniz oluşturuldu. Profilinizin yayına alınması için ödemenizi tamamlayın: https://doktorumol.com.tr/kayit-linki`;
          await sendSms(phone, smsMessage);
          console.log('Welcome SMS sent to', phone);
        } catch (smsErr) {
          console.error('Welcome SMS error:', smsErr);
        }

        // WhatsApp gönder (PDF + hoş geldin mesajı) — SMS ile aynı anda, doğrudan
        try {
          supabase.functions.invoke('send-registration-whatsapp', {
            body: {
              name: formData.name,
              phone,
              userId: createdUserId,
            }
          }).then(({ error: waErr }) => {
            if (waErr) console.error('WhatsApp gönderim hatası:', waErr);
            else console.log('WhatsApp registration messages dispatched to', phone);
          });
        } catch (waErr) {
          console.error('WhatsApp invoke error:', waErr);
        }
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Bir hata oluştu.");
    } finally {
      completingRef.current = false;
      setIsLoading(false);
    }
  };


  const stepMeta = [
    { label: "Hesap", desc: "E-posta, telefon ve şifre" },
    { label: "Kapasite", desc: "Ücret ve haftalık plan" },
    { label: "Bilgiler", desc: "Branş, şehir ve eğitim" },
    { label: "Profil", desc: "Fotoğraf, alanlar ve biyografi" },
    { label: "Profil Yayınlama", desc: "İnceleme ve yayın" },
  ];
  const passwordScore = !password ? 0 : password.length < 6 ? 1 : (password.length >= 10 && /\d/.test(password) && /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(password)) ? 4 : (password.length >= 8 ? 3 : 2);
  const passwordLabel = ["", "Zayıf şifre", "Orta şifre", "İyi şifre", "Güçlü şifre"][passwordScore];
  const sessionsNum = Math.min(40, Math.max(0, parseInt(calcSessions) || 0));
  const setSessions = (n: number) => setCalcSessions(String(Math.min(40, Math.max(1, n))));
  const keywordList = seoKeywords.split(",").map(k => k.trim()).filter(Boolean);
  const removeKeyword = (k: string) => setSeoKeywords(keywordList.filter(x => x !== k).join(", "));
  const bioWords = bio.split(/\s+/).filter(w => w).length;
  const slugPreview = (formData.name || "uzman").toLocaleLowerCase("tr-TR").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const initials = (formData.name || "U").split(" ").filter(Boolean).slice(0, 2).map(p => p[0]).join("").toUpperCase();
  const filteredOther = OTHER_SPECIALTIES.filter(s => s.toLocaleLowerCase("tr-TR").includes(specialtyQuery.toLocaleLowerCase("tr-TR")));
  const filteredPriority = PRIORITY_SPECIALTIES.filter(s => s.toLocaleLowerCase("tr-TR").includes(specialtyQuery.toLocaleLowerCase("tr-TR")));

  return (
    <>
      <RegistrationAnalyticsTracker currentStep={analyticsStep} completed={currentStep === 5} />
      <Helmet>
        <title>Uzman Kayıt Ol - Doktorum Ol</title>
        <meta name="description" content="Doktorum Ol platformuna uzman olarak kayıt olun. Profesyonel profilinizi oluşturun ve danışanlarınıza ulaşın." />
      </Helmet>

      <div className="sr-page">
        <header className="sr-top" style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}>
          <div className="sr-top-in">
            <a href="/" className="flex items-center"><img src="/logo.webp" alt="Doktorum Ol" className="h-8" /></a>
            <div className="flex items-center gap-3">
              <span className="sr-step-count">Adım {displayStep} / 5</span>
              <span className="sr-secure"><ShieldCheck className="w-4 h-4" /><span>Güvenli Kayıt</span></span>
            </div>
          </div>
          <div className="sr-progress"><span style={{ width: `${displayStep * 20}%` }} /></div>
        </header>

        <div className="sr-body">
          <aside className="sr-side">
            <p className="sr-side-eyebrow">UZMAN KAYDI</p>
            <h2 className="sr-side-title">5 adımda profiliniz yayında</h2>
            <ol className="sr-steps">
              {stepMeta.map((s, i) => {
                const n = i + 1;
                const state = displayStep > n ? "done" : displayStep === n ? "active" : "todo";
                return (
                  <li key={s.label} className={`sr-st ${state}`}>
                    <span className="sr-st-num">{state === "done" ? <Check className="w-4 h-4" /> : n}</span>
                    <span><strong>{s.label}</strong><small>{s.desc}</small></span>
                  </li>
                );
              })}
            </ol>
            <a className="sr-help" href="https://wa.me/905308232275" target="_blank" rel="noopener noreferrer">
              <img src="/app-icon-small.webp" alt="" />
              <span><strong>Yardıma mı ihtiyacınız var?</strong><small>0530 823 22 75 · WhatsApp</small></span>
            </a>
            <img src="/doktorumol-3d-icon.webp" alt="" aria-hidden="true" className="sr-side-deco" />
          </aside>

          <main className={`sr-main${currentStep === 4 ? " wide" : ""}`} style={{ paddingBottom: "calc(48px + env(safe-area-inset-bottom, 0px))" }}>
            <div className="sr-mobile-step">
              <span className="sr-st-num">{displayStep}</span>
              <span><strong>{stepMeta[displayStep - 1].label}</strong>{displayStep < 5 && <small>Sonraki: {stepMeta[displayStep].label}</small>}</span>
            </div>

          {currentStep === 1 && (
            <div onFocusCapture={() => trackLeadEventOnce("first_field_focus", "first_field_focus")}>
              <h1 className="sr-h1">Uzman profilinizi oluşturun, <span>danışanlar sizi keşfetsin</span></h1>
              <ul className="sr-pills">
                {["Danışan yönlendirme", "Google'da görünür uzman profili", "Online randevu"].map((b) => (
                  <li key={b}><Check className="w-3.5 h-3.5" />{b}</li>
                ))}
              </ul>

              <div className="sr-card">
                <Field label="E-posta adresiniz" required icon={Mail}>
                  <input
                    className="sr-input"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => { if (isValidEmail(email)) trackLeadEventOnce("email_entered", "email_entered"); }}
                    placeholder="ornek@email.com"
                  />
                  {isValidEmail(email) && <Check className="sr-input-ok" />}
                </Field>
                <Field label="Telefon numaranız" required icon={Phone}>
                  <input
                    className="sr-input"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onBlur={() => { if (normalizeTrMobile(phone)) trackLeadEventOnce("phone_entered", "phone_entered"); }}
                    placeholder="05XX XXX XX XX"
                  />
                  {normalizeTrMobile(phone) && <Check className="sr-input-ok" />}
                </Field>
                <Field label="Şifrenizi belirleyin" required icon={Lock}>
                  <input
                    className="sr-input"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="En az 6 karakter"
                  />
                  <button type="button" className="sr-eye" aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"} onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </Field>
                {password && (
                  <div className="sr-strength" data-score={passwordScore}>
                    <div>{[1, 2, 3, 4].map(i => <span key={i} className={i <= passwordScore ? "on" : ""} />)}</div>
                    <small>{passwordLabel}</small>
                  </div>
                )}

                {showReferralInput || referralCode ? (
                  <div className="sr-field">
                    <label className="sr-label">Davet Kodu <span className="sr-muted">(isteğe bağlı)</span></label>
                    <div className="sr-input-wrap has-icon">
                      <Gift className="sr-input-ic" />
                      <input
                        className="sr-input"
                        type="text"
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                        placeholder="Örn: A1B2C3D4"
                        maxLength={8}
                      />
                    </div>
                    <p className="sr-hint">Sizi davet eden uzmanın kodunu girerseniz, ilk yıl ödemeniz tamamlandığında o uzmana 2 ay hediye üyelik tanımlanır.</p>
                  </div>
                ) : (
                  <button type="button" onClick={() => setShowReferralInput(true)} className="sr-invite"><Gift className="w-4 h-4" />Davet kodum var</button>
                )}
              </div>

              <div className="sr-sticky" style={{ bottom: "var(--cookie-banner-h, 0px)" }}>
                <NavButtons onNext={handleCreateAccount} nextLabel="Devam Et" loading={isLoading} loadingLabel="Hesap Oluşturuluyor..." />
                <p className="sr-legal">Kayıt olarak <Link to="/gizlilik-politikasi">Gizlilik Politikası</Link>'nı kabul etmiş olursunuz.</p>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div>
              <h1 className="sr-h1">Kapasite <span>öngörü aracı</span></h1>
              <p className="sr-sub">Kendi ücret ve çalışma planınızla aylık kapasitenizi hesaplayın</p>

              <div className="sr-card">
                <div className="sr-card-head"><span className="sr-ic-box"><Calculator className="w-5 h-5" /></span><strong>Seans ücretiniz ve haftalık planınız</strong></div>
                <div className="sr-grid2">
                  <div className="sr-field">
                    <label className="sr-label">Seans Ücretiniz (₺)</label>
                    <div className="sr-input-wrap">
                      <input className="sr-input" type="number" min="0" value={calcFee} onChange={(e) => setCalcFee(e.target.value)} placeholder="800" />
                      <span className="sr-suffix">₺</span>
                    </div>
                  </div>
                  <div className="sr-field">
                    <label className="sr-label">Haftalık Seans Sayınız</label>
                    <div className="sr-stepper">
                      <button type="button" aria-label="Azalt" onClick={() => setSessions(sessionsNum - 1)}><Minus className="w-4 h-4" /></button>
                      <input className="sr-input" type="number" min="0" max="60" value={calcSessions} onChange={(e) => setCalcSessions(e.target.value)} placeholder="10" />
                      <button type="button" aria-label="Artır" onClick={() => setSessions(sessionsNum + 1)}><Plus className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
                <div className="sr-range">
                  <span>1</span>
                  <input type="range" min={1} max={40} value={sessionsNum || 1} onChange={(e) => setCalcSessions(e.target.value)} aria-label="Haftalık seans sayısı" />
                  <span>40</span>
                </div>
                <p className="sr-range-val">{sessionsNum} seans / hafta</p>

                <div className="sr-grid2">
                  <div className="sr-result lav"><small>Aylık seans kapasitesi</small><strong>{monthlyCapacity.toLocaleString("tr-TR")} seans</strong></div>
                  <div className="sr-result blue"><small>Kendi ücretinizle toplam</small><strong>{monthlyTotal.toLocaleString("tr-TR")} ₺</strong></div>
                </div>
                {monthlyCapacity > 0 && (
                  <p className="sr-hint text-center">{(parseInt(calcSessions) || 0).toLocaleString("tr-TR")} seans/hafta × 4 hafta × {monthlyTotal / monthlyCapacity} ₺</p>
                )}
                <div className="sr-note"><Info className="w-4 h-4 shrink-0" /><p>Bu hesaplama yalnızca girdiğiniz ücret ve saatlere dayalı bir gösterimdir; Doktorumol tarafından verilmiş herhangi bir kazanç taahhüdü içermez.</p></div>
              </div>

              <NavButtons onNext={() => { if (calcSessions) trackLeadEvent("capacity_entered", { sessions: parseInt(calcSessions) || 0 }); setCurrentStep(3); }} nextLabel="Devam Et" />
            </div>
          )}

          {currentStep === 3 && (
            <div>
              <h1 className="sr-h1">Temel <span>bilgiler</span></h1>
              <p className="sr-sub">Uzman profiliniz için gerekli bilgileri doldurun</p>

              <div className="sr-account">
                <span className="sr-account-ic"><Check className="w-5 h-5" /></span>
                <span className="min-w-0"><small>Hesap</small><strong className="truncate block">{createdUserEmail}</strong></span>
              </div>

              <div className="sr-card">
                <Field label="Ad Soyad" required icon={User}>
                  <input className="sr-input" value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} placeholder="Adınız ve Soyadınız" />
                </Field>

                <div className="sr-grid2">
                  <div className="sr-field" ref={specialtyRef}>
                    <label className="sr-label">Uzmanlık Alanı<span className="sr-req"> *</span></label>
                    <button type="button" className={`sr-select${specialtyOpen ? " open" : ""}`} onClick={() => setSpecialtyOpen(o => !o)} aria-haspopup="listbox" aria-expanded={specialtyOpen}>
                      <Stethoscope className="sr-input-ic" />
                      <span className={formData.specialty ? "" : "sr-ph"}>{formData.specialty || "Seçin"}</span>
                      <ChevronDown className="w-4 h-4 ml-auto opacity-60" />
                    </button>
                    {specialtyOpen && (
                      <div className="sr-dd" role="listbox">
                        <div className="sr-dd-search"><Search className="w-4 h-4" /><input autoFocus value={specialtyQuery} onChange={(e) => setSpecialtyQuery(e.target.value)} placeholder="Branş ara..." /></div>
                        <div className="sr-dd-list">
                          {filteredPriority.length > 0 && <p className="sr-dd-h">POPÜLER</p>}
                          {filteredPriority.map(s => (
                            <button type="button" key={s} role="option" aria-selected={formData.specialty === s} className={`sr-dd-item${formData.specialty === s ? " sel" : ""}`} onClick={() => { handleInputChange('specialty', s); setSpecialtyOpen(false); setSpecialtyQuery(""); }}>
                              <Star className="w-4 h-4 text-[#1a3ee9]" />{s}{formData.specialty === s && <Check className="w-4 h-4 ml-auto" />}
                            </button>
                          ))}
                          {filteredOther.length > 0 && <p className="sr-dd-h">TÜM BRANŞLAR</p>}
                          {filteredOther.map(s => (
                            <button type="button" key={s} role="option" aria-selected={formData.specialty === s} className={`sr-dd-item${formData.specialty === s ? " sel" : ""}`} onClick={() => { handleInputChange('specialty', s); setSpecialtyOpen(false); setSpecialtyQuery(""); }}>
                              {s}{formData.specialty === s && <Check className="w-4 h-4 ml-auto" />}
                            </button>
                          ))}
                          {filteredOther.length + filteredPriority.length === 0 && <p className="sr-hint px-3 py-2">Sonuç bulunamadı</p>}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="sr-field">
                    <label className="sr-label">Şehir<span className="sr-req"> *</span></label>
                    <Select value={formData.city} onValueChange={(v) => handleInputChange('city', v)}>
                      <SelectTrigger className="sr-select sr-select-radix">
                        <MapPin className="sr-input-ic" />
                        <SelectValue placeholder="Seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        {CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="sr-grid2">
                  <Field label="Eğitim" icon={GraduationCap}>
                    <input className="sr-input" value={formData.education} onChange={(e) => handleInputChange('education', e.target.value)} placeholder="Tıp Fakültesi, Psikoloji vb." />
                  </Field>
                  <Field label="Üniversite" icon={Building2}>
                    <input className="sr-input" value={formData.university} onChange={(e) => handleInputChange('university', e.target.value)} placeholder="İstanbul Üniversitesi" />
                  </Field>
                </div>

                <div className="sr-grid2">
                  <Field label="Deneyim (Yıl)" icon={Briefcase}>
                    <input className="sr-input" type="number" min="0" max="50" value={formData.experience} onChange={(e) => handleInputChange('experience', e.target.value)} placeholder="5" />
                  </Field>
                  <Field label="Telefon" icon={Phone}>
                    <input className="sr-input" value="0 216 706 06 11" disabled />
                  </Field>
                </div>

                <div className="sr-field">
                  <label className="sr-label">Danışmanlık Türleri</label>
                  <div className="sr-grid2 !mt-0">
                    <button type="button" aria-pressed={formData.online_consultation} className={`sr-type lav${formData.online_consultation ? " on" : ""}`} onClick={() => handleInputChange('online_consultation', !formData.online_consultation)}>
                      <span className="sr-type-ic"><Globe className="w-5 h-5" /></span>
                      <span className="text-left"><strong>Online</strong><small>Görüntülü görüşme</small></span>
                      <span className="sr-type-box">{formData.online_consultation && <Check className="w-4 h-4" />}</span>
                    </button>
                    <button type="button" aria-pressed={formData.face_to_face_consultation} className={`sr-type mint${formData.face_to_face_consultation ? " on" : ""}`} onClick={() => handleInputChange('face_to_face_consultation', !formData.face_to_face_consultation)}>
                      <span className="sr-type-ic"><Users className="w-5 h-5" /></span>
                      <span className="text-left"><strong>Yüz Yüze</strong><small>Ofis / klinik</small></span>
                      <span className="sr-type-box">{formData.face_to_face_consultation && <Check className="w-4 h-4" />}</span>
                    </button>
                  </div>
                </div>

                {formData.face_to_face_consultation && (
                  <div className="sr-field">
                    <label className="sr-label">Adres</label>
                    <textarea className="sr-textarea" value={formData.address} onChange={(e) => handleInputChange('address', e.target.value)} placeholder="Çalışma adresinizi yazın..." rows={3} />
                  </div>
                )}
              </div>

              <NavButtons onBack={() => setCurrentStep(2)} onNext={handleGenerateAndProceed} nextLabel="Devam Et" loading={isGeneratingAI} loadingLabel="Profiliniz Oluşturuluyor..." />
            </div>
          )}

          {currentStep === 4 && (
            <div>
              <h1 className="sr-h1">Profil <span>detayları</span></h1>
              <p className="sr-sub">Yapay zekâ içeriklerinizi oluşturdu, dilediğiniz gibi düzenleyebilirsiniz.</p>

              <div className="sr-ai-bar">
                <Wand2 className="w-5 h-5 shrink-0" />
                <p><strong>İçerikleriniz hazır.</strong> SSS, SEO bilgileri ve biyografi branşınıza göre oluşturuldu.</p>
                <button type="button" onClick={handleGenerateAndProceed} disabled={isGeneratingAI}>
                  {isGeneratingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}Yeniden oluştur
                </button>
              </div>

              <section className="sr-card">
                <div className="sr-card-head"><span className="sr-ic-box"><Camera className="w-5 h-5" /></span><span><strong>Profil Resmi<span className="sr-req"> *</span></strong><small>Danışanların ilk gördüğü şey; net ve güler yüzlü bir fotoğraf seçin.</small></span></div>
                <div className={`sr-photo${profilePicture ? "" : " err"}`}>
                  <div className="sr-photo-prev">{profilePicture ? <img src={profilePicture} alt="Profil" /> : <User className="w-10 h-10" />}</div>
                  <div className="sr-photo-drop">
                    <FileUpload accept="image/*" onUpload={(url) => setProfilePicture(url)} />
                    <p className="sr-ok-line"><Check className="w-4 h-4" />Görseller otomatik olarak WebP formatına dönüştürülür</p>
                  </div>
                </div>
                {!profilePicture && <p className="sr-err"><AlertCircle className="w-4 h-4" />Profil fotoğrafı zorunludur. Lütfen bir fotoğraf yükleyin.</p>}
              </section>

              <section className="sr-card">
                <div className="sr-card-head"><span className="sr-ic-box"><Award className="w-5 h-5" /></span><span><strong>Sertifikalar</strong><small>Her sertifikayı ayrı satıra yazın.</small></span></div>
                <textarea className="sr-textarea" value={certifications} onChange={(e) => setCertifications(e.target.value)} placeholder="Sahip olduğunuz sertifikaları yazın..." rows={3} />
              </section>

              {hasSuggestedInterests(formData.specialty) && (
                <section className="sr-card">
                  <div className="sr-card-head">
                    <span className="sr-ic-box"><Heart className="w-5 h-5" /></span>
                    <span><strong>İlgi Alanları <em className="sr-tag">İsteğe bağlı</em></strong><small>Profilinizde gösterilecek danışmanlık alanlarınızı seçebilirsiniz. İstediğiniz zaman değiştirebilirsiniz.</small></span>
                    <span className="sr-count">{interests.length} seçili</span>
                  </div>
                  <div className="sr-interests">
                    <InterestsSelector specialty={formData.specialty} value={interests} onChange={setInterests} showHeader={false} />
                  </div>
                </section>
              )}

              <section className="sr-card">
                <div className="sr-card-head"><span className="sr-ic-box"><HelpCircle className="w-5 h-5" /></span><span><strong>Sık Sorulan Sorular <em className="sr-ai">✦ AI</em></strong><small>Profilinizin altında görünür.</small></span></div>
                <div className="space-y-3">
                  {faqItems.map((item, index) => (
                    <div key={index} className="sr-faq">
                      <span className="sr-faq-n">{index + 1}</span>
                      <div className="flex-1 min-w-0 space-y-1">
                        <input className="sr-faq-q" value={item.question} onChange={(e) => { const updated = [...faqItems]; updated[index] = { ...item, question: e.target.value }; setFaqItems(updated); }} placeholder={`Soru ${index + 1}`} />
                        <textarea className="sr-faq-a" value={item.answer} rows={2} onChange={(e) => { const updated = [...faqItems]; updated[index] = { ...item, answer: e.target.value }; setFaqItems(updated); }} placeholder="Cevap" />
                      </div>
                      <button type="button" className="sr-x" aria-label="Soruyu sil" onClick={() => setFaqItems(faqItems.filter((_, i) => i !== index))}><X className="w-4 h-4" /></button>
                    </div>
                  ))}
                  <button type="button" className="sr-add" onClick={() => setFaqItems([...faqItems, { question: "", answer: "" }])}><Plus className="w-4 h-4" />Soru ekle</button>
                </div>
              </section>

              <div className="sr-grid2 sr-grid-top">
                <section className="sr-card !mt-0">
                  <div className="sr-card-head"><span className="sr-ic-box"><Search className="w-5 h-5" /></span><span><strong>SEO Meta Bilgileri <em className="sr-ai">✦ AI</em></strong><small>Google'da nasıl görüneceğiniz.</small></span></div>
                  <div className="sr-serp">
                    <small>doktorumol.com.tr › uzman › {slugPreview}</small>
                    <strong>{seoTitle || "SEO Başlık"}</strong>
                    <p>{seoDescription || "SEO Açıklama"}</p>
                  </div>
                  <div className="sr-field">
                    <div className="sr-meter-row"><label className="sr-label">Başlık</label><small>{seoTitle.length}/65</small></div>
                    <input className="sr-input sr-plain" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} maxLength={65} placeholder="SEO Başlık" />
                    <div className="sr-meter"><span style={{ width: `${(seoTitle.length / 65) * 100}%` }} /></div>
                  </div>
                  <div className="sr-field">
                    <div className="sr-meter-row"><label className="sr-label">Açıklama</label><small>{seoDescription.length}/145</small></div>
                    <textarea className="sr-textarea" value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} maxLength={145} rows={3} placeholder="SEO Açıklama" />
                    <div className="sr-meter"><span style={{ width: `${(seoDescription.length / 145) * 100}%` }} /></div>
                  </div>
                  <div className="sr-field">
                    <label className="sr-label">Anahtar Kelimeler</label>
                    {keywordList.length > 0 && (
                      <div className="sr-chips">{keywordList.map(k => <span key={k} className="sr-chip">{k}<button type="button" aria-label={`${k} sil`} onClick={() => removeKeyword(k)}><X className="w-3 h-3" /></button></span>)}</div>
                    )}
                    <input className="sr-input sr-plain" value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)} placeholder="Anahtar Kelimeler" />
                  </div>
                </section>

                <section className="sr-card !mt-0">
                  <div className="sr-card-head"><span className="sr-ic-box"><FileText className="w-5 h-5" /></span><span><strong>Biyografi <em className="sr-ai">✦ AI</em></strong><small>Kendinizi danışanlarımıza anlatın.</small></span></div>
                  <textarea className="sr-textarea sr-bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Biyografiniz..." rows={10} />
                  <div className="sr-meter-row mt-2"><small>{bioWords} kelime</small>{bioWords >= 80 && bioWords <= 300 && <small className="sr-good"><Check className="w-3.5 h-3.5" />İdeal uzunluk</small>}</div>
                </section>
              </div>

              <NavButtons onBack={() => setCurrentStep(3)} onNext={handleComplete} nextLabel="Kaydı Tamamla" loading={isLoading} loadingLabel="Oluşturuluyor..." />
            </div>
          )}

          {currentStep === 5 && (
            <div>
              <h1 className="sr-h1">Profiliniz <span>incelemeye alındı</span></h1>
              <p className="sr-sub">Ekibimiz bilgilerinizi kontrol ediyor. Onaylandığında profiliniz yayına alınacak ve SMS ile bilgilendirileceksiniz.</p>

              <div className="sr-card">
                <div className="sr-prof">
                  <div className="sr-prof-av">{profilePicture ? <img src={profilePicture} alt="" /> : initials}</div>
                  <div className="flex-1 min-w-0">
                    <strong className="flex items-center gap-1.5">{formData.name}<BadgeCheck className="w-4 h-4 text-[#1a3ee9]" /></strong>
                    <small>{[formData.specialty, formData.city].filter(Boolean).join(" · ")}</small>
                    <div className="sr-chips mt-2">
                      {formData.online_consultation && <span className="sr-chip">Online</span>}
                      {formData.face_to_face_consultation && <span className="sr-chip">Yüz Yüze</span>}
                      {formData.experience && <span className="sr-chip">{formData.experience} yıl</span>}
                    </div>
                  </div>
                  <span className="sr-review">İncelemede</span>
                </div>
              </div>

              <div className="sr-card">
                <ol className="sr-tl">
                  <li className="done"><span><Check className="w-4 h-4" /></span><div><strong>Kayıt tamamlandı</strong><small>Az önce</small></div></li>
                  <li className="active"><span>2</span><div><strong>Profil incelemesi</strong><small>Ekibimiz kontrol ediyor</small></div></li>
                  <li><span>3</span><div><strong>Profil yayında</strong><small>Onay sonrası</small></div></li>
                  <li><span>4</span><div><strong>İlk danışan yönlendirmesi</strong><small>Paket aktivasyonuyla</small></div></li>
                </ol>
              </div>

              <div className="sr-offer">
                <p className="sr-side-eyebrow">ÖZEL FIRSAT</p>
                <h3>Paketinizi seçin, danışan almaya başlayın</h3>
                <p>Danışan yönlendirme, online randevu takvimi ve uzman paneli.</p>
                <Link to="/kayit-linki">Paketleri incele <ArrowRight className="w-4 h-4" /></Link>
              </div>

              <div className="sr-final">
                <Link to="/doktor-paneli" className="sr-next">Panele git</Link>
                <a href="https://wa.me/905308232275" target="_blank" rel="noopener noreferrer" className="sr-wa">WhatsApp destek</a>
              </div>
            </div>
          )}
          </main>
        </div>
      </div>
    </>
  );
};

export default SpecialistRegistration;
