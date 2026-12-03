import { useLiveRefresh } from "@/hooks/useLiveRefresh";
import PanelKpi from "@/components/admin/PanelKpi";
import "./panel-pages.css";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import Footer from "@/components/Footer";
import AdminBackButton from "@/components/AdminBackButton";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useUserRole } from "@/hooks/useUserRole";
import { Calendar, Check, Users, ChevronLeft, ChevronRight, AlertTriangle, Clock, StickyNote, Plus, Trash2, Pencil, UserCheck, Video, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Helmet } from "react-helmet-async";
import FaceToFaceReferralsPanel from "@/components/admin/FaceToFaceReferralsPanel";
import { getSpecialistConsultation } from "@/lib/specialistConsultation";

interface UrgentNote {
  id: string;
  note: string;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
}

interface Specialist {
  id: string;
  name: string;
  specialty: string;
  city: string;
  online_consultation: boolean | null;
  face_to_face_consultation: boolean | null;
  payment_day: number | null;
  internal_number: string | null;
}

interface ClientReferral {
  specialist_id: string;
  referred_at: string | null;
  is_referred: boolean;
}

interface SpecialistWithReferral extends Specialist {
  hasReferralInCycle: boolean;
  daysUntilPayment: number;
  daysSinceLastReferral: number | null;
  lastReferralDate: string | null;
  calendarNote: string;
}

let calendarCache: any[] | null = null;
let urgentCache: any[] | null = null;

const ClientCalendar = ({ embedded = false }: { embedded?: boolean } = {}) => {
  const [specialists, setSpecialistsState] = useState<SpecialistWithReferral[]>(() => (calendarCache as SpecialistWithReferral[]) ?? []);
  const setSpecialists: typeof setSpecialistsState = (value) =>
    setSpecialistsState((prev) => {
      const next = typeof value === "function" ? (value as (p: SpecialistWithReferral[]) => SpecialistWithReferral[])(prev) : value;
      calendarCache = next;
      return next;
    });
  const [loading, setLoading] = useState(!calendarCache);
  const [urgentTab, setUrgentTab] = useState<"other" | "diet">("other");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [urgentNotes, setUrgentNotes] = useState<UrgentNote[]>(() => (urgentCache as UrgentNote[]) ?? []);
  const [newUrgentNote, setNewUrgentNote] = useState("");
  const [editingUrgentId, setEditingUrgentId] = useState<string | null>(null);
  const [editingUrgentText, setEditingUrgentText] = useState("");
  const [savingUrgent, setSavingUrgent] = useState(false);
  const [showFaceToFace, setShowFaceToFace] = useState(false);
  const { userProfile, loading: roleLoading } = useUserRole();
  const { toast } = useToast();

  const canAccess = !roleLoading && !!userProfile && userProfile.is_approved && ['admin', 'staff'].includes(userProfile.role);

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  const monthNames = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ];

  // Ödeme gününe kaç gün kaldığını hesapla
  const calculateDaysUntilPayment = (paymentDay: number): number => {
    const now = new Date();
    const currentDay = now.getDate();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    if (paymentDay >= currentDay) {
      return paymentDay - currentDay;
    } else {
      return (daysInMonth - currentDay) + paymentDay;
    }
  };


  const fetchSpecialistsWithReferrals = async () => {
    try {
      if (!calendarCache) setLoading(true);

      const { data: specialistsData, error: specialistsError } = await supabase
        .from('specialists')
        .select('id, name, specialty, city, online_consultation, face_to_face_consultation, payment_day, internal_number, created_at, email, phone')
        .eq('is_active', true)
        .not('payment_day', 'is', null)
        .order('payment_day', { ascending: true });

      if (specialistsError) throw specialistsError;

      // Yalnızca onaylanmış siparişi olan uzmanlar takvimde görünür.
      // Sipariş farklı e-postayla açılmış olabilir: e-posta VEYA telefon (son 10 hane) eşleşmesi yeterli.
      const normPhone = (p?: string | null) => {
        const d = (p || '').replace(/\D/g, '');
        return d.length >= 10 ? d.slice(-10) : '';
      };
      const approvedEmails = new Set<string>();
      const approvedPhones = new Set<string>();
      for (let from = 0; ; from += 1000) {
        const { data: approvedOrders, error: ordersError } = await supabase
          .from('orders')
          .select('customer_email, customer_phone')
          .is('deleted_at', null)
          .in('status', ['approved', 'completed'])
          .range(from, from + 999);
        if (ordersError) throw ordersError;
        (approvedOrders || []).forEach((o: { customer_email: string | null; customer_phone: string | null }) => {
          if (o.customer_email) approvedEmails.add(o.customer_email.trim().toLowerCase());
          const ph = normPhone(o.customer_phone);
          if (ph) approvedPhones.add(ph);
        });
        if (!approvedOrders || approvedOrders.length < 1000) break;
      }

      // Siparişte e-posta tek harf hatalı yazılmış olabilir (ör. ebayindirci / ebayindirici):
      // aynı alan adında, kullanıcı adı en fazla 1 harf farklıysa eşleşme sayılır.
      const oneEditApart = (a: string, b: string) => {
        if (a === b) return true;
        if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 6) return false;
        let i = 0, j = 0, diff = 0;
        while (i < a.length && j < b.length) {
          if (a[i] === b[j]) { i++; j++; continue; }
          if (++diff > 1) return false;
          if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
        }
        return diff + (a.length - i) + (b.length - j) <= 1;
      };
      const approvedEmailList = Array.from(approvedEmails);
      const hasApprovedEmail = (email?: string | null) => {
        const e = (email || '').trim().toLowerCase();
        if (!e) return false;
        if (approvedEmails.has(e)) return true;
        const [local, domain] = e.split('@');
        if (!local || !domain) return false;
        return approvedEmailList.some((o) => {
          const [ol, od] = o.split('@');
          return od === domain && !!ol && oneEditApart(local, ol);
        });
      };

      // Son 3 ayın yönlendirmelerini çek (referred_at ile birlikte)
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

      const [referralsResult, notesResult] = await Promise.all([
        supabase
          .from('client_referrals')
          .select('specialist_id, referred_at, is_referred')
          .eq('is_referred', true)
          .gte('referred_at', threeMonthsAgo.toISOString()),
        supabase
          .from('calendar_notes')
          .select('specialist_id, note')
      ]);

      if (referralsResult.error) throw referralsResult.error;
      const referralsData = referralsResult.data;

      // Her uzman için takvim notunu al
      const notesMap: Record<string, string> = {};
      (notesResult.data || []).forEach((n: { specialist_id: string; note: string }) => {
        if (n.note && n.note.trim()) {
          notesMap[n.specialist_id] = n.note;
        }
      });

      // Test üyeliklerini ve yönlendirme istemeyen uzmanları gizle
      // ("Faydalı Bilgiler" #0000, "Uzm. Dr. Ayfer Aydın" #111111111111,
      //  "Uzm. Psk. Dan. İlknur Ünal" #1155 - yönlendirme istemiyor)
      const visibleSpecialists = (specialistsData || []).filter(
        (s) =>
          (hasApprovedEmail(s.email) ||
            (!!normPhone(s.phone) && approvedPhones.has(normPhone(s.phone)))) &&
          s.name?.trim() !== "Faydalı Bilgiler" &&
          String(s.internal_number || "").trim() !== "0000" &&
          String(s.internal_number || "").trim() !== "111111111111" &&
          String(s.internal_number || "").trim() !== "1155"
      );

      // Her uzman için döngü içinde yönlendirme var mı kontrol et
      const specialistsWithReferrals: SpecialistWithReferral[] = visibleSpecialists.map(specialist => {
        const paymentDay = specialist.payment_day || 1;
        const today = new Date();

        const specialistReferrals = (referralsData || [])
          .filter((r: ClientReferral) => r.specialist_id === specialist.id && r.referred_at)
          .sort((a: ClientReferral, b: ClientReferral) =>
            new Date(b.referred_at || 0).getTime() - new Date(a.referred_at || 0).getTime()
          );

        const lastReferral = specialistReferrals[0];
        const lastReferralDate = lastReferral?.referred_at || null;

        let daysSinceLastReferral: number | null = null;
        let hasReferralInCycle = false;

        if (lastReferralDate) {
          const lastDate = new Date(lastReferralDate);
          const diffMs = today.getTime() - lastDate.getTime();
          daysSinceLastReferral = Math.floor(diffMs / (1000 * 60 * 60 * 24));
          hasReferralInCycle = daysSinceLastReferral < 10;
        }

        return {
          ...specialist,
          hasReferralInCycle,
          daysUntilPayment: calculateDaysUntilPayment(paymentDay),
          daysSinceLastReferral,
          lastReferralDate,
          calendarNote: notesMap[specialist.id] || "",
        };
      });

      setSpecialists(specialistsWithReferrals);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Hata",
        description: "Veriler yüklenirken hata oluştu",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const saveNote = async (specialistId: string, note: string) => {
    setSavingNote(true);
    try {
      const { error } = await supabase
        .from('calendar_notes')
        .upsert(
          { specialist_id: specialistId, note, updated_at: new Date().toISOString() },
          { onConflict: 'specialist_id' }
        );

      if (error) throw error;

      setSpecialists(prev => prev.map(s =>
        s.id === specialistId ? { ...s, calendarNote: note } : s
      ));
      setEditingNoteId(null);
      toast({ title: "Not kaydedildi" });
    } catch {
      toast({ title: "Hata", description: "Not kaydedilemedi", variant: "destructive" });
    } finally {
      setSavingNote(false);
    }
  };
  const fetchUrgentNotes = async () => {
    const { data, error } = await supabase
      .from('urgent_referral_notes')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) { urgentCache = data; setUrgentNotes(data as UrgentNote[]); }
  };

  const addUrgentNote = async () => {
    const text = newUrgentNote.trim();
    if (!text) return;
    setSavingUrgent(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from('urgent_referral_notes')
        .insert({
          note: text,
          created_by: user?.id || null,
          created_by_name: userProfile?.name || user?.email || null,
        })
        .select()
        .single();
      if (error) throw error;
      setUrgentNotes(prev => [data as UrgentNote, ...prev]);
      setNewUrgentNote("");
      toast({ title: "Not eklendi" });
    } catch {
      toast({ title: "Hata", description: "Not eklenemedi", variant: "destructive" });
    } finally {
      setSavingUrgent(false);
    }
  };

  const updateUrgentNote = async (id: string) => {
    const text = editingUrgentText.trim();
    if (!text) return;
    setSavingUrgent(true);
    try {
      const { error } = await supabase
        .from('urgent_referral_notes')
        .update({ note: text, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
      setUrgentNotes(prev => prev.map(n => n.id === id ? { ...n, note: text } : n));
      setEditingUrgentId(null);
      toast({ title: "Not güncellendi" });
    } catch {
      toast({ title: "Hata", description: "Not güncellenemedi", variant: "destructive" });
    } finally {
      setSavingUrgent(false);
    }
  };

  const deleteUrgentNote = async (id: string) => {
    if (!confirm("Bu notu silmek istediğinize emin misiniz?")) return;
    try {
      const { error } = await supabase.from('urgent_referral_notes').delete().eq('id', id);
      if (error) throw error;
      setUrgentNotes(prev => prev.filter(n => n.id !== id));
      toast({ title: "Not silindi" });
    } catch {
      toast({ title: "Hata", description: "Not silinemedi", variant: "destructive" });
    }
  };


  useEffect(() => {
    if (canAccess) {
      fetchSpecialistsWithReferrals();
      fetchUrgentNotes();
    }
  }, [canAccess, currentMonth, currentYear]);

  useLiveRefresh(["client_referrals", "urgent_referral_notes", "orders", "specialists"], async () => {
    await Promise.all([fetchSpecialistsWithReferrals(), fetchUrgentNotes()]);
  }, { enabled: !!canAccess });

  const goToPreviousMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const goToCurrentMonth = () => {
    setCurrentDate(new Date());
  };

  // Acil yönlendirme: Döngü içinde yönlendirme yapılmamış uzmanlar
  // Hiç yönlendirme yapılmayanlar en üstte, sonra gün sayısına göre sırala
  const urgentSpecialists = specialists
    .filter(s => !s.hasReferralInCycle)
    .sort((a, b) => {
      const aNoReferral = a.daysSinceLastReferral === null;
      const bNoReferral = b.daysSinceLastReferral === null;
      if (aNoReferral && !bNoReferral) return -1;
      if (!aNoReferral && bNoReferral) return 1;
      if (aNoReferral && bNoReferral) return a.daysUntilPayment - b.daysUntilPayment;
      return (b.daysSinceLastReferral ?? 0) - (a.daysSinceLastReferral ?? 0);
    });

  const isDietitian = (s: SpecialistWithReferral) =>
    (s.specialty || "").toLocaleLowerCase("tr-TR").includes("diyet");
  const urgentDietitians = urgentSpecialists.filter(isDietitian);
  const urgentOthers = urgentSpecialists.filter(s => !isDietitian(s));
  const visibleUrgent = urgentTab === "diet" ? urgentDietitians : urgentOthers;

  const groupedByPaymentDay = specialists.reduce((acc, specialist) => {
    const day = specialist.payment_day || 0;
    if (!acc[day]) {
      acc[day] = [];
    }
    acc[day].push(specialist);
    return acc;
  }, {} as Record<number, SpecialistWithReferral[]>);

  const sortedDays = Object.keys(groupedByPaymentDay)
    .map(Number)
    .sort((a, b) => a - b);

  const totalSpecialists = specialists.length;
  const referredCount = specialists.filter(s => s.hasReferralInCycle).length;
  const pendingCount = totalSpecialists - referredCount;
  const urgentCount = urgentSpecialists.length;

  if (roleLoading || loading) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center">
        <div className="bg-card p-10 rounded-3xl shadow-2xl text-center border border-border">
          <div className="w-20 h-20 ap-lavender rounded-full flex items-center justify-center mx-auto mb-6 ">
            <Calendar className="w-10 h-10 text-foreground" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Yükleniyor...</h2>
          <p className="text-muted-foreground">Danışan takvimi yükleniyor</p>
        </div>
      </div>
    );
  }

  if (!canAccess) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center">
        <div className="bg-card p-10 rounded-3xl shadow-2xl text-center border border-border">
          <h2 className="text-3xl font-bold text-destructive mb-4">Erişim Reddedildi</h2>
          <p className="text-muted-foreground">Bu sayfaya erişim yetkiniz bulunmamaktadır.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
        <title>Danışan Takvimi - Divan Paneli</title>
      </Helmet>

      <div className="ap-page">
        {!embedded && <HorizontalNavigation />}

        <main className="ap-inner">
          {!embedded && <AdminBackButton />}

          <div className="ap-heading">
            <div><div className="ap-crumb">Danışanlar &amp; Randevu / Danışan Takvimi</div><h1>Danışan takvimi</h1><p>Ödeme günlerine göre uzman yönlendirme takibi</p></div>
            <div className="ap-actions">
              <Button variant="outline" className="ap-outline" onClick={()=>setShowFaceToFace(v=>!v)}><MapPin size={16}/>{showFaceToFace ? 'Yüz Yüze Panelini Kapat' : 'Yüz Yüze Danışmanlık'}</Button>
              <div className="ap-actions"><Button variant="outline" size="icon" className="ap-outline" aria-label="Önceki ay" onClick={goToPreviousMonth}><ChevronLeft size={16}/></Button><Button variant="outline" className="ap-outline" onClick={goToCurrentMonth}>{monthNames[currentMonth-1]} {currentYear}</Button><Button variant="outline" size="icon" className="ap-outline" aria-label="Sonraki ay" onClick={goToNextMonth}><ChevronRight size={16}/></Button></div>
            </div>
          </div>
          <div className="ap-kpis">
            <PanelKpi label="Toplam uzman" value={totalSpecialists} detail="Bu ay" icon={Users}/>
            <PanelKpi label="Yönlendirildi" value={referredCount} detail={`%${totalSpecialists ? Math.round(referredCount/totalSpecialists*100) : 0}`} icon={Check} tone="mint"/>
            <PanelKpi label="Bekliyor" value={pendingCount} detail="Yönlendirme bekleniyor" icon={Clock} tone="peach"/>
            <PanelKpi label="Yönlendirme bekliyor" value={urgentCount} detail="Acil takip" icon={AlertTriangle} tone="rose"/>
          </div>
          <section className="ap-payment-map">
            <div className="flex justify-between gap-3 flex-wrap"><h2>Ödeme günü haritası</h2><div className="ap-map-legend"><span><Check size={12}/>Tamamlandı</span><span><Clock size={12}/>Bekleyen var</span><span>Uzman yok</span></div></div>
            <div className="ap-map-days">{Array.from({length:new Date(currentYear,currentMonth,0).getDate()},(_,i)=>i+1).map(day=>{
              const group=groupedByPaymentDay[day] || []; const pending=group.some(s=>!s.hasReferralInCycle);
              return <Button key={day} variant="ghost" disabled={!group.length} className={`ap-map-day ap-map-${!group.length ? 'empty' : pending ? 'pending' : 'complete'}`} aria-label={`${day}. gün, ${group.length} uzman`} onClick={()=>document.getElementById(`payment-day-${day}`)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',block:'start'})}>{day}{group.length>0 && (pending ? <Clock size={12}/> : <Check size={12}/>)}</Button>;
            })}</div>
          </section>
          {showFaceToFace && <FaceToFaceReferralsPanel />}

          <div className="ap-calendar-top">
          {/* MANUAL URGENT NOTES PANEL */}
          <Card className="ap-calendar-notes">
            <CardHeader className="bg-muted py-4 px-6 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 ap-primary rounded-xl flex items-center justify-center">
                  <StickyNote className="w-5 h-5 text-foreground" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-foreground">
                    Manuel notlar
                  </CardTitle>
                  <p className="text-muted-foreground text-sm mt-1">
                    Acil yönlendirme notları
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {/* Add new note */}
              <div className="flex flex-col sm:flex-row gap-2">
                <Textarea
                  value={newUrgentNote}
                  onChange={(e) => setNewUrgentNote(e.target.value)}
                  placeholder="Yeni not yazın... (örn: Ahmet Bey'i Salı günü ara)"
                  className="bg-muted border-border text-foreground placeholder:text-slate-500 min-h-[60px] resize-none focus-visible:ring-amber-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      addUrgentNote();
                    }
                  }}
                />
                <Button
                  onClick={addUrgentNote}
                  disabled={savingUrgent || !newUrgentNote.trim()}
                  className="ap-primary hover:bg-primary text-foreground sm:self-stretch sm:px-6"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Not Ekle
                </Button>
              </div>

              {/* Notes list */}
              {urgentNotes.length === 0 ? (
                <p className="text-muted-foreground text-sm italic text-center py-4">
                  Henüz not eklenmemiş.
                </p>
              ) : (
                <div className="space-y-2">
                  {urgentNotes.map(note => (
                    <div
                      key={note.id}
                      className="ap-manual-note"
                    >
                      {editingUrgentId === note.id ? (
                        <div className="flex flex-col gap-2">
                          <Textarea
                            value={editingUrgentText}
                            onChange={(e) => setEditingUrgentText(e.target.value)}
                            className="bg-card border-border text-foreground min-h-[60px] resize-none focus-visible:ring-amber-500"
                            autoFocus
                          />
                          <div className="flex gap-2 justify-end">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingUrgentId(null)}
                              className="text-muted-foreground hover:text-foreground h-8"
                            >
                              İptal
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => updateUrgentNote(note.id)}
                              disabled={savingUrgent}
                              className="ap-primary hover:bg-primary text-foreground h-8"
                            >
                              Kaydet
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-foreground text-sm whitespace-pre-wrap break-words">
                              {note.note}
                            </p>
                            <p className="text-muted-foreground text-xs mt-1.5">
                              {note.created_by_name && <span>{note.created_by_name} • </span>}
                              {new Date(note.created_at).toLocaleString('tr-TR', {
                                day: '2-digit', month: '2-digit', year: 'numeric',
                                hour: '2-digit', minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => {
                                setEditingUrgentId(note.id);
                                setEditingUrgentText(note.note);
                              }}
                              className="text-muted-foreground hover:text-foreground h-8 w-8"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => deleteUrgentNote(note.id)}
                              className="text-muted-foreground hover:text-red-400 h-8 w-8"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* URGENT SECTION */}
          {urgentSpecialists.length > 0 && (
            <Card className="ap-calendar-urgent">
              <CardHeader className="ap-rose py-4 px-6 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 ap-rose rounded-xl flex items-center justify-center ">
                    <AlertTriangle className="w-5 h-5 text-foreground" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                      Acil yönlendirme gerekli
                    </CardTitle>
                    <p className="text-destructive text-sm mt-1">
                      Yönlendirme bekleyen uzmanlar
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {([["other", "Psikolog, Aile Danışmanı vb.", urgentOthers.length], ["diet", "Diyetisyenler", urgentDietitians.length]] as const).map(([key, label, count]) => (
                    <Button variant="ghost"
                      key={key}
                      type="button"
                      onClick={() => setUrgentTab(key)}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${urgentTab === key ? "bg-card text-destructive" : "ap-rose text-destructive hover:bg-muted"}`}
                    >
                      {label} ({count})
                    </Button>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-red-800">
                  {visibleUrgent.length === 0 && (
                    <p className="p-5 text-destructive text-sm">Bu grupta acil yönlendirme bekleyen uzman yok.</p>
                  )}
                  {visibleUrgent.map(specialist => {
                    const consultation = getSpecialistConsultation(specialist);
                    return (
                    <div
                      key={specialist.id}
                      className="ap-urgent-row"
                    >
                      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="ap-urgent-day">
                            <span className="text-foreground font-bold text-lg">
                              {specialist.daysUntilPayment}
                            </span><small>gün</small>
                          </div>
                          <div className="min-w-0 break-words">
                            <p className="font-semibold text-foreground text-lg">{specialist.name}</p>
                            <p className="text-destructive text-sm">
                              {specialist.specialty} • {specialist.city}
                              {specialist.internal_number && ` • #${specialist.internal_number}`}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              {consultation.online && (
                                <Badge variant="secondary" className="gap-1.5">
                                  <Video className="h-3.5 w-3.5 shrink-0" />
                                  Online
                                </Badge>
                              )}
                              {consultation.faceToFace && (
                                <Badge variant="secondary" className="gap-1.5 max-w-full whitespace-normal break-words">
                                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                                  <span>Yüz yüze • {consultation.faceToFaceCity || "Şehir belirtilmemiş"}</span>
                                </Badge>
                              )}
                              {!consultation.online && !consultation.faceToFace && (
                                <Badge variant="secondary">Danışmanlık türü belirtilmemiş</Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pl-16 xl:pl-0 xl:justify-end shrink-0">
                          <Badge className="bg-muted text-foreground border-border px-3 py-1">
                            Ödeme: her ayın {specialist.payment_day}. günü
                          </Badge>
                          {specialist.daysSinceLastReferral !== null ? (
                            <Badge className="ap-rose text-foreground border-red-500 px-3 py-1 ">
                              Son yönlendirme: {specialist.daysSinceLastReferral} gün önce
                            </Badge>
                          ) : (
                            <Badge className="ap-rose text-foreground border-red-500 px-3 py-1 ">
                              Hiç yönlendirme yapılmadı
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Not alanı */}
                      <div className="mt-3 ml-16">
                        {editingNoteId === specialist.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={noteText}
                              onChange={(e) => setNoteText(e.target.value)}
                              placeholder="Not yazın..."
                              className="flex-1 bg-card border border-border rounded-lg px-3 py-1.5 text-sm text-foreground placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveNote(specialist.id, noteText);
                                if (e.key === 'Escape') setEditingNoteId(null);
                              }}
                            />
                            <Button
                              size="sm"
                              onClick={() => saveNote(specialist.id, noteText)}
                              disabled={savingNote}
                              className="ap-primary hover:bg-blue-700 text-foreground h-8 px-3"
                            >
                              Kaydet
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingNoteId(null)}
                              className="text-muted-foreground hover:text-foreground h-8 px-2"
                            >
                              İptal
                            </Button>
                          </div>
                        ) : (
                          <Button variant="ghost"
                            onClick={() => {
                              setEditingNoteId(specialist.id);
                              setNoteText(specialist.calendarNote || "");
                            }}
                            className="ap-note h-auto justify-start whitespace-normal text-sm"
                          >
                            <StickyNote className="w-3.5 h-3.5" />
                            {specialist.calendarNote ? (
                              <span className="text-foreground">{specialist.calendarNote}</span>
                            ) : (
                              <span className="italic">Not ekle...</span>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}


          </div>
          {/* All Specialists by Payment Day */}
          <div className="ap-grid">
            <h2 className="text-xl font-semibold col-span-full flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Tüm Uzmanlar (Ödeme Günlerine Göre)
            </h2>

            {sortedDays.map(day => {
              const daySpecialists = groupedByPaymentDay[day];
              const referred = daySpecialists.filter(s => s.hasReferralInCycle).length;
              const pending = daySpecialists.length - referred;
              const hasUrgent = daySpecialists.some(s => !s.hasReferralInCycle);

              return (
                <Card
                  key={day}
                  id={`payment-day-${day}`}
                  className={`ap-payment-group ${hasUrgent ? 'is-pending' : ''}`}
                >
                  <CardHeader className={`py-3 px-6 border-b ${
                    hasUrgent
                      ? 'ap-peach border-orange-800'
                      : 'bg-muted border-border'
                  }`}>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-semibold flex items-center gap-3 text-foreground">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-foreground font-bold ${
                          hasUrgent ? 'ap-peach' : 'ap-lavender'
                        }`}>
                          {day}
                        </div>
                        Her ayın {day}. günü
                        {hasUrgent && (
                          <span className="text-muted-foreground text-sm font-normal ml-2">
                            Yönlendirme bekliyor
                          </span>
                        )}
                      </CardTitle>
                      <div className="flex items-center gap-2 w-full">
                        <Badge className="ap-mint border-0">
                          {referred} tamamlandı
                        </Badge>
                        <Badge className="ap-peach border-0">
                          {pending} bekliyor
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className={`divide-y ${hasUrgent ? 'divide-orange-800' : 'divide-slate-700'}`}>
                      {daySpecialists
                        .sort((a, b) => {
                          // Önce yönlendirme yapılmayanlar
                          if (!a.hasReferralInCycle && !b.hasReferralInCycle) {
                            return a.daysUntilPayment - b.daysUntilPayment;
                          }
                          if (!a.hasReferralInCycle) return -1;
                          if (!b.hasReferralInCycle) return 1;
                          return 0;
                        })
                        .map(specialist => {
                          const needsReferral = !specialist.hasReferralInCycle;

                          return (
                            <div
                              key={specialist.id}
                              className="ap-payment-row"
                            >
                              <div className="flex items-center gap-4">
                                {specialist.hasReferralInCycle ? (
                                  <div className="w-10 h-10 ap-mint rounded-xl flex items-center justify-center">
                                    <Check className="w-5 h-5 text-foreground" />
                                  </div>
                                ) : needsReferral ? (
                                  <div className="w-10 h-10 ap-rose rounded-xl flex items-center justify-center ">
                                    <span className="text-foreground font-bold text-sm">
                                      {specialist.daysUntilPayment}
                                    </span>
                                  </div>
                                ) : (
                                  <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center">
                                    <span className="text-foreground text-sm font-medium">
                                      {specialist.name.charAt(0)}
                                    </span>
                                  </div>
                                )}
                                <div>
                                  <p className={`font-medium ${
                                    specialist.hasReferralInCycle
                                      ? 'text-foreground'
                                      : needsReferral
                                        ? 'text-destructive'
                                        : 'text-foreground'
                                  }`}>
                                    {specialist.name}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {specialist.specialty} • {specialist.city}
                                    {specialist.internal_number && ` • #${specialist.internal_number}`}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                {!specialist.hasReferralInCycle && (
                                  <Badge
                                    className={`${
                                      needsReferral
                                        ? 'ap-rose text-foreground border-red-600'
                                        : 'bg-muted text-foreground border-border'
                                    }`}
                                  >
                                    {specialist.daysUntilPayment === 0
                                      ? "Bugün!"
                                      : `${specialist.daysUntilPayment} gün`}
                                  </Badge>
                                )}
                                <Badge
                                  className={specialist.hasReferralInCycle
                                    ? "ap-mint text-foreground border-emerald-600"
                                    : "bg-muted text-muted-foreground border-border"
                                  }
                                >
                                  {specialist.hasReferralInCycle ? "Yönlendirildi ✓" : "Bekliyor"}
                                </Badge>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {sortedDays.length === 0 && (
              <Card className="p-12 text-center bg-card border-border">
                <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-muted-foreground mb-2">Ödeme günü tanımlanmış uzman bulunamadı</h3>
                <p className="text-muted-foreground">Uzman profillerinde ödeme günü bilgisi girilmelidir.</p>
              </Card>
            )}
          </div>
        </main>

        {!embedded && <Footer />}
      </div>
    </>
  );
};

export default ClientCalendar;
