import { orderPackageDisplayName } from "@/lib/newSaleCatalog";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PanelKpi from "@/components/admin/PanelKpi";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import AdminBackButton from "@/components/AdminBackButton";
import "./panel-pages.css";
import "./garanti-payments.css";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, Clock, RefreshCw, Search, TrendingUp, Users, Wallet } from "lucide-react";

const PROVIDERS = { garanti: "Garanti BBVA", bank_transfer: "Yalnız Havale" } as const;
const PACKAGES = { expert_os: "Expert OS (5.000 TL)", expert_os_plus: "Expert OS Plus (7.500 TL)" } as const;
const STATUS: Record<string, string> = { refunded: "İade edildi", initializing: "Ödeme bekleniyor", paid: "Ödendi", completed: "12 ödeme tamamlandı", failed: "Başarısız", cancelled: "İptal" };
const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("tr-TR") : "—");

const GarantiPayments = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<any>(null);
  const [subs, setSubs] = useState<any[]>([]);
  const [txns, setTxns] = useState<any[]>([]);
  const [bankNote, setBankNote] = useState("");
  const [ctrlUser, setCtrlUser] = useState<"PROVAUT" | "PROVOOS">("PROVAUT");
  const [controls, setControls] = useState<any[]>([]);
  const [experts, setExperts] = useState<Map<string, any>>(new Map());
  const db = supabase as any;
  const load = async () => {
    const [s, a, t, c] = await Promise.all([
      db.from("garanti_settings").select("*").maybeSingle(),
      db.from("garanti_subscriptions").select("*").order("created_at", { ascending: false }).limit(200),
      db.from("garanti_transactions").select("*").order("created_at", { ascending: false }).limit(200),
      db.from("garanti_control_payments").select("*").order("created_at", { ascending: false }).limit(50),
    ]);
    setSettings(s.data); setSubs(a.data ?? []); setTxns(t.data ?? []); setControls(c.data ?? []);
    const emails = [...new Set((a.data ?? []).filter((x: any) => !x.is_test && x.customer_email).map((x: any) => String(x.customer_email).toLowerCase()))];
    if (emails.length) {
      const { data: sp } = await db.from("specialists").select("email,name,specialty,city,phone,profile_picture").in("email", emails);
      setExperts(new Map((sp ?? []).map((e: any) => [String(e.email).toLowerCase(), e])));
    } else setExperts(new Map());
  };
  useEffect(() => { void load(); }, []);

  const save = async (patch: Record<string, unknown>) => {
    if (patch.enabled === true && !confirm("Garanti BBVA gerçek müşterilere açılsın mı? Kontrollü test ödemesi tamamlanmadıysa açmayın.")) return;
    const { data, error } = await supabase.functions.invoke("garanti-payment", { body: { action: "settings", ...patch } });
    toast({ title: error || data?.error ? "Kaydedilemedi" : "Kaydedildi", variant: error || data?.error ? "destructive" : "default" });
    void load();
  };
  const call = async (body: Record<string, unknown>, okTitle: string) => {
    const { data, error } = await supabase.functions.invoke("garanti-payment", { body });
    const failed = error || data?.error;
    toast({ title: failed ? "İşlem yapılamadı" : okTitle, description: failed ? String(data?.error ?? "Bağlantı hatası") : data?.summary ? `Kod: ${data.summary.returnCode ?? "—"} · Durum: ${data.summary.status ?? "—"}${data.sales !== undefined ? ` · Bankada onaylı tahsilat: ${data.sales}` : ""}` : undefined, variant: failed ? "destructive" : "default" });
    void load();
    return data;
  };
  const startControl = async (recurring = false) => {
    const amount = 1;
    if (bankNote.trim().length < 5) { toast({ title: "Bankanın canlı kontrol işlemine izin verdiğini not olarak yazın", variant: "destructive" }); return; }
    const msgText = recurring
      ? "GERÇEK tekrarlı test: şimdi 1 TL çekilecek ve banka 1 ay sonra 1 TL daha otomatik çekecek (toplam 2 ay). Sipariş/üyelik oluşmaz. Onaylıyor musunuz?"
      : `GERÇEK ${amount} TL tek seferlik kontrol tahsilatı yapılacak (${ctrlUser}). Abonelik veya 12 aylık talimat oluşmaz. Onaylıyor musunuz?`;
    if (!confirm(msgText)) return;
    const body = recurring ? { action: "start_recurring_control", confirm: true, bankApprovalNote: bankNote.trim() }
      : { action: "start_control", amount, provUser: ctrlUser, confirm: true, bankApprovalNote: bankNote.trim() };
    const { data, error } = await supabase.functions.invoke("garanti-payment", { body });
    if (error || !data?.action) {
      let msg: string | undefined = data?.error;
      try { const ctx = (error as { context?: Response } | null)?.context; if (!msg && ctx) msg = (await ctx.json())?.error; } catch { /* ignore */ }
      toast({ title: "Başlatılamadı", description: msg ?? "Bağlantı hatası", variant: "destructive" }); return;
    }
    const f = document.createElement("form");
    f.method = "POST"; f.action = data.action;
    Object.entries(data.fields as Record<string, string>).forEach(([k, v]) => { const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = v; f.appendChild(i); });
    document.body.appendChild(f); f.submit();
  };
  const refund = (kind: "subscription" | "control", id: string, max: number) => {
    const v = prompt(`İade tutarı (TL, en çok ${max}):`, String(max));
    const amount = Number(v?.replace(",", "."));
    if (!v || !(amount > 0)) return;
    if (!confirm(`GERÇEK ${amount} TL iade bankaya gönderilecek. Onaylıyor musunuz?`)) return;
    void call({ action: "refund", kind, id, amount, confirm: true }, "İade bankada onaylandı");
  };
  const cancelRecurring = (id: string, stage: "requested" | "confirmed") => {
    const note = prompt(stage === "requested" ? "Banka panelinde talimat iptali başlatıldı. Not (kim/ne zaman):" : "Bankada iptalin tamamlandığını gördünüz mü? Doğrulama notu:");
    if (!note || note.trim().length < 3) return;
    void call({ action: "recurring_cancel", id, stage, note: note.trim() }, stage === "requested" ? "İptal bankada bekliyor olarak işaretlendi" : "Talimat iptali doğrulandı");
  };
  const RSTATUS: Record<string, string> = { none: "Yok", requested: "Bankaya iletildi", cancel_pending_bank: "İptal bankada bekliyor", cancelled_confirmed: "İptal doğrulandı" };

  const liveSubs = subs.filter((s) => !s.archived_at);
  const archivedSubs = subs.filter((s) => s.archived_at);
  const paidSubs = liveSubs.filter((s) => s.status === "paid");
  const pendingSubs = liveSubs.filter((s) => s.status !== "paid");
  const archive = (id: string, archived: boolean) => {
    if (archived && !confirm("Bu abonelik arşive taşınsın mı? Banka talimatı değişmez, kayıt silinmez.")) return;
    void call({ action: "archive", kind: "subscription", id, archived }, archived ? "Arşive taşındı" : "Arşivden çıkarıldı");
  };
  const real = liveSubs.filter((s) => !s.is_test);
  const active = real.filter((s) => s.status === "paid");
  const waiting = real.filter((s) => s.status === "initializing");
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const subById = new Map(subs.map((s) => [s.id, s]));
  const monthOk = txns.filter((t) => t.success && new Date(t.created_at) >= monthStart && !subById.get(t.subscription_id)?.is_test);
  const monthTotal = monthOk.reduce((a, t) => a + Number(t.amount || 0), 0);
  const mrr = active.reduce((a, s) => a + Number(s.monthly_amount || 0), 0);
  const failedCount = txns.filter((t) => !t.success).length;
  const tl = (n: number) => `${n.toLocaleString("tr-TR")} ₺`;
  const tone = (st: string) => st === "paid" ? "gp-mint" : st === "initializing" ? "gp-peach" : st === "failed" ? "gp-rose" : st === "completed" ? "gp-blue" : "gp-neutral";

  const renderSubs = (list: any[], empty: string) => (
            <div className="gp-grid">
              {list.map((s) => {
                const ex = s.customer_email ? experts.get(String(s.customer_email).toLowerCase()) : undefined;
                const pct = s.total_payments ? Math.round((s.paid_count / s.total_payments) * 100) : 0;
                return (
                  <section key={s.id} className="gp-card">
                    <div className="gp-card-head">
                      {ex?.profile_picture ? <img src={ex.profile_picture} alt={ex.name ?? s.customer_name} className="gp-avatar" style={{ objectFit: "cover" }} loading="lazy" /> : <span className="gp-avatar">{String(s.customer_name ?? "?").split(" ").map((w: string) => w[0]).slice(0, 2).join("")}</span>}
                      <div className="min-w-0 flex-1"><h3 className="truncate">{ex?.name ?? s.customer_name}</h3>{ex?.specialty && <p className="truncate" style={{ fontWeight: 600 }}>{ex.specialty}{ex.city ? ` · ${ex.city}` : ""}</p>}<p className="truncate">{s.customer_email ?? "—"}</p><p className="truncate">{s.customer_phone ?? ex?.phone ?? ""}</p></div>
                      <span className={`gp-pill ${tone(s.status)}`}>{STATUS[s.status] ?? s.status}</span>
                    </div>
                    <div className="gp-amount"><strong>{tl(Number(s.monthly_amount))}</strong><span>/ ay · {orderPackageDisplayName(s.package_name, s.monthly_amount)}</span>{s.is_test && <span className="gp-pill gp-blue">Test</span>}</div>
                    <div className="gp-progress"><div style={{ width: `${pct}%` }} /></div>
                    <div className="gp-meta">
                      <div><small>Ödenen</small><b>{s.paid_count}/{s.total_payments}</b></div>
                      <div><small>Kalan</small><b>{s.total_payments - s.paid_count} ay</b></div>
                      <div><small>Sonraki çekim</small><b>{fmt(s.next_charge_at)}</b></div>
                      <div><small>Talimat</small><b>{RSTATUS[s.recurring_status] ?? s.recurring_status}</b></div>
                    </div>
                    {s.refunded_amount > 0 && <p className="gp-note">İade edilen: {tl(Number(s.refunded_amount))}</p>}
                    {s.last_error && <p className="gp-error">{s.last_error_code} {s.last_error}</p>}
                    <p className="gp-ref">Ref: {s.bank_order_id}{s.last_reconciled_at ? ` · Mutabakat: ${new Date(s.last_reconciled_at).toLocaleString("tr-TR")}` : ""}</p>
                    <div className="gp-actions">
                      <Button size="sm" variant="outline" className="ap-outline" onClick={() => call({ action: "query", kind: "subscription", id: s.id }, "Banka sorgusu")}><Search size={14} />Sorgula</Button>
                      {["paid", "completed"].includes(s.status) && <Button size="sm" variant="outline" className="ap-outline" onClick={() => refund("subscription", s.id, Number(s.monthly_amount) - Number(s.refunded_amount))}>İade</Button>}
                      {s.recurring_status === "requested" && <Button size="sm" variant="outline" className="ap-outline" onClick={() => cancelRecurring(s.id, "requested")}>Talimat iptali başlat</Button>}
                      {s.recurring_status === "cancel_pending_bank" && <Button size="sm" variant="outline" className="ap-outline" onClick={() => cancelRecurring(s.id, "confirmed")}>Bankada iptali doğrula</Button>}
                      <Button size="sm" variant="outline" className="ap-outline" onClick={() => archive(s.id, !s.archived_at)}>{s.archived_at ? "Arşivden çıkar" : "Arşive at"}</Button>
                    </div>
                  </section>
                );
              })}
              {!list.length && <p className="gp-empty">{empty}</p>}
            </div>
  );

  return (
    <div className="ap-page gp-page">
      <HorizontalNavigation />
      <main className="ap-inner">
        <AdminBackButton />
        <div className="ap-heading">
          <div><div className="ap-crumb">Ödemeler / Garanti BBVA</div><h1>Garanti BBVA</h1><p>Kartlı abonelikler, otomatik aylık çekimler ve banka mutabakatı</p></div>
          <div className="ap-actions">
            <span className={`gp-pill ${settings?.enabled ? "gp-mint" : "gp-neutral"}`}><span className="gp-dot" />{settings?.enabled ? "Müşterilere açık" : "Kapalı"}</span>
            <Button variant="outline" className="ap-outline" onClick={() => void load()}><RefreshCw size={16} />Yenile</Button>
          </div>
        </div>

        <div className="ap-kpis ap-kpis-five">
          <PanelKpi label="Aktif talimat" value={active.length} detail="Her ay otomatik çekiliyor" icon={Users} tone="mint" />
          <PanelKpi label="Aylık tekrarlayan gelir" value={tl(mrr)} detail="Aktif talimatlar toplamı" icon={TrendingUp} />
          <PanelKpi label="Bu ay tahsil edilen" value={tl(monthTotal)} detail={`${monthOk.length} başarılı çekim`} icon={Wallet} tone="lavender" />
          <PanelKpi label="Ödeme bekleyen" value={waiting.length} detail="Ödeme sayfası açıldı, tamamlanmadı" icon={Clock} tone="peach" />
          <PanelKpi label="Başarısız işlem" value={failedCount} detail="Banka reddi / doğrulama" icon={AlertTriangle} tone="rose" />
        </div>

        <Tabs defaultValue="subs" className="gp-tabs">
          <TabsList>
            <TabsTrigger value="subs">Abonelikler ({paidSubs.length})</TabsTrigger>
            <TabsTrigger value="pending">Ödeme bekleniyor ({pendingSubs.length})</TabsTrigger>
            <TabsTrigger value="txns">Tahsilatlar ({txns.length})</TabsTrigger>
            <TabsTrigger value="archive">Arşiv ({archivedSubs.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="subs">{renderSubs(paidSubs, "Henüz ödenmiş abonelik yok.")}</TabsContent>
          <TabsContent value="pending">{renderSubs(pendingSubs, "Ödeme bekleyen abonelik yok.")}</TabsContent>
          <TabsContent value="archive">{renderSubs(archivedSubs, "Arşivde kayıt yok.")}</TabsContent>

          <TabsContent value="txns">
            <section className="gp-panel">
              <div className="gp-table">
                <div className="gp-tr gp-th"><span>Tarih</span><span>Müşteri</span><span>Tutar</span><span>Durum</span><span>Kod</span><span>Açıklama</span></div>
                {txns.map((t) => (
                  <div key={t.id} className="gp-tr">
                    <span>{new Date(t.created_at).toLocaleString("tr-TR")}</span>
                    <span className="truncate">{subById.get(t.subscription_id)?.customer_name ?? t.bank_order_id}</span>
                    <span><b>{tl(Number(t.amount || 0))}</b></span>
                    <span><span className={`gp-pill ${t.success ? "gp-mint" : "gp-rose"}`}>{t.success ? "Başarılı" : "Başarısız"}</span></span>
                    <span>{t.proc_return_code ?? "—"}</span>
                    <span className={t.error_message ? "gp-error" : ""}>{t.error_message ?? (t.kind === "recurring" ? "Otomatik aylık çekim" : "İlk ödeme")}</span>
                  </div>
                ))}
                {!txns.length && <p className="gp-empty">Kayıt yok.</p>}
              </div>
            </section>
          </TabsContent>

          <TabsContent value="settings">
            <section className="gp-panel space-y-4">
              <div className="flex items-center gap-3">
                <Switch checked={!!settings?.enabled} onCheckedChange={(v) => save({ enabled: v })} />
                <span className="font-medium">Garanti BBVA {settings?.enabled ? "aktif (müşterilere açık)" : "pasif (yalnız yönetici testi)"}</span>
              </div>
              {Object.entries(PACKAGES).map(([key, label]) => (
                <div key={key} className="gp-setting">
                  <span>{label}</span>
                  <div className="flex flex-wrap gap-2">{Object.entries(PROVIDERS).map(([p, pl]) => (
                    <Button key={p} size="sm" variant="outline" className={settings?.package_providers?.[key] === p ? "ap-primary" : "ap-outline"}
                      onClick={() => save({ package_providers: { ...settings?.package_providers, [key]: p } })}>{pl}</Button>
                  ))}</div>
                </div>
              ))}
              <p className="gp-note">Seçim yalnız yeni satışlar için geçerlidir.</p>
            </section>
          </TabsContent>

          <TabsContent value="control">
            <section className="gp-panel space-y-3">
              <p className="gp-note">Tek seferlik 3D Secure tahsilat; sipariş, abonelik veya tekrarlı talimat oluşturmaz. Muhasebede “kontrol işlemi” olarak ayrı tutulur.</p>
              <Input placeholder="Bankanın izin teyidi (kim, ne zaman, hangi kanal)" value={bankNote} onChange={(e) => setBankNote(e.target.value)} />
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">1 TL ·</span>
                {(["PROVAUT", "PROVOOS"] as const).map((u) => <Button key={u} size="sm" variant="outline" className={ctrlUser === u ? "ap-primary" : "ap-outline"} onClick={() => setCtrlUser(u)}>{u}</Button>)}
                <Button className="ap-primary" onClick={() => startControl()}>Kontrol ödemesini başlat</Button>
                <Button variant="outline" className="ap-outline" onClick={() => startControl(true)}>Tekrarlı test başlat (1 TL × 2 ay)</Button>
              </div>
              {controls.map((c) => (
                <div key={c.id} className="gp-control">
                  <div className="flex flex-wrap items-center gap-2">
                    <b>{new Date(c.created_at).toLocaleString("tr-TR")}</b><span className="gp-ref">{c.bank_order_id}</span><span>{c.amount} TL · {c.prov_user}</span>
                    <span className={`gp-pill ${tone(c.status)}`}>{STATUS[c.status] ?? c.status}</span>
                    {c.refunded_amount > 0 && <span>İade: {c.refunded_amount} TL</span>}
                    {c.error_message && <span className="gp-error">{c.proc_return_code} {c.error_message}</span>}
                    <span className="flex-1" />
                    <Button size="sm" variant="outline" className="ap-outline" onClick={() => call({ action: "query", kind: "control", id: c.id }, "Banka sorgusu")}>Sorgula</Button>
                    {c.status === "paid" && <Button size="sm" variant="outline" className="ap-outline" onClick={() => refund("control", c.id, Number(c.amount) - Number(c.refunded_amount))}>Tam iade</Button>}
                  </div>
                  <ControlDetails c={c} />
                </div>
              ))}
            </section>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};
export default GarantiPayments;

const MD: Record<string, string> = { "1": "Tam doğrulama", "2": "Kart/banka kayıtlı değil", "3": "Kart kayıtlı değil", "4": "Doğrulama denemesi", "0": "Doğrulama başarısız", "5": "Doğrulama yapılamadı", "7": "Sistem hatası" };
function ControlDetails({ c }: { c: any }) {
  const r = c.bank_response ?? {}, q = c.last_query?.summary, rf = c.refund_result;
  const rows: [string, unknown][] = [
    ["Banka işlem sonucu", r.response ?? (c.status === "paid" ? "Approved" : c.status === "initializing" ? "Dönüş bekleniyor" : "—")],
    ["Banka cevap kodu", c.proc_return_code], ["Hata açıklaması", c.error_message], ["3D Secure", c.md_status ? `${c.md_status} – ${MD[c.md_status] ?? ""}` : null],
    ["Hash doğrulama", c.hash_verified ? "Doğru" : c.status === "initializing" ? "—" : "Doğrulanmadı"], ["Sipariş no", c.bank_order_id],
    ["Provizyon no", c.auth_code], ["Referans no", c.host_ref], ["Tahsil edilen", `${c.amount} TL`], ["İşlem tarihi", r.txn_time ?? new Date(c.created_at).toLocaleString("tr-TR")],
    ["API kullanıcısı", c.prov_user], ["Kesin başarısız", c.status === "failed" ? (c.confirmed_failed ? "Evet" : "Hayır – Sorgula") : null], ["Banka izin notu", c.bank_approval_note],
    ["Son sorgu", q ? `${new Date(c.last_query.at).toLocaleString("tr-TR")} · kod ${q.returnCode ?? "—"} · ${q.status ?? q.message ?? ""} · ${q.authAmount ?? ""}` : null],
    ["İade", rf ? `${rf.ok ? "Onaylandı" : "Reddedildi"} · kod ${rf.code ?? "—"} ${rf.message ?? ""} · banka sorgusu: ${rf.verify ? JSON.stringify({ kod: rf.verify.returnCode, durum: rf.verify.status }) : "—"}` : null],
  ];
  return <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-1 text-xs">{rows.filter(([, v]) => v != null && v !== "").map(([k, v]) => <div key={k}><dt className="text-muted-foreground">{k}</dt><dd className="break-all">{String(v)}</dd></div>)}</dl>;
}
