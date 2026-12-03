import { useLiveRefresh } from "@/hooks/useLiveRefresh";
import { useState, useEffect, useCallback, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import "./panel-pages.css";
import "../panel-refresh.css";
import AdminBackButton from "@/components/AdminBackButton";
import { supabase } from "@/integrations/supabase/client";
import { PANEL_PAGE_SIZE, nextVisibleCount, hasMoreToLoad } from "@/lib/visiblePaging";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Phone, Search, BriefcaseBusiness, Check, Copy, Send, MessageCircle, StickyNote, Megaphone } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UzmanLead {
  id: string;
  full_name: string;
  phone: string;
  branch: string | null;
  source: string | null;
  lead_date: string | null;
  status: string;
  call_attempts: number;
  notes: string | null;
  created_at: string;
}

const prettyBranch = (raw: string | null): string => {
  if (!raw) return "";
  return raw
    .replace(/_/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toLocaleUpperCase("tr-TR") + w.slice(1))
    .join(" ");
};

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

// Status categories mirror the Excel colour coding the team uses on the DANIŞMAN sheet.
const STATUS_OPTIONS = [
  {
    value: "new",
    label: "Görüşülmemiş",
    hint: "Henüz aranmadı (beyaz)",
    badge: "bg-slate-100 text-slate-700 border-slate-300",
    card: "border-slate-200",
    dot: "bg-slate-400",
  },
  {
    value: "contacted",
    label: "Bilgi Verilmiş Olanlar",
    hint: "Görüşülüp bilgi verilenler (sarı)",
    badge: "bg-yellow-200 text-yellow-900 border-yellow-400",
    card: "border-yellow-300 bg-yellow-50/60",
    dot: "bg-yellow-500",
  },
  {
    value: "registered",
    label: "Kayıt Olanlar",
    hint: "Kaydı tamamlayan uzmanlar (yeşil)",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-300",
    card: "border-emerald-200 bg-emerald-50/40",
    dot: "bg-emerald-600",
  },
  {
    value: "follow_up",
    label: "Sonra Görüşülecekler",
    hint: "Sonraya ertelenen görüşmeler (mor)",
    badge: "bg-purple-100 text-purple-800 border-purple-300",
    card: "border-purple-200 bg-purple-50/40",
    dot: "bg-purple-600",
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
    value: "not_interested",
    label: "İstemeyenler",
    hint: "İlgilenmeyenler (koyu gri)",
    badge: "bg-zinc-200 text-zinc-700 border-zinc-400",
    card: "border-zinc-300 bg-zinc-100/50",
    dot: "bg-zinc-500",
  },
  {
    value: "wrong",
    label: "Yanlış Numara",
    hint: "Yanlış / geçersiz numara (siyah)",
    badge: "bg-zinc-800 text-zinc-100 border-zinc-700",
    card: "border-zinc-400 bg-zinc-200/60",
    dot: "bg-zinc-900",
  },
];

const STATUS_MAP = Object.fromEntries(STATUS_OPTIONS.map((s) => [s.value, s]));

const UzmanApplications = () => {
  const { toast } = useToast();
  const [leads, setLeads] = useState<UzmanLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [lastLoaded, setLastLoaded] = useState<Date | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingNote, setSavingNote] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sendingBulk, setSendingBulk] = useState(false);

  const SMS_ELIGIBLE = new Set(["contacted", "follow_up", "no_answer", "not_interested"]);
  const SMS_PREVIEW = `Sayın {Ad}, Size doktorumol.com.tr'den ulaşıyoruz.

Kampanyalı paket üzerinden son alımlarımız sağlanmaktadır; akabinde danışan yönlendirmelerimiz ve diğer çalışmalarımız başlayacaktır.

Aşağıdaki linkten profilinizi oluşturabilirsiniz:
https://doktorumol.com.tr/kayit-ol

Sağlıklı günler dileriz.`;

  const handleBulkSms = async () => {
    if (!SMS_ELIGIBLE.has(statusFilter)) return;
    const statusLabel = STATUS_MAP[statusFilter]?.label || statusFilter;
    const count = counts[statusFilter] || 0;
    const ok = window.confirm(
      `"${statusLabel}" listesindeki ${count} uzmana aşağıdaki SMS gönderilecek. Devam edilsin mi?\n\n${SMS_PREVIEW}`
    );
    if (!ok) return;
    setSendingBulk(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-uzman-reapply-bulk-sms", {
        body: { status: statusFilter },
      });
      if (error) throw error;
      if (data?.success === false) throw new Error(data.error);
      toast({
        title: "SMS gönderildi",
        description: `${data.sentCount ?? 0} uzmana SMS iletildi (${data.recipientCount ?? 0} alıcı, ${data.skippedCount ?? 0} atlandı).`,
      });
    } catch (e: any) {
      toast({ title: "SMS gönderilemedi", description: e.message || "Bilinmeyen hata", variant: "destructive" });
    } finally {
      setSendingBulk(false);
    }
  };

  const fetchLeads = useCallback(async (opts?: { silent?: boolean }) => {
    const silent = opts?.silent === true;
    if (!silent) setLoading(true);
    const pageSize = 1000;
    let from = 0;
    const all: UzmanLead[] = [];
    let fetchError: any = null;
    while (true) {
      const { data, error } = await supabase
        .from("uzman_basvurulari")
        .select("id, full_name, phone, branch, source, lead_date, status, call_attempts, notes, created_at")
        .order("created_at", { ascending: false })
        .range(from, from + pageSize - 1);
      if (error) {
        fetchError = error;
        break;
      }
      const batch = (data || []) as UzmanLead[];
      all.push(...batch);
      if (batch.length < pageSize) break;
      from += pageSize;
    }
    if (fetchError) {
      if (!silent) toast({ title: "Hata", description: "Başvurular yüklenemedi.", variant: "destructive" });
    } else {
      setLeads(all);
      setLastLoaded(new Date());
    }
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useLiveRefresh(["uzman_basvurulari"], () => fetchLeads({ silent: true }));

  const copyContact = async (lead: UzmanLead) => {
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
    const { error } = await supabase.from("uzman_basvurulari").update({ notes: draft }).eq("id", id);
    setSavingNote((p) => ({ ...p, [id]: false }));
    if (error) {
      toast({ title: "Hata", description: "Not kaydedilemedi.", variant: "destructive" });
    } else {
      setLeads((p) => p.map((l) => (l.id === id ? { ...l, notes: draft } : l)));
      toast({ title: "Not kaydedildi" });
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("sync-uzman-leads", { body: {} });
      if (error) throw error;
      if (data?.success === false) throw new Error(data.error);
      toast({
        title: "Güncellendi",
        description: `${data.inserted} yeni başvuru eklendi (toplam ${data.total} okundu).`,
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
    const { error } = await supabase.from("uzman_basvurulari").update({ status }).eq("id", id);
    if (error) {
      setLeads(prev);
      toast({ title: "Hata", description: "Durum güncellenemedi.", variant: "destructive" });
    }
  };

  const filtered = leads
    .filter((l) => {
      const matchesStatus = statusFilter === "all" || l.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch = !q || l.full_name.toLowerCase().includes(q) || l.phone.includes(q);
      return matchesStatus && matchesSearch && (branchFilter === "all" || l.branch === branchFilter);
    })
    .sort((a, b) => {
      const da = new Date(a.lead_date || a.created_at).getTime();
      const db = new Date(b.lead_date || b.created_at).getTime();
      return ((isNaN(db) ? 0 : db) - (isNaN(da) ? 0 : da)) * (sortOrder === "newest" ? 1 : -1);
    });

  // Sonsuz kaydırma: açılışta ilk 50, aşağı kaydırdıkça 50şer daha.
  // Her kategori (Tümü dahil) kendi listesi için aynı kuralı kullanır.
  const [visibleCount, setVisibleCount] = useState(PANEL_PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setVisibleCount(PANEL_PAGE_SIZE);
    window.scrollTo({ top: 0 });
  }, [search, statusFilter, branchFilter, sortOrder]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setVisibleCount((c) => nextVisibleCount(c, filtered.length));
      },
      { rootMargin: "400px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visibleCount, filtered.length]);

  const visible = filtered.slice(0, visibleCount);

  const counts = STATUS_OPTIONS.reduce((acc, s) => {
    acc[s.value] = leads.filter((l) => l.status === s.value).length;
    return acc;
  }, {} as Record<string, number>);

  const branches = [...new Set(leads.map(l => l.branch).filter((branch): branch is string => Boolean(branch)))].sort();
  const displayName = (name: string) => name.toLocaleLowerCase("tr-TR").replace(/(^|\s)\S/g, letter => letter.toLocaleUpperCase("tr-TR"));
  const phoneNumber = (phone: string) => { const digits = phone.replace(/\D/g, ""); return digits.startsWith("90") ? digits : digits.startsWith("0") ? `90${digits.slice(1)}` : `90${digits}`; };
  const formattedPhone = (phone: string) => phoneNumber(phone).replace(/^(90)(\d{3})(\d{3})(\d{2})(\d{2})$/, "+$1 $2 $3 $4 $5");
  const labels: Record<string, string> = { new: "Görüşülmemiş", contacted: "Bilgi verilmiş", registered: "Kayıt olan", follow_up: "Sonra görüşülecek", no_answer: "Açmayan", not_interested: "İstemeyen", wrong: "Yanlış numara" };
  const badgeTones: Record<string, string> = { new: "pr-peach", contacted: "pr-soft", registered: "pr-mint", follow_up: "pr-lavender", no_answer: "pr-rose", not_interested: "pr-soft", wrong: "pr-soft" };

  return (
    <div className="pr-page">
      <HorizontalNavigation />
      <main className="pr-inner">
        <div className="pr-crumb"><AdminBackButton /> Uzmanlar / Uzman Başvuru Sistemi</div>
        <header className="pr-heading">
          <div><h1>Uzman başvuru sistemi</h1><p>Meta reklamlarından gelen uzman başvuruları</p></div>
          <div className="pr-actions">
            {lastLoaded && <span className="hidden md:inline text-xs text-muted-foreground">Son güncelleme {lastLoaded.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" })}</span>}
            {SMS_ELIGIBLE.has(statusFilter) && <Button onClick={handleBulkSms} disabled={sendingBulk || (counts[statusFilter] || 0) === 0} variant="outline" size="sm"><Send size={16}/>{sendingBulk ? "Gönderiliyor..." : `Kayıt Daveti SMS Gönder (${counts[statusFilter] || 0})`}</Button>}
            <Button onClick={handleSync} disabled={syncing} className="pr-primary"><RefreshCw size={16} className={syncing ? "animate-spin" : ""}/>{syncing ? "Güncelleniyor..." : "Şimdi güncelle"}</Button>
          </div>
        </header>
        <div className="pr-status-grid">
          <Button variant="outline" onClick={() => setStatusFilter("all")} aria-pressed={statusFilter === "all"} className="pr-status-tile"><span><i className="pr-status-dot"/>Tümü</span><strong>{leads.length.toLocaleString("tr-TR")}</strong></Button>
          {STATUS_OPTIONS.map(option => <Button key={option.value} variant="outline" aria-pressed={statusFilter === option.value} className={`pr-status-tile pr-status-${option.value}`} onClick={() => setStatusFilter(option.value)}><span><i className="pr-status-dot"/>{labels[option.value]}</span><strong>{(counts[option.value] || 0).toLocaleString("tr-TR")}</strong></Button>)}
        </div>
        <div className="pr-conversion"><span className="pr-icon pr-lavender"><Megaphone size={18}/></span><strong>Dönüşüm</strong><div className="pr-conversion-bar" aria-hidden="true">{STATUS_OPTIONS.map(option => <span key={option.value} className={`pr-status-${option.value}`} style={{width: `${leads.length ? (counts[option.value] || 0) / leads.length * 100 : 0}%`}}/>)}</div><span><strong className="pr-value-mint">%{(leads.length ? (counts.registered || 0) / leads.length * 100 : 0).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}</strong> başvuru kayda dönüştü</span></div>
        <div className="pr-toolbar">
          <div className="pr-search"><Search/><Input placeholder="Ad veya telefon ara..." value={search} onChange={e => setSearch(e.target.value)}/></div>
          <Select value={branchFilter} onValueChange={setBranchFilter}><SelectTrigger className="w-44"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">Tüm branşlar</SelectItem>{branches.map(branch => <SelectItem key={branch} value={branch}>{prettyBranch(branch)}</SelectItem>)}</SelectContent></Select>
          <Select value={sortOrder} onValueChange={setSortOrder}><SelectTrigger className="w-36"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="newest">En yeni</SelectItem><SelectItem value="oldest">En eski</SelectItem></SelectContent></Select>
        </div>
        {loading ? <div className="pr-leads">{[0,1,2,3,4,5].map(i => <div key={i} className="h-80 rounded-[22px] bg-muted animate-pulse"/>)}</div> : filtered.length === 0 ? <div className="pr-card pr-empty"><BriefcaseBusiness/><strong>Başvuru bulunamadı</strong></div> : <>
          <div className="pr-leads">{visible.map(lead => <article key={lead.id} className="pr-card pr-lead">
            <div className="pr-lead-head"><span className="pr-avatar">{lead.full_name.split(/\s+/).slice(0,2).map(w => w[0]).join("").toLocaleUpperCase("tr-TR")}</span><div><h3 title={lead.full_name}>{displayName(lead.full_name)}</h3><p>{formatAppliedAt(lead)}</p></div><span className={`pr-badge ${badgeTones[lead.status] || "pr-soft"}`}>{labels[lead.status] || lead.status}</span></div>
            {lead.branch && <p className="pr-lead-branch"><BriefcaseBusiness size={14}/>{prettyBranch(lead.branch)}</p>}
            <div className="pr-lead-phone"><Phone size={14}/><a href={`tel:+${phoneNumber(lead.phone)}`}>{formattedPhone(lead.phone)}</a><Button variant="ghost" size="icon" aria-label="İletişim bilgisini kopyala" title="İletişim bilgisini kopyala" onClick={() => copyContact(lead)}>{copiedId === lead.id ? <Check size={13}/> : <Copy size={13}/>}</Button></div>
            <div className="pr-lead-contact"><a className="pr-soft" href={`tel:+${phoneNumber(lead.phone)}`}><Phone size={14}/>Ara</a><a className="pr-mint" href={`https://wa.me/${phoneNumber(lead.phone)}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={14}/>WhatsApp</a></div>
            <Select value={lead.status} onValueChange={value => updateStatus(lead.id, value)}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{STATUS_OPTIONS.map(option => <SelectItem key={option.value} value={option.value}><span className={`pr-status-${option.value} flex items-center gap-2`}><i className="pr-status-dot"/>{labels[option.value]}</span></SelectItem>)}</SelectContent></Select>
            <div className="pr-lead-note"><label htmlFor={`note-${lead.id}`}><StickyNote size={13}/>Son not</label><Textarea id={`note-${lead.id}`} placeholder="Not ekle..." rows={2} value={noteDrafts[lead.id] ?? lead.notes ?? ""} onChange={e => setNoteDrafts(prev => ({...prev, [lead.id]:e.target.value}))}/></div>
            <Button className="pr-primary pr-lead-save" disabled={savingNote[lead.id] || (noteDrafts[lead.id] ?? lead.notes ?? "") === (lead.notes ?? "")} onClick={() => saveNote(lead.id)}>{savingNote[lead.id] ? "Kaydediliyor..." : "Notu kaydet"}</Button>
          </article>)}</div>
          <div ref={sentinelRef} className="mt-6 text-center text-xs text-muted-foreground">{hasMoreToLoad(visible.length, filtered.length) ? `${visible.length} / ${filtered.length} başvuru` : "Tümü gösterildi"}</div>
        </>}
      </main>
    </div>
  );
};

export default UzmanApplications;
