import "./admin-dashboard.css";
import "./growth.css";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock, LayoutGrid, Trash2, Trophy, TrendingDown, TrendingUp, UserPlus, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useUserRole } from "@/hooks/useUserRole";
import { useLiveRefresh } from "@/hooks/useLiveRefresh";
import { cities, popularSpecialties } from "@/components/home/data";
import { leaderboard } from "@/lib/growthPlan.js";
import { deleteStaffRegistration } from "@/lib/staffRegistrationDelete.js";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";

type Reg = { id: string; staff_name: string; full_name: string; phone: string | null; email: string | null; specialty: string | null; city: string | null; registration_date: string; status: string; created_at: string };
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const todayIst = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
const monthLabel = (ym: string) => { const [y, m] = ym.split("-").map(Number); return `${MONTHS[m - 1]} ${y}`; };
const dateLabel = (d: string) => { const [y, m, day] = d.split("-").map(Number); return `${day} ${MONTHS[m - 1]} ${y}`; };
const prevMonth = (ym: string) => { const [y, m] = ym.split("-").map(Number); return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`; };
const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toLocaleUpperCase("tr-TR")).join("");
const SPECIALTIES = [...popularSpecialties.map((s) => s.name), "Çocuk ve Ergen Psikoloğu", "Fizyoterapist", "Dil ve Konuşma Terapisti", "Diğer"];
const EMPTY = { full_name: "", phone: "", email: "", user_role: "Uzman", specialty: "", city: "", education: "", university: "", experience_years: "", consultation_types: ["Online"] as string[], registration_date: todayIst(), address: "", staff_name: "" };

export default function StaffRegistrations() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const qc = useQueryClient();
  const { userProfile } = useUserRole();
  const isAdmin = userProfile?.role === "admin";
  const [form, setForm] = useState(EMPTY);
  const [boardMonth, setBoardMonth] = useState(todayIst().slice(0, 7));
  const [showAll, setShowAll] = useState(false);
  const [tab, setTab] = useState<"form" | "list">("form");
  const [who, setWho] = useState("Tümü");
  const [q, setQ] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Reg | null>(null);
  const set = (k: keyof typeof EMPTY, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const regs = useQuery({
    queryKey: ["staff-registrations"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("staff_registrations").select("id,staff_name,full_name,phone,email,specialty,city,registration_date,status,created_at").order("registration_date", { ascending: false }).order("created_at", { ascending: false }).limit(2000);
      if (error) throw error; return data as Reg[];
    },
  });
  const spec = useQuery({
    queryKey: ["staff-registrations-specialists"],
    queryFn: async () => {
      const [all, act] = await Promise.all([
        supabase.from("specialists").select("id", { count: "exact", head: true }),
        supabase.from("specialists").select("id", { count: "exact", head: true }).eq("is_active", true),
      ]);
      return { total: all.count ?? 0, active: act.count ?? 0 };
    },
  });
  const me = useQuery({
    queryKey: ["my-registration-staff"],
    queryFn: async () => { const { data, error } = await (supabase as any).rpc("my_registration_staff_name"); if (error) throw error; return (data as string | null) ?? null; },
  });
  useLiveRefresh(["staff_registrations"], () => regs.refetch(), { intervalMs: 15000 });

  const save = useMutation({
    mutationFn: async (status: "completed" | "draft") => {
      const name = form.full_name.trim();
      if (name.length < 2) throw new Error("Ad soyad girin.");
      if (!me.data) throw new Error("Bu hesap kayıt personeline bağlı değil.");
      const exp = form.experience_years === "" ? null : Number(form.experience_years);
      if (exp !== null && (!Number.isInteger(exp) || exp < 0 || exp > 70)) throw new Error("Deneyim yılı 0–70 arası olmalı.");
      const { error } = await (supabase as any).from("staff_registrations").insert({
        full_name: name, phone: form.phone.trim() || null, email: form.email.trim() || null, user_role: form.user_role,
        specialty: form.specialty || null, city: form.city || null, education: form.education.trim() || null, university: form.university.trim() || null,
        experience_years: exp, consultation_types: form.consultation_types, registration_date: form.registration_date, address: form.address.trim() || null,
        staff_name: me.data, status,
      });
      if (error) throw new Error(error.message.includes("row-level") ? "Kayıt eklenemedi: yetki veya çalışma saati dışında." : "Kayıt eklenemedi.");
      return status;
    },
    onSuccess: (status) => { toast({ title: status === "draft" ? "Taslak kaydedildi" : "Kayıt oluşturuldu" }); setForm(EMPTY); qc.invalidateQueries({ queryKey: ["staff-registrations"] }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });
  const update = useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const q = (supabase as any).from("staff_registrations");
      const { error } = await q.update({ status: "completed" }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["staff-registrations"] }),
    onError: () => toast({ title: "İşlem yapılamadı", variant: "destructive" }),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => deleteStaffRegistration(supabase, id, userProfile?.role),
    onSuccess: async () => {
      setDeleteTarget(null);
      toast({ title: "Kayıt silindi", description: "Uzman hesabı ve üyelik bilgileri değiştirilmedi." });
      await qc.invalidateQueries({ queryKey: ["staff-registrations"] });
    },
    onError: (e: Error) => toast({ title: "Kayıt silinemedi", description: e.message, variant: "destructive" }),
  });

  const rows = regs.data ?? [];
  const ym = todayIst().slice(0, 7);
  const stats = useMemo(() => {
    const done = rows.filter((r) => r.status !== "draft");
    const thisM = done.filter((r) => r.registration_date.startsWith(ym)).length;
    const lastM = done.filter((r) => r.registration_date.startsWith(prevMonth(ym))).length;
    const change = lastM ? Math.round(((thisM - lastM) / lastM) * 100) : null;
    const months = Array.from(new Set([ym, ...rows.map((r) => r.registration_date.slice(0, 7))])).sort().reverse();
    return { thisM, lastM, change, drafts: rows.filter((r) => r.status === "draft"), months };
  }, [rows, ym]);
  const board = leaderboard(rows.filter((r) => r.registration_date.startsWith(boardMonth)));
  const boardMax = Math.max(1, ...board.map((b) => b.count));
  const toggleType = (t: string) => set("consultation_types", form.consultation_types.includes(t) ? form.consultation_types.filter((x) => x !== t) : [...form.consultation_types, t]);

  return (
    <div className="gt-page">
      <div className="gt-hero" style={{ paddingBottom: 170 }}>
        <div className="gt-wrap">
          <button type="button" className="gt-back" onClick={() => navigate("/divan_paneli/dashboard")}><ArrowLeft size={17} />Divan Paneline Dön</button>
          <div className="gt-left">
            <h1 className="gt-title">Alınan Kayıtlar</h1>
            <div className="gt-crumb">Yönetim / Uzmanlar / Alınan Kayıtlar</div>
          </div>
        </div>
      </div>

      <div className="gt-body" style={{ marginTop: -140 }}>
        <div className="gt-grid3">
          <div className="gt-card gt-kpi"><span className="gt-kpi-ic"><Users size={20} /></span><div>
            <div className="text-lg">Bu ay <b className="text-2xl">{stats.thisM}</b> kayıt {stats.change !== null && <span className={`text-sm ml-1 ${stats.change >= 0 ? "gt-up" : "gt-down"}`}>{stats.change >= 0 ? <TrendingUp size={13} className="inline" /> : <TrendingDown size={13} className="inline" />} %{Math.abs(stats.change)}</span>}</div>
            <div className="gt-muted">Geçen ay: {stats.lastM}</div></div></div>
          <div className="gt-card gt-kpi"><span className="gt-kpi-ic"><LayoutGrid size={20} /></span><div>
            <div className="text-lg">Toplam uzman <b className="text-2xl">{spec.data?.total ?? "—"}</b></div><div className="gt-muted">Aktif: {spec.data?.active ?? "—"}</div></div></div>
          <div className="gt-card gt-kpi"><span className="gt-kpi-ic"><Clock size={20} /></span><div>
            <div className="text-lg">Bekleyen <b className="text-2xl">{stats.drafts.length}</b></div><div className="gt-muted">Taslak olarak bekleyen kayıtlar</div></div></div>
        </div>

        <div className="gt-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "form"} className={tab === "form" ? "on" : ""} onClick={() => setTab("form")}>Kayıt al</button>
          <button type="button" role="tab" aria-selected={tab === "list"} className={tab === "list" ? "on" : ""} onClick={() => setTab("list")}>Kaydedilen kişiler ({rows.length})</button>
        </div>

        {tab === "list" && (() => {
          const names = ["Tümü", ...Array.from(new Set(rows.map((r) => r.staff_name)))];
          const t = q.trim().toLocaleLowerCase("tr-TR");
          const list = rows.filter((r) => (who === "Tümü" || r.staff_name === who) && (!t || `${r.full_name} ${r.phone ?? ""} ${r.email ?? ""} ${r.specialty ?? ""} ${r.city ?? ""}`.toLocaleLowerCase("tr-TR").includes(t)));
          return <div className="gt-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3><Users size={19} />Personelin kaydettiği kişiler</h3>
              <input className="border border-[#e3e8f4] rounded-xl px-3 py-2 text-sm min-w-[220px]" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad, telefon, uzmanlık ara" />
            </div>
            <p className="gt-muted mt-1">Bilgi amaçlı kayıt listesi.</p>
            <div className="gt-seg mt-3">{names.map((n) => <button key={n} type="button" className={who === n ? "on" : ""} onClick={() => setWho(n)}>{n} ({n === "Tümü" ? rows.length : rows.filter((r) => r.staff_name === n).length})</button>)}</div>
            {regs.isLoading ? <div className="gt-skel h-32 animate-pulse mt-4" /> : list.length === 0 ? <p className="gt-muted mt-4">Kayıt bulunamadı.</p> :
            <div className="overflow-x-auto mt-4"><table className="w-full text-sm">
              <thead><tr className="text-left gt-muted border-b border-[#edf0f8]"><th className="py-2 pr-3">Ad Soyad</th><th className="pr-3">Telefon</th><th className="pr-3">E-posta</th><th className="pr-3">Uzmanlık</th><th className="pr-3">Şehir</th><th className="pr-3">Kaydı alan</th><th className="pr-3">Tarih</th><th>Durum</th>{isAdmin && <th className="pl-3"><span className="sr-only">İşlemler</span></th>}</tr></thead>
              <tbody>{list.map((r) => <tr key={r.id} className="border-b border-[#f1f3fa]">
                <td className="py-2.5 pr-3 font-medium">{r.full_name}</td><td className="pr-3">{r.phone || "—"}</td><td className="pr-3">{r.email || "—"}</td><td className="pr-3">{r.specialty || "—"}</td><td className="pr-3">{r.city || "—"}</td><td className="pr-3">{r.staff_name}</td><td className="pr-3 whitespace-nowrap">{dateLabel(r.registration_date)}</td>
                <td>{r.status === "draft" ? <span className="gt-pill amber">Taslak</span> : <span className="gt-pill">Tamamlandı</span>}</td>
                {isAdmin && <td className="pl-3"><Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" title="Kaydı sil" aria-label={`${r.full_name} kaydını sil`} disabled={remove.isPending} onClick={() => setDeleteTarget(r)}><Trash2 size={16} /></Button></td>}
              </tr>)}</tbody></table></div>}
          </div>;
        })()}

        {tab === "form" && <div className="gt-reg-grid">
          <div className="gt-card">
            <h3><UserPlus size={19} />Yeni uzman kaydı</h3>
            <p className="gt-muted mb-5">Bilgileri tek ekranda tamamlayın; kayıt giriş yaptığınız hesabın personeline yazılır.</p>
            <div className="gt-form">
              <label className="gt-field span4"><span>Kaydı alan personel</span>
                <div className="gt-seg"><button type="button" className="on" disabled>{me.isLoading ? "…" : me.data ?? "Bu hesap kayıt personeline bağlı değil"}</button></div>
              </label>
              <label className="gt-field"><span>Ad Soyad *</span><input value={form.full_name} onChange={(e) => set("full_name", e.target.value)} placeholder="Ad ve soyad girin" maxLength={120} /></label>
              <label className="gt-field"><span>Telefon</span><input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(555) 123 45 67" inputMode="tel" maxLength={30} /></label>
              <label className="gt-field"><span>E-posta</span><input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="ornek@domain.com" maxLength={200} /></label>
              <label className="gt-field"><span>Kullanıcı rolü</span><select value={form.user_role} onChange={(e) => set("user_role", e.target.value)}><option>Uzman</option><option>Kurum</option></select></label>
              <label className="gt-field"><span>Uzmanlık alanı</span><select value={form.specialty} onChange={(e) => set("specialty", e.target.value)}><option value="">Uzmanlık seçin</option>{SPECIALTIES.map((s) => <option key={s}>{s}</option>)}</select></label>
              <label className="gt-field"><span>Şehir</span><select value={form.city} onChange={(e) => set("city", e.target.value)}><option value="">Şehir seçin</option>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="gt-field"><span>Eğitim</span><input value={form.education} onChange={(e) => set("education", e.target.value)} placeholder="Eğitim bilgisi" maxLength={200} /></label>
              <label className="gt-field"><span>Üniversite</span><input value={form.university} onChange={(e) => set("university", e.target.value)} placeholder="Üniversite adı" maxLength={200} /></label>
              <label className="gt-field"><span>Deneyim (yıl)</span><input value={form.experience_years} onChange={(e) => set("experience_years", e.target.value.replace(/\D/g, ""))} placeholder="Yıl girin" inputMode="numeric" /></label>
              <div className="gt-field"><span>Danışmanlık türü</span><div className="gt-seg">{["Online", "Yüz yüze"].map((t) => <button key={t} type="button" className={form.consultation_types.includes(t) ? "on" : ""} onClick={() => toggleType(t)}>{t}</button>)}</div></div>
              <label className="gt-field span2"><span>Kayıt tarihi</span><input type="date" value={form.registration_date} max={todayIst()} onChange={(e) => set("registration_date", e.target.value)} /></label>
              <label className="gt-field span4"><span>Adres</span><textarea value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Açık adres girin" maxLength={1000} /></label>
            </div>
            <div className="flex flex-wrap gap-3 mt-6">
              <button type="button" className="gt-btn" disabled={save.isPending} onClick={() => save.mutate("completed")}>{save.isPending ? "Kaydediliyor…" : "Kaydı oluştur"}</button>
              <button type="button" className="gt-btn ghost" disabled={save.isPending} onClick={() => save.mutate("draft")}>Taslak olarak kaydet</button>
            </div>
          </div>

          <div className="grid gap-5">
            <div className="gt-card">
              <div className="flex items-start justify-between gap-2">
                <div><h3>Ayın kayıt liderleri <Trophy size={18} className="text-[#1d4ed8]" /></h3><p className="gt-muted">En çok uzman kaydı alanlar</p></div>
                <label className="flex items-center gap-2 border border-[#dfe4f0] rounded-xl px-3 py-2 text-sm"><CalendarDays size={15} />
                  <select className="bg-transparent outline-none" value={boardMonth} onChange={(e) => setBoardMonth(e.target.value)}>{stats.months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}</select>
                </label>
              </div>
              <div className="mt-3">{board.map((b, i) => <div key={b.name} className="gt-lead">
                <span className={`gt-rank ${b.count && i < 3 ? `r${i + 1}` : ""}`}>{i + 1}</span>
                <div><div className="font-medium">{b.name}</div><div className="gt-bar thin"><span style={{ width: `${(b.count / boardMax) * 100}%` }} /></div></div>
                <span className="text-sm"><b>{b.count}</b> kayıt</span>
              </div>)}</div>
            </div>

            <div className="gt-card">
              <div className="flex items-center justify-between"><h3>Son kayıtlar</h3><button type="button" className="text-[#1d4ed8] font-semibold text-sm" onClick={() => setShowAll((s) => !s)}>{showAll ? "Daralt" : "Tümünü gör"}</button></div>
              {regs.isLoading && <div className="gt-skel h-32 animate-pulse mt-3" />}
              {!regs.isLoading && rows.length === 0 && <p className="gt-muted mt-3">Henüz kayıt yok.</p>}
              <div className="mt-2">{(showAll ? rows : rows.slice(0, 6)).map((r) => <div key={r.id} className="gt-recent">
                <span className="gt-ini">{initials(r.full_name)}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{showAll ? r.full_name : initials(r.full_name)} {r.status === "draft" && <span className="gt-pill amber ml-1">Taslak</span>}</div>
                  <div className="gt-muted truncate">{r.staff_name}{r.specialty ? ` · ${r.specialty}` : ""}{r.city ? ` · ${r.city}` : ""}</div>
                </div>
                <div className="text-right text-sm whitespace-nowrap">{dateLabel(r.registration_date)}
                  {showAll && <div className="flex gap-1 justify-end mt-1">
                    {r.status === "draft" && <button type="button" className="gt-btn sm ghost" onClick={() => update.mutate({ id: r.id })}>Tamamla</button>}
                    {isAdmin && <Button variant="ghost" size="icon" title="Kaydı sil" aria-label={`${r.full_name} kaydını sil`} className="text-destructive hover:text-destructive" disabled={remove.isPending} onClick={() => setDeleteTarget(r)}><Trash2 size={14} /></Button>}
                  </div>}
                </div>
              </div>)}</div>
            </div>
          </div>
        </div>}
      </div>
      <AlertDialog open={Boolean(deleteTarget) && isAdmin} onOpenChange={(open) => { if (!open && !remove.isPending) setDeleteTarget(null); }}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] rounded-lg sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Bu kayıt silinsin mi?</AlertDialogTitle>
            <AlertDialogDescription><strong className="break-words text-foreground">{deleteTarget?.full_name}</strong> adlı kişinin Alınan Kayıtlar kaydı kalıcı olarak silinecek ve personelin kayıt sayısı güncellenecek. Uzman hesabı, üyelik, sipariş ve ödeme bilgileri silinmeyecek.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>Vazgeç</AlertDialogCancel>
            <Button variant="destructive" disabled={remove.isPending || !deleteTarget} onClick={() => { if (deleteTarget && !remove.isPending) remove.mutate(deleteTarget.id); }}><Trash2 size={16} />{remove.isPending ? "Siliniyor…" : "Kaydı sil"}</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
