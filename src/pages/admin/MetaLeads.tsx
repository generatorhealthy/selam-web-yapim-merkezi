import { useLiveRefresh } from "@/hooks/useLiveRefresh";
import { isCallbackDue } from "@/lib/panelListFilters";
import "./panel-pages.css";
import { LayoutGrid, List, Users, CalendarDays, Inbox } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import ClientReferrals from "./ClientReferrals";
import ClientCalendar from "./ClientCalendar";
import { useState, useEffect, useCallback, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import Footer from "@/components/Footer";
import AdminBackButton from "@/components/AdminBackButton";
import AiCallPanel from "@/components/admin/AiCallPanel";
import BulkIvrDialog from "@/components/admin/BulkIvrDialog";
import IvrStatisticsPanel from "@/components/admin/IvrStatisticsPanel";
import { useUserRole } from "@/hooks/useUserRole";
import { expertsForTherapy } from "@/lib/leadIvr";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Activity, RefreshCw, Phone, Search, Video, MapPin, UserCheck, StickyNote, Check, Clock, Copy, PhoneForwarded, Send } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

// The AI calling module is hidden from this screen for now; flip to true to show it again.
const SHOW_AI_CALL_PANEL = false;

interface Lead {
  id: string;
  full_name: string;
  phone: string;
  consultation_type: string;
  therapy_type: string | null;
  source: string | null;
  lead_date: string | null;
  status: string;
  call_attempts: number;
  notes: string | null;
  welcome_sent_at: string | null;
  callback_at: string | null;
  created_at: string;
}

// Pretty labels for the raw therapy_type values coming from the sheet.
const THERAPY_LABELS: Record<string, string> = {
  bireysel_terapi: "Bireysel Terapi",
  cift_terapisi: "Çift Terapisi",
  "çift_terapisi": "Çift Terapisi",
  aile_terapisi: "Aile Terapisi",
  cocuk_terapisi: "Çocuk Terapisi",
  "çocuk_terapisi": "Çocuk Terapisi",
  ergen_terapisi: "Ergen Terapisi",
};

const prettyTherapy = (raw: string | null): string => {
  if (!raw) return "";
  const key = raw.trim().toLowerCase();
  if (THERAPY_LABELS[key]) return THERAPY_LABELS[key];
  return raw
    .replace(/_/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toLocaleUpperCase("tr-TR") + w.slice(1))
    .join(" ");
};

// Formats the application date/time in Turkish locale.
const formatAppliedAt = (lead: { lead_date: string | null; created_at: string }): string => {
  const raw = lead.lead_date || lead.created_at;
  if (!raw) return "";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  return d.toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};




// Status categories mirror the Excel color coding the team uses.
const STATUS_OPTIONS = [
  {
    value: "new",
    label: "Yeni Gelenler",
    hint: "Henüz arama yapılmadı (beyaz)",
    badge: "bg-slate-100 text-slate-700 border-slate-300",
    card: "border-slate-200",
    dot: "bg-slate-400",
  },
  {
    value: "no_answer",
    label: "Açmayanlar",
    hint: "Aranan ama açmayanlar (kırmızı)",
    badge: "bg-red-100 text-red-700 border-red-300",
    card: "border-red-200 bg-red-50/40",
    dot: "bg-red-500",
  },
  {
    value: "callback",
    label: "Daha Sonra Ara",
    hint: "Görüşüldü, şu an müsait değil (pembe)",
    badge: "bg-pink-100 text-pink-700 border-pink-300",
    card: "border-pink-200 bg-pink-50/40",
    dot: "bg-pink-500",
  },
  {
    value: "wrong",
    label: "Yanlış Ulaşanlar",
    hint: "Yanlış numara / istemeyenler (siyah)",
    badge: "bg-zinc-800 text-zinc-100 border-zinc-700",
    card: "border-zinc-300 bg-zinc-100/60",
    dot: "bg-zinc-800",
  },
  {
    value: "transferred",
    label: "Aktarıldı",
    hint: "Uzmana aktarıldı (sarı)",
    badge: "bg-yellow-200 text-yellow-900 border-yellow-400",
    card: "border-yellow-300 bg-yellow-50/60",
    dot: "bg-yellow-500",
  },
  {
    value: "reapplied",
    label: "Tekrar Başvuru Sağlayanlar",
    hint: "Form üzerinden tekrar başvuranlar (mavi)",
    badge: "bg-blue-100 text-blue-700 border-blue-300",
    card: "border-blue-200 bg-blue-50/40",
    dot: "bg-blue-500",
  },
  {
    value: "ivr_pressed_1",
    label: "1'i Tuşlayanlar",
    hint: "Otomatik aramada aranmak istedi",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-300",
    card: "border-emerald-200 bg-emerald-50/40",
    dot: "bg-emerald-500",
  },
  {
    value: "ivr_pressed_2",
    label: "2'yi Tuşlayanlar",
    hint: "Otomatik aramada aranmak istemedi",
    badge: "bg-orange-100 text-orange-700 border-orange-300",
    card: "border-orange-200 bg-orange-50/40",
    dot: "bg-orange-500",
  },
];

const STATUS_MAP = Object.fromEntries(STATUS_OPTIONS.map((s) => [s.value, s]));

const LEAD_COLUMNS = "id, full_name, phone, consultation_type, therapy_type, source, lead_date, status, call_attempts, notes, welcome_sent_at, callback_at, created_at";
let leadsCache: any[] | null = null;
let leadsInFlight: Promise<any[]> | null = null;

/** Loads every lead with parallel 1000-row pages and keeps the result for instant reopening. */
export const loadAllLeads = (force = false): Promise<any[]> => {
  if (leadsInFlight) return leadsInFlight;
  if (leadsCache && !force) return Promise.resolve(leadsCache);
  leadsInFlight = (async () => {
    const pageSize = 1000;
    const { count, error: countError } = await supabase
      .from("danisan_basvurulari")
      .select("id", { count: "exact", head: true });
    if (countError) throw countError;
    const pages = Math.max(1, Math.ceil((count ?? 0) / pageSize) + 1);
    const results = await Promise.all(
      Array.from({ length: pages }, (_, i) =>
        supabase
          .from("danisan_basvurulari")
          .select(LEAD_COLUMNS)
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(i * pageSize, i * pageSize + pageSize - 1),
      ),
    );
    const failed = results.find((r) => r.error);
    if (failed?.error) throw failed.error;
    const seen = new Set<string>();
    const all = results.flatMap((r) => r.data || []).filter((row: any) => !seen.has(row.id) && seen.add(row.id));
    leadsCache = all;
    return all;
  })().finally(() => {
    leadsInFlight = null;
  });
  return leadsInFlight;
};

const MetaLeads = ({ embedded = false }: { embedded?: boolean } = {}) => {
  const { userProfile: ivrRole } = useUserRole();
  const [viewParams, setViewParams] = useSearchParams();
  const view = embedded ? "leads" : (viewParams.get("gorunum") || "leads");
  const setView = (v: string) => setViewParams((prev) => { const n = new URLSearchParams(prev); if (v === "leads") n.delete("gorunum"); else n.set("gorunum", v); return n; }, { replace: true });
  const [statisticsOpen, setStatisticsOpen] = useState(false);
  const [dueOnly, setDueOnly] = useState(false);
  const [listView, setListView] = useState(false);
  const { toast } = useToast();
  const [leads, setLeads] = useState<Lead[]>(() => (leadsCache as Lead[]) ?? []);
  const [loading, setLoading] = useState(!leadsCache);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingNote, setSavingNote] = useState<Record<string, boolean>>({});
  const [sendingWa, setSendingWa] = useState<Record<string, boolean>>({});
  const [planLoading, setPlanLoading] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [plan, setPlan] = useState<any[]>([]);
  const [bulkSmsLoading, setBulkSmsLoading] = useState(false);

  const sendReapplyBulkSms = async () => {
    const targetStatus = statusFilter === "no_answer" ? "no_answer" : statusFilter === "transferred" ? "transferred" : "wrong";
    const label = targetStatus === "no_answer" ? "Açmayanlar" : targetStatus === "transferred" ? "Aktarıldı" : "Yanlış Ulaşanlar";
    const count = leads.filter((l) => l.status === targetStatus).length;
    const confirmed = window.confirm(
      `${count} adet "${label}" kaydına SMS gönderilecek.\n\n` +
      (targetStatus === "transferred"
        ? `Mesaj: Daha önce uzmana yönlendirilen kişilere, görüşme gerçekleşmediyse /danismanlik-randevusu-al linki üzerinden tekrar başvuru davetiyesi.\n\n`
        : `Mesaj: /danismanlik-randevusu-al linki üzerinden tekrar başvuru davetiyesi.\n\n`) +
      `Devam edilsin mi?`
    );
    if (!confirmed) return;
    setBulkSmsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-reapply-bulk-sms", { body: { status: targetStatus } });
      if (error) throw error;
      if (data?.success === false) throw new Error(data.error || "SMS gönderilemedi");
      toast({
        title: "SMS gönderimi tamamlandı",
        description: `${data.sentCount ?? 0} numaraya gönderildi. Atlanan: ${data.skippedCount ?? 0}.`,
      });
      await fetchLeads();
    } catch (e: any) {
      toast({ title: "SMS gönderilemedi", description: e.message || "Bilinmeyen hata", variant: "destructive" });
    } finally {
      setBulkSmsLoading(false);
    }
  };

  const runRoutingPlan = async () => {
    setPlanLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("auto-call-router", {
        body: { dry_run: true, limit: 100 },
      });
      if (error) throw error;
      if (data?.success === false) throw new Error(data.error);
      setPlan(data.plan || []);
      setPlanOpen(true);
      toast({
        title: "Test planı hazır",
        description: `${data.new_lead_count} yeni danışan için yönlendirme planı oluşturuldu (arama yapılmadı).`,
      });
    } catch (e: any) {
      toast({ title: "Plan oluşturulamadı", description: e.message || "Bilinmeyen hata", variant: "destructive" });
    } finally {
      setPlanLoading(false);
    }
  };

  const fetchLeads = useCallback(async () => {
    if (!leadsCache) setLoading(true);
    try {
      const all = await loadAllLeads(true);
      setLeads(all);
    } catch {
      toast({ title: "Hata", description: "Danışanlar yüklenemedi.", variant: "destructive" });
    }
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useLiveRefresh(["danisan_basvurulari"], async () => {
    try { setLeads(await loadAllLeads(true)); } catch { /* sessiz */ }
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyContact = async (lead: Lead) => {
    const text = `${lead.full_name} - ${lead.phone}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(lead.id);
      setTimeout(() => setCopiedId((c) => (c === lead.id ? null : c)), 1500);
      toast({ title: "Kopyalandı", description: text });
    } catch {
      toast({ title: "Kopyalanamadı", variant: "destructive" });
    }
  };


  const saveNote = async (id: string) => {
    const draft = noteDrafts[id];
    const lead = leads.find((l) => l.id === id);
    if (draft === undefined || (lead?.notes ?? "") === draft) return;
    setSavingNote((p) => ({ ...p, [id]: true }));
    const { error } = await supabase.from("danisan_basvurulari").update({ notes: draft }).eq("id", id);
    setSavingNote((p) => ({ ...p, [id]: false }));
    if (error) {
      toast({ title: "Hata", description: "Not kaydedilemedi.", variant: "destructive" });
    } else {
      setLeads((p) => p.map((l) => (l.id === id ? { ...l, notes: draft } : l)));
      toast({ title: "Not kaydedildi" });
    }
  };

  const sendWelcome = async (lead: Lead) => {
    setSendingWa((p) => ({ ...p, [lead.id]: true }));
    try {
      const { data, error } = await supabase.functions.invoke("send-lead-welcome-whatsapp", {
        body: {
          leadId: lead.id,
          name: lead.full_name,
          phone: lead.phone,
          therapyType: lead.therapy_type,
        },
      });
      if (error) throw error;
      if (data?.success === false) throw new Error(data.error || "Mesaj gönderilemedi");
      const sentAt = new Date().toISOString();
      setLeads((p) => p.map((l) => (l.id === lead.id ? { ...l, welcome_sent_at: sentAt } : l)));
      toast({ title: "WhatsApp gönderildi", description: `${lead.full_name} numarasına hoş geldiniz mesajı iletildi.` });
    } catch (e: any) {
      toast({ title: "Gönderilemedi", description: e.message || "Bilinmeyen hata", variant: "destructive" });
    } finally {
      setSendingWa((p) => ({ ...p, [lead.id]: false }));
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("sync-meta-leads", {
        body: {},
      });
      if (error) throw error;
      if (data?.success === false) throw new Error(data.error);
      toast({
        title: "Güncellendi",
        description: `${data.inserted} yeni danışan eklendi (toplam ${data.total} okundu).`,
      });
      await fetchLeads();
    } catch (e: any) {
      toast({ title: "Çekim hatası", description: e.message || "Bilinmeyen hata", variant: "destructive" });
    } finally {
      setSyncing(false);
    }
  };


  const updateStatus = async (id: string, status: string) => {
    const prev = leads;
    setLeads((p) => p.map((l) => (l.id === id ? { ...l, status } : l)));
    const { error } = await supabase.from("danisan_basvurulari").update({ status }).eq("id", id);
    if (error) {
      setLeads(prev);
      toast({ title: "Hata", description: "Durum güncellenemedi.", variant: "destructive" });
    }
  };

  const saveCallback = async (id: string, value: string) => {
    const iso = value ? new Date(value).toISOString() : null;
    setLeads((p) => p.map((l) => (l.id === id ? { ...l, callback_at: iso } : l)));
    const { error } = await supabase.from("danisan_basvurulari").update({ callback_at: iso } as any).eq("id", id);
    if (error) toast({ title: "Hata", description: "Arama saati kaydedilemedi.", variant: "destructive" });
    else toast({ title: iso ? "Arama saati kaydedildi" : "Arama saati kaldırıldı" });
  };

  const toLocalInput = (iso: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const now = Date.now();
  // Group: 0 = callback time reached (most overdue first), 1 = upcoming callback (soonest first), 2 = others
  const cbRank = (l: Lead) => {
    if (!l.callback_at) return 2;
    return new Date(l.callback_at).getTime() <= now ? 0 : 1;
  };

  const filtered = leads
    .filter((l) => {
      const matchesStatus = statusFilter === "all" || l.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch = !q || l.full_name.toLowerCase().includes(q) || l.phone.includes(q);
      return matchesStatus && matchesSearch && (!dueOnly || isCallbackDue(l.callback_at, now));
    })
    .sort((a, b) => {
      const ra = cbRank(a), rb = cbRank(b);
      if (ra !== rb) return ra - rb;
      if (ra < 2) return new Date(a.callback_at || 0).getTime() - new Date(b.callback_at || 0).getTime();
      const da = new Date(a.lead_date || a.created_at).getTime();
      const db = new Date(b.lead_date || b.created_at).getTime();
      return (isNaN(db) ? 0 : db) - (isNaN(da) ? 0 : da);
    });

  const PAGE_SIZE = 30;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => { setVisibleCount(PAGE_SIZE); }, [search, statusFilter, dueOnly]);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) setVisibleCount((c) => c + PAGE_SIZE);
    }, { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, [visibleCount, filtered.length]);

  const counts = STATUS_OPTIONS.reduce((acc, s) => {
    acc[s.value] = leads.filter((l) => l.status === s.value).length;
    return acc;
  }, {} as Record<string, number>);

  const viewTabs = embedded ? null : (
    <div className="ap-view-tabs" role="tablist" aria-label="Danışan sayfaları">
      {[["leads","Danışan Başvuruları",Inbox],["yonlendirme","Danışan Yönlendirme",Users],["takvim","Danışan Takvimi",CalendarDays]].map(([v,label,Icon]: any)=>(
        <button key={v} type="button" role="tab" aria-selected={view===v} className={`ap-view-tab ${view===v?"is-active":""}`} onClick={()=>setView(v)}><Icon size={16}/>{label}</button>
      ))}
    </div>
  );

  if (view === "yonlendirme" || view === "takvim") return (
    <div className="ap-page flex flex-col">
      <HorizontalNavigation />
      <main className="ap-inner w-full flex-1">
        <AdminBackButton />
        {viewTabs}
        {view === "yonlendirme" ? <ClientReferrals key="yonlendirme" embedded /> : <ClientCalendar key="takvim" embedded />}
      </main>
      <Footer />
    </div>
  );

  if (statisticsOpen && ivrRole?.role === "admin") return (
    <div className="ap-page flex flex-col">
      {!embedded && <HorizontalNavigation />}
      <main className="flex-1 container mx-auto max-w-7xl px-4 py-6"><IvrStatisticsPanel onBack={() => setStatisticsOpen(false)} /></main>
      {!embedded && <Footer />}
    </div>
  );

  return (
    <div className="ap-page flex flex-col">
      {!embedded && <HorizontalNavigation />}
      <main className="ap-inner w-full flex-1">
        {!embedded && <AdminBackButton />}
        {viewTabs}

        <div className="ap-heading"><div><div className="ap-crumb">Danışanlar &amp; Randevu / Danışan Yönlendirme Sistemi</div><h1>Danışan yönlendirme sistemi</h1><p>Meta reklamlarından gelen danışan başvuruları</p></div>
          <div className="ap-actions"><span className="ap-live"><span className="ap-live-dot"/>Otomatik · 15 dk</span><Button className="ap-primary" onClick={handleSync} disabled={syncing}><RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`}/>{syncing ? 'Güncelleniyor...' : 'Şimdi Güncelle'}</Button></div>
        </div>
        {SHOW_AI_CALL_PANEL && (
          <AiCallPanel
            testLeadId={leads.find((l) => l.status === "new" && l.phone)?.id || null}
            testLeadName={leads.find((l) => l.status === "new" && l.phone)?.full_name || null}
          />
        )}



        <div className="ap-status-grid">
          <Button variant="ghost" className="ap-status-tile" aria-pressed={statusFilter==='all'} onClick={()=>setStatusFilter('all')}><span><i className="ap-dot"/>Tümü</span><strong>{leads.length.toLocaleString('tr-TR')}</strong></Button>
          {STATUS_OPTIONS.map(status=><Button key={status.value} variant="ghost" className={`ap-status-tile ap-lead-${status.value}`} aria-pressed={statusFilter===status.value} onClick={()=>setStatusFilter(status.value)}><span><i className="ap-dot"/>{status.value==='reapplied' ? 'Tekrar Başvuru' : status.label}</span><strong>{(counts[status.value] || 0).toLocaleString('tr-TR')}</strong></Button>)}
        </div>
        <div className="ap-toolbar">
          <div className="ap-search"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/><Input placeholder="Ad veya telefon ara..." value={search} onChange={e=>setSearch(e.target.value)} className="pl-9"/></div>
          <Button variant="outline" className="ap-chip" aria-pressed={dueOnly} onClick={()=>setDueOnly(v=>!v)}><Clock size={15}/>Arama zamanı gelenler <Badge variant="destructive">{leads.filter(l=>isCallbackDue(l.callback_at, now)).length}</Badge></Button>
            <Button onClick={runRoutingPlan} disabled={planLoading} variant="secondary" size="sm" className="shrink-0">
              <PhoneForwarded className={`h-4 w-4 mr-2 ${planLoading ? "animate-pulse" : ""}`} />
              {planLoading ? "Hesaplanıyor..." : "Test Yönlendirme Planı"}
            </Button>
            {(statusFilter === "wrong" || statusFilter === "no_answer" || statusFilter === "transferred") && (
              <Button
                onClick={sendReapplyBulkSms}
                disabled={bulkSmsLoading}
                size="sm"
                className="ap-primary shrink-0"
              >
                <Send className={`h-4 w-4 mr-2 ${bulkSmsLoading ? "animate-pulse" : ""}`} />
                {bulkSmsLoading ? "Gönderiliyor..." : "Tekrar Başvuru SMS Gönder"}
              </Button>
            )}
            {(statusFilter === "no_answer" || statusFilter === "wrong") && ivrRole?.role === "admin" && <BulkIvrDialog key={statusFilter} status={statusFilter} />}
            {ivrRole?.role === "admin" && <Button variant="outline" size="sm" onClick={() => setStatisticsOpen(true)}><Activity className="mr-2 h-4 w-4" />Otomatik Arama İstatistiği</Button>}
          <Button variant="outline" size="icon" className="ap-outline" aria-label="Izgara görünümü" title="Izgara görünümü" aria-pressed={!listView} onClick={()=>setListView(false)}><LayoutGrid size={16}/></Button><Button variant="outline" size="icon" className="ap-outline" aria-label="Liste görünümü" title="Liste görünümü" aria-pressed={listView} onClick={()=>setListView(true)}><List size={16}/></Button>
        </div>
        {loading ? (
          <div className={`ap-grid ${listView ? "is-list" : ""}`}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              {search ? "Aramanızla eşleşen danışan yok." : "Henüz danışan başvurusu yok. Otomatik çekim her 15 dakikada bir çalışır."}
            </CardContent>
          </Card>
        ) : (
          <>
          <div className={`ap-grid ${listView ? "is-list" : ""}`}>
            {filtered.slice(0, visibleCount).map((lead) => {
              const statusMeta = STATUS_MAP[lead.status] || STATUS_OPTIONS[0];
              const isFaceToFace = lead.consultation_type === "face_to_face";
              const draft = noteDrafts[lead.id] ?? lead.notes ?? "";
              const dirty = draft !== (lead.notes ?? "");
              return (
                <Card key={lead.id} className={`ap-lead-card ap-lead-${lead.status}`}>

                  <CardContent className="p-5 pl-6 flex flex-col gap-4 h-full">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex items-center gap-3">
                        <div className="ap-lead-avatar">
                          {lead.full_name?.trim()?.charAt(0)?.toLocaleUpperCase("tr-TR") || "?"}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-lg truncate leading-tight">{lead.full_name}</div>
                          {lead.therapy_type && (
                            <div className="ap-lavender mt-1 inline-block text-xs font-semibold rounded px-2 py-0.5">
                              {prettyTherapy(lead.therapy_type)}
                            </div>
                          )}
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={`shrink-0 text-xs px-2 py-1 border-0 ${isFaceToFace ? "ap-peach" : "bg-primary/10 text-primary"}`}
                      >
                        {isFaceToFace ? <MapPin className="h-3.5 w-3.5 mr-1" /> : <Video className="h-3.5 w-3.5 mr-1" />}
                        {isFaceToFace ? "Yüz Yüze" : "Online"}
                      </Badge>
                    </div>

                    <div className="ap-lead-contact">
                      <a
                        href={`tel:${lead.phone}`}
                        className="inline-flex items-center gap-2 text-base font-semibold text-primary hover:underline"
                      >
                        <Phone className="h-4 w-4" />
                        {lead.phone}
                      </a>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted/60 rounded-full px-2.5 py-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatAppliedAt(lead)}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="ap-copy"
                        onClick={() => copyContact(lead)}
                      >
                        {copiedId === lead.id ? (
                          <><Check className="h-3.5 w-3.5 mr-1 text-emerald-600" /> Kopyalandı</>
                        ) : (
                          <><Copy className="h-3.5 w-3.5 mr-1" /> Ad & Telefon Kopyala</>
                        )}
                      </Button>
                    </div>




                    <div className={`ap-callback ${lead.callback_at && new Date(lead.callback_at).getTime() <= now ? "is-due" : ""}`}>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <PhoneForwarded className="h-3.5 w-3.5" />
                          Aranmak istediği tarih / saat
                        </span>
                        {lead.callback_at && (
                          <Button type="button" variant="ghost" className="h-6 px-1 text-xs text-destructive" onClick={() => saveCallback(lead.id, "")}>× Temizle</Button>
                        )}
                      </div>
                      <Input
                        type="datetime-local"
                        className="h-8 text-sm"
                        defaultValue={toLocalInput(lead.callback_at)}
                        key={lead.callback_at || "empty"}
                        onBlur={(e) => {
                          const v = e.target.value;
                          if (v !== toLocalInput(lead.callback_at)) saveCallback(lead.id, v);
                        }}
                      />
                      {lead.callback_at && (
                        <div className={`mt-1 text-xs font-semibold ${new Date(lead.callback_at).getTime() <= now ? "text-destructive" : "text-primary"}`}>
                          {new Date(lead.callback_at).toLocaleString("tr-TR", { day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" })} saatinde aranmak istiyor
                          {new Date(lead.callback_at).getTime() <= now && " — ARAMA ZAMANI GELDİ"}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <StickyNote className="h-3.5 w-3.5" />
                          Not
                        </span>
                        {dirty && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 px-2 text-xs text-primary"
                            disabled={savingNote[lead.id]}
                            onClick={() => saveNote(lead.id)}
                          >
                            <Check className="h-3.5 w-3.5 mr-1" />
                            Kaydet
                          </Button>
                        )}
                      </div>
                      <Textarea
                        value={draft}
                        placeholder="Bu danışan için not ekleyin..."
                        rows={2}
                        className={`ap-lead-note resize-none ${draft.trim() ? "has-note" : ""}`}
                        onChange={(e) => setNoteDrafts((p) => ({ ...p, [lead.id]: e.target.value }))}
                        onBlur={() => saveNote(lead.id)}
                      />
                    </div>

                    <div className="mt-auto">

                      {lead.status === "ivr_pressed_1" && (
                        <div className="mb-2 text-xs text-muted-foreground">Bakacak uzman: {expertsForTherapy(lead.therapy_type)}</div>
                      )}
                      <Select value={lead.status} onValueChange={(v) => updateStatus(lead.id, v)}>
                        <SelectTrigger className="ap-lead-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTIONS.map((s) => (
                            <SelectItem key={s.value} value={s.value} className="text-sm">
                              <span className="inline-flex items-center gap-2">
                                <span className={`h-2 w-2 rounded-full ${s.dot}`} />
                                {s.label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          {visibleCount < filtered.length && (
            <div ref={sentinelRef} className="py-6 text-center text-sm text-muted-foreground">
              {visibleCount} / {filtered.length} başvuru gösteriliyor — devamı için aşağı kaydırın
            </div>
          )}
          </>
        )}

        <Dialog open={planOpen} onOpenChange={setPlanOpen}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Test Yönlendirme Planı</DialogTitle>
              <DialogDescription>
                Yeni gelen danışanların hangi uzmana yönlendirileceği. Bu bir testtir — hiçbir arama yapılmadı.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              {plan.length === 0 && (
                <p className="text-sm text-muted-foreground">Yeni gelen danışan bulunamadı.</p>
              )}
              {plan.map((p) => (
                <div key={p.lead_id} className="rounded-lg border p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{p.full_name}</span>
                    <Badge variant="outline" className="gap-1">
                      {p.consultation_type === "online" ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                      {p.consultation_type === "online" ? "Online" : "Yüz Yüze"}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {p.therapy_label} → {p.category}
                  </div>
                  {p.needs_city_prompt ? (
                    <div className="mt-2 rounded bg-muted/50 p-2">
                      <div className="text-xs font-medium">📍 Şehir sorulacak, ardından o şehirdeki yüz yüze uzmana aktarılacak.</div>
                      <div className="mt-1 space-y-1">
                        {Object.entries(p.candidates_by_city || {}).slice(0, 6).map(([city, list]: any) => (
                          <div key={city} className="text-xs">
                            <span className="font-medium">{city}:</span>{" "}
                            {list[0] ? `${list[0].specialist_name} (dahili ${list[0].internal_number}, ${list[0].transfer_dial})` : "—"}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : p.target ? (
                    <div className="mt-2 rounded bg-muted/50 p-2 space-y-1">
                      <div className="text-xs">
                        <span className="font-medium">Uzman:</span> {p.target.specialist_name}
                        {p.target.urgent && <Badge variant="destructive" className="ml-2 text-[10px]">Acil</Badge>}
                      </div>
                      <div className="text-xs">
                        <span className="font-medium">Aktarım:</span> {p.target.transfer_dial}
                        <span className="text-muted-foreground"> · {p.target.total_referrals} yönlendirme · {p.target.days_since_last_referral ?? "hiç"} gün önce</span>
                      </div>
                      <div className="text-xs text-muted-foreground italic">"{p.tts_text}"</div>
                    </div>
                  ) : (
                    <div className="mt-2 text-xs text-destructive">{p.note || "Uygun uzman bulunamadı"}</div>
                  )}
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </main>
      {!embedded && <Footer />}
    </div>
  );
};

export default MetaLeads;
