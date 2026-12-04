import { isBlockedVisitor } from "@/utils/blockedNumbers";
import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getAvailableSlotsForDate } from "@/utils/availabilityUtils";
import { Helmet } from "react-helmet-async";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { createSubmissionAttempt, appointmentErrorMessage } from "@/lib/submissionAttempt";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import { AppointmentOtp } from "@/components/booking/AppointmentOtp";
import { APPOINTMENT_PHONE_ENABLED, phoneRequest } from "@/lib/appointmentPhone";
import { buildMonthGrid, groupSlots, formatDayTitle, endTime, buildIcs, googleCalendarUrl, TR_DAYS_SHORT, TR_MONTHS } from "@/components/booking/bookingCalendar";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Globe, Users, User, Mail, Phone, Info, BadgeCheck, Star, Calendar, Clock, Video, ShieldCheck, Sun, CloudSun, Moon, MapPin, CalendarPlus, Home, MessageCircle } from "lucide-react";
import "@/components/home/home.css";
import "./book-appointment.css";

const BookAppointment = () => {
  const { specialtySlug, doctorName } = useParams();
  const navigate = useNavigate();
  const [specialist, setSpecialist] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [phoneProof, setPhoneProof] = useState('');
  const [done, setDone] = useState<null | { id: string; date: string; time: string; type: string }>(null);
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  // Çift tıklama/eşzamanlı gönderim kilidi: state güncellemesi beklenmeden anında kapanır.
  const submitLock = useRef(false);
  const submissionAttempt = useRef(createSubmissionAttempt());
  const [formData, setFormData] = useState({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    appointmentDate: '',
    appointmentTime: '',
    appointmentType: 'face-to-face',
    notes: ''
  });

  useEffect(() => {
    console.log('BookAppointment mounted, specialtySlug:', specialtySlug, 'doctorName:', doctorName);
    if (specialtySlug && doctorName) {
      fetchSpecialist();
    }
  }, [specialtySlug, doctorName]);

  const fetchSpecialist = async () => {
    try {
      setLoading(true);
      console.log('Fetching specialist for:', doctorName, 'in specialty:', specialtySlug);
      
      // Query via RPC to bypass RLS for anonymous users
      const { data: foundSpecialists, error: slugError } = await supabase
        .rpc('get_public_specialist_by_slug', { p_slug: doctorName });

      const foundSpecialist = foundSpecialists?.[0] || null;

      if (slugError) {
        console.error('Error fetching specialist by slug:', slugError);
        throw slugError;
      }

      console.log('Found specialist by slug match:', foundSpecialist);

      if (!foundSpecialist) {
        console.log('No specialist found with both matching doctor and specialty slugs');
        setSpecialist(null);
        toast.error('Doktor bulunamadı');
        return;
      }

      const { data: closed } = await supabase.rpc('is_specialist_booking_closed' as any, { p_specialist_id: foundSpecialist.id });
      if (closed === true) {
        toast.error('Bu uzman şu anda yeni randevu kabul etmemektedir.');
        navigate(`/${specialtySlug}/${doctorName}`, { replace: true });
        return;
      }
      console.log('Setting specialist data:', foundSpecialist);
      setSpecialist(foundSpecialist);
      
    } catch (error) {
      console.error('Doktor bilgileri yüklenirken hata:', error);
      toast.error('Doktor bilgileri yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Form validasyonu
    if (!formData.patientName.trim()) {
      toast.error('Ad Soyad alanı zorunludur');
      return;
    }
    
    if (!formData.patientEmail.trim()) {
      toast.error('E-posta alanı zorunludur');
      return;
    }
    
    if (!formData.patientPhone.trim()) {
      toast.error('Telefon alanı zorunludur');
      return;
    }
    
    if (isBlockedVisitor({ name: formData.patientName, email: formData.patientEmail, phone: formData.patientPhone })) {
      toast.error('Bu bilgilerle randevu oluşturulamıyor.');
      return;
    }

    if (!formData.appointmentDate) {
      toast.error('Randevu tarihi seçilmelidir');
      return;
    }
    
    if (!formData.appointmentTime) {
      toast.error('Randevu saati seçilmelidir');
      return;
    }

    if (!specialist?.id) {
      toast.error('Doktor bilgisi eksik. Lütfen sayfayı yenileyip tekrar deneyin.');
      return;
    }

    if (submitLock.current) return;
    if (APPOINTMENT_PHONE_ENABLED && !phoneProof) { toast.error('Randevu için telefonunuzu SMS koduyla doğrulayın.'); return; }
    const appointmentId = submissionAttempt.current.begin({ specialistId: specialist.id, ...formData });
    if (!appointmentId) return;
    submitLock.current = true;
    setSubmitting(true);

    try {
      const appointmentData = {
        id: appointmentId,
        specialist_id: specialist.id,
        patient_name: formData.patientName.trim(),
        patient_email: formData.patientEmail.trim(),
        patient_phone: formData.patientPhone.trim(),
        appointment_date: formData.appointmentDate,
        appointment_time: formData.appointmentTime,
        appointment_type: formData.appointmentType,
        notes: null,
        status: 'pending'
      };



      const { error } = APPOINTMENT_PHONE_ENABLED
        ? await phoneRequest({action:'book',proof:phoneProof,appointment:appointmentData}).then(() => ({error:null}))
        : await supabase.from('appointments').insert([appointmentData]);

      if (error) {
        console.error('Database error:', error);

        toast.error(appointmentErrorMessage(error));
        return;
      }

      console.log('Appointment created successfully:', appointmentId);

      // Uzmana bildirim, yönetici onayından sonra DB trigger tarafından gönderilir.
      // Tekrar gönderilmemesi için frontend'den invoke kaldırıldı.

      submissionAttempt.current.finish(true);
      setDone({ id: appointmentId, date: formData.appointmentDate, time: formData.appointmentTime, type: formData.appointmentType });
      window.scrollTo(0, 0);
      setPhoneProof('');
      toast.success('Randevu talebiniz kaydedildi. Yönetici incelemesinden sonra uzmana iletilecektir.');
      
      // Form'u temizle
      setFormData({
        patientName: '',
        patientEmail: '',
        patientPhone: '',
        appointmentDate: '',
        appointmentTime: '',
        appointmentType: 'face-to-face',
        notes: ''
      });


    } catch (error) {
      console.error('Error booking appointment:', error);
      toast.error(appointmentErrorMessage(error));
    } finally {
      submissionAttempt.current.finish();
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  const getAvailableAppointmentTypes = () => {
    const types = [];
    if (specialist?.face_to_face_consultation !== false) {
      types.push({ value: 'face-to-face', label: 'Yüz Yüze Danışmanlık' });
    }
    if (specialist?.online_consultation) {
      types.push({ value: 'online', label: 'Online Danışmanlık' });
    }
    
    if (types.length === 0) {
      types.push({ value: 'face-to-face', label: 'Yüz Yüze Danışmanlık' });
    }
    
    return types;
  };

  useEffect(() => {
    if (specialist) {
      const availableTypes = getAvailableAppointmentTypes();
      if (availableTypes.length > 0) {
        setFormData(prev => ({
          ...prev,
          appointmentType: availableTypes[0].value
        }));
      }
    }
  }, [specialist]);

  const types = useMemo(() => (specialist ? getAvailableAppointmentTypes() : []), [specialist]); // eslint-disable-line react-hooks/exhaustive-deps
  const todayKey = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();
  const keyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const slotsFor = (key: string): string[] => {
    if (!specialist) return [];
    const raw = getAvailableSlotsForDate(specialist.available_time_slots, key) || [];
    if (key !== todayKey) return raw;
    const n = new Date(); const cur = n.getHours() * 60 + n.getMinutes();
    return raw.filter((t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m > cur; });
  };
  const daySlots = formData.appointmentDate ? slotsFor(formData.appointmentDate) : [];
  const groups = groupSlots(daySlots);
  const typeLabel = (v: string) => (v === "online" ? "Online Danışmanlık" : "Yüz Yüze Danışmanlık");
  const step = !formData.appointmentType ? 0 : !formData.appointmentDate || !formData.appointmentTime ? 1 : 2;
  const ready = Boolean(formData.patientName.trim() && formData.patientEmail.trim() && formData.patientPhone.trim() && formData.appointmentDate && formData.appointmentTime && (!APPOINTMENT_PHONE_ENABLED || phoneProof));
  const profilePath = specialist ? `/${specialtySlug}/${doctorName}` : "/uzmanlar";
  const minMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  if (loading) {
    return (
      <div className="home-page ba-page min-h-screen">
        <HorizontalNavigation />
        <div className="home-container py-16"><div className="mx-auto h-64 max-w-3xl animate-pulse rounded-[30px] bg-home-page" /></div>
      </div>
    );
  }

  if (!specialist) {
    return (
      <div className="home-page ba-page min-h-screen">
        <HorizontalNavigation />
        <div className="home-container py-20 text-center">
          <h1 className="ba-title">Uzman bulunamadı</h1>
          <p className="ba-sub">Aradığınız uzman bulunamadı veya artık aktif değil.</p>
          <button type="button" className="ba-primary mx-auto mt-6 max-w-xs" onClick={() => navigate("/uzmanlar")}>Uzmanlara dön</button>
        </div>
      </div>
    );
  }

  const ExpertCard = () => (
    <div className="ba-card ba-expert">
      <div className="ba-expert-photo">
        {specialist.profile_picture ? <img src={specialist.profile_picture} alt={specialist.name} /> : <span>{specialist.name?.split(" ").map((p: string) => p[0]).slice(0, 2).join("")}</span>}
      </div>
      <div className="min-w-0">
        <p className="ba-expert-name">{specialist.name} <BadgeCheck size={17} className="text-home-brand" /></p>
        <p className="ba-expert-spec">{specialist.specialty}</p>
        {Number(specialist.rating) > 0 && <p className="ba-expert-rate"><Star size={14} className="ba-star" fill="currentColor" /> {Number(specialist.rating).toFixed(1)}{specialist.reviews_count ? <span> · {specialist.reviews_count} değerlendirme</span> : null}</p>}
        <div className="ba-tags">
          {specialist.online_consultation && <span>Online</span>}
          {specialist.face_to_face_consultation !== false && <span>Yüz Yüze</span>}
          {specialist.city && <span>{specialist.city}</span>}
        </div>
      </div>
    </div>
  );

  if (done) {
    const title = `${specialist.name} – ${typeLabel(done.type)}`;
    const downloadIcs = () => {
      const blob = new Blob([buildIcs({ title, key: done.date, time: done.time, uid: done.id })], { type: "text/calendar" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "doktorumol-randevu.ics"; a.click(); URL.revokeObjectURL(a.href);
    };
    return (
      <div className="home-page ba-page min-h-screen">
        <Helmet><title>Randevu talebiniz iletildi | Doktorum Ol</title><meta name="robots" content="noindex" /></Helmet>
        <HorizontalNavigation />
        <section className="ba-hero"><div className="home-container relative z-10 text-center">
          <div className="ba-done-orb"><img src="/doktorumol-3d-icon.webp" alt="" /><span><Check size={22} strokeWidth={3} /></span></div>
          <p className="ba-done-eyebrow">Talebiniz alındı</p>
          <h1 className="ba-title">Randevu talebiniz <em>iletildi</em></h1>
          <p className="ba-sub">Talebiniz onaylandığında {specialist.name} adına SMS ile bilgilendirileceksiniz.</p>
          <div className="ba-card ba-done-card">
            <div className="ba-done-top">
              <div className="ba-expert-photo ba-expert-photo-sm">{specialist.profile_picture ? <img src={specialist.profile_picture} alt={specialist.name} /> : <span>{specialist.name?.[0]}</span>}</div>
              <div className="min-w-0 flex-1 text-left"><p className="ba-expert-name">{specialist.name}</p><p className="ba-expert-spec">{specialist.specialty}</p></div>
              <span className="ba-pending">Onay bekleniyor</span>
            </div>
            <div className="ba-done-grid">
              <div><small>Tarih</small><strong>{formatDayTitle(done.date)}</strong></div>
              <div><small>Saat</small><strong>{done.time} – {endTime(done.time)}</strong></div>
              <div><small>Görüşme türü</small><strong>{typeLabel(done.type)}</strong></div>
              <div><small>Talep numarası</small><strong>#{done.id.slice(0, 8).toUpperCase()}</strong></div>
            </div>
          </div>
          <div className="ba-done-actions">
            <button type="button" className="ba-primary" onClick={downloadIcs}><CalendarPlus size={18} /> Takvime ekle</button>
            <a className="ba-outline" href={googleCalendarUrl({ title, key: done.date, time: done.time })} target="_blank" rel="noopener noreferrer"><Calendar size={18} /> Google Takvim</a>
            <Link to="/" className="ba-outline"><Home size={18} /> Anasayfaya dön</Link>
            <a className="ba-green" href="https://wa.me/905308232275" target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> WhatsApp destek</a>
          </div>
        </div></section>
      </div>
    );
  }

  const stepNames = ["Görüşme türü", "Tarih & saat", "Bilgileriniz"];
  const grid = buildMonthGrid(month);
  const groupMeta = [
    { k: "sabah" as const, label: "Sabah", Icon: Sun },
    { k: "ogle" as const, label: "Öğle", Icon: CloudSun },
    { k: "aksam" as const, label: "Akşam", Icon: Moon },
  ];

  return (
    <div className="home-page ba-page min-h-screen">
      <Helmet>
        <title>{`${specialist.name} – Randevu Al | Doktorum Ol`}</title>
        <meta name="description" content={`${specialist.name} ile online veya yüz yüze randevu talebi oluşturun.`} />
      </Helmet>
      <HorizontalNavigation />

      <section className="ba-hero">
        <div className="home-container relative z-10 text-center">
          <Link to={profilePath} className="ba-back"><ArrowLeft size={16} /> Uzman profiline dön</Link>
          <p className="ba-eyebrow">Randevu al</p>
          <h1 className="ba-title">Size uygun <em>zamanı seçin</em></h1>
          <p className="ba-sub">Üç kısa adımda randevu talebinizi oluşturun.</p>
          <ol className="ba-steps">
            {stepNames.map((n, i) => (
              <li key={n} className={i < step ? "ba-step-done" : i === step ? "ba-step-cur" : ""}>
                <span>{i < step ? <Check size={14} strokeWidth={3} /> : i + 1}</span><b>{n}</b>
                {i < 2 && <ChevronRight size={15} className="ba-step-sep" />}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="home-container ba-layout">
        <div className="ba-main">
          <div className="ba-mobile-only"><ExpertCard /></div>

          <section className="ba-card">
            <h2 className="ba-h"><span>1</span>Görüşme türü</h2>
            <div className="ba-types">
              {types.map((t) => {
                const on = formData.appointmentType === t.value;
                const online = t.value === "online";
                return (
                  <button type="button" key={t.value} className={`ba-type ${online ? "ba-type-blue" : "ba-type-green"} ${on ? "ba-type-on" : ""}`} onClick={() => handleInputChange("appointmentType", t.value)} aria-pressed={on}>
                    <span className="ba-type-ic">{online ? <Globe size={22} /> : <Users size={22} />}</span>
                    <span className="flex-1 text-left"><strong>{t.label}</strong><small>{online ? "Görüntülü görüşme, evinizden" : "Uzmanın ofisinde"}</small></span>
                    <span className="ba-radio" />
                  </button>
                );
              })}
            </div>
          </section>

          <section className="ba-card">
            <h2 className="ba-h"><span>2</span>Tarih ve saat</h2>
            <div className="ba-dt">
              <div className="ba-cal">
                <div className="ba-cal-head">
                  <button type="button" aria-label="Önceki ay" disabled={month <= minMonth} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={18} /></button>
                  <strong>{TR_MONTHS[month.getMonth()]} {month.getFullYear()}</strong>
                  <button type="button" aria-label="Sonraki ay" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={18} /></button>
                </div>
                <div className="ba-cal-grid">
                  {TR_DAYS_SHORT.map((d) => <span key={d} className="ba-cal-dow">{d}</span>)}
                  {grid.map((d, i) => {
                    if (!d) return <span key={i} />;
                    const k = keyOf(d);
                    const closed = k < todayKey || slotsFor(k).length === 0;
                    const sel = formData.appointmentDate === k;
                    return (
                      <button type="button" key={k} disabled={closed} aria-pressed={sel} aria-label={formatDayTitle(k)}
                        className={`ba-day ${sel ? "ba-day-sel" : ""} ${closed ? "ba-day-off" : ""}`}
                        onClick={() => setFormData((p) => ({ ...p, appointmentDate: k, appointmentTime: "" }))}>{d.getDate()}</button>
                    );
                  })}
                </div>
                <div className="ba-legend"><span><i className="ba-lg-av" />Müsait</span><span><i className="ba-lg-sel" />Seçili</span><span><i className="ba-lg-off" />Kapalı</span></div>
              </div>

              <div className="ba-slots">
                {formData.appointmentDate ? (
                  <>
                    <div className="ba-slots-head"><strong>{formatDayTitle(formData.appointmentDate)}</strong><span>{daySlots.length} boş saat</span></div>
                    {groupMeta.map(({ k, label, Icon }) => groups[k].length > 0 && (
                      <div key={k} className="ba-slot-group">
                        <p><Icon size={15} /> {label}</p>
                        <div className="ba-slot-grid">
                          {groups[k].map((t) => (
                            <button type="button" key={t} aria-pressed={formData.appointmentTime === t} className={formData.appointmentTime === t ? "ba-slot-sel" : ""} onClick={() => handleInputChange("appointmentTime", t)}>{t}</button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="ba-slots-empty"><Calendar size={26} /><p>Saatleri görmek için takvimden bir gün seçin.</p></div>
                )}
              </div>
            </div>
          </section>

          <section className="ba-card">
            <h2 className="ba-h"><span>3</span>Bilgileriniz</h2>
            <div className="ba-fields">
              <label className="ba-field ba-field-full"><small>Ad Soyad *</small><div><User size={18} /><input value={formData.patientName} onChange={(e) => handleInputChange("patientName", e.target.value)} placeholder="Adınız ve soyadınız" autoComplete="name" required /></div></label>
              <label className="ba-field"><small>E-posta *</small><div><Mail size={18} /><input type="email" value={formData.patientEmail} onChange={(e) => handleInputChange("patientEmail", e.target.value)} placeholder="ornek@eposta.com" autoComplete="email" required /></div></label>
              <label className="ba-field"><small>Telefon *</small><div><span className="ba-flag">🇹🇷</span><input type="tel" value={formData.patientPhone} onChange={(e) => handleInputChange("patientPhone", e.target.value)} placeholder="05XX XXX XX XX" autoComplete="tel" required /></div></label>
            </div>
            <AppointmentOtp phone={formData.patientPhone} name={formData.patientName} email={formData.patientEmail} onVerified={setPhoneProof} />
            <p className="ba-note"><Info size={17} /> Bu başvuruda sağlık açıklaması alınmaz. Yalnız iletişim ve randevu bilgilerinizi paylaşın.</p>
            <p className="ba-legal">Kişisel verilerinizin işlenmesine ilişkin <Link to="/aydinlatma-metni" target="_blank">Aydınlatma Metni</Link>'ni ve <Link to="/ziyaretci-danisan-sozlesmesi" target="_blank">Ziyaretçi-Danışan Sözleşmesi</Link>'ni inceleyebilirsiniz.</p>
            <div className="ba-submit-wrap">
              <button type="submit" className="ba-primary ba-submit" disabled={submitting || !ready} aria-disabled={!ready}>
                {submitting ? "Gönderiliyor…" : <><Check size={20} /> Randevu Talep Et</>}
              </button>
            </div>
          </section>
        </div>

        <aside className="ba-side">
          <div className="ba-desktop-only"><ExpertCard /></div>
          <div className="ba-card">
            <h3 className="ba-side-h">Randevu özeti</h3>
            <ul className="ba-sum">
              <li><span><Calendar size={17} /></span><div><small>Tarih</small><strong>{formData.appointmentDate ? formatDayTitle(formData.appointmentDate) : "—"}</strong></div></li>
              <li><span><Clock size={17} /></span><div><small>Saat</small><strong>{formData.appointmentTime ? `${formData.appointmentTime} – ${endTime(formData.appointmentTime)}` : "—"}</strong></div></li>
              <li><span>{formData.appointmentType === "online" ? <Video size={17} /> : <MapPin size={17} />}</span><div><small>Görüşme türü</small><strong>{formData.appointmentType ? typeLabel(formData.appointmentType) : "—"}</strong></div></li>
            </ul>
            <p className="ba-sum-note">Talebiniz onaylandığında SMS ile bilgilendirilirsiniz.</p>
          </div>
          <div className="ba-trust">
            <p><ShieldCheck size={17} /> Talebiniz önce ekibimizce incelenir</p>
            <p><Info size={17} /> Sağlık bilgisi istenmez</p>
            <p><Phone size={17} /> Telefonunuz SMS koduyla doğrulanır</p>
          </div>
        </aside>
      </form>
    </div>
  );
};

export default BookAppointment;
