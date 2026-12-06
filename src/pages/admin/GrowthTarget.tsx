import "./admin-dashboard.css";
import "./growth.css";
import { useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarDays, Check, Target, TrendingDown, TrendingUp, Users, Wallet, PhoneCall } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserRole } from "@/hooks/useUserRole";
import { useLiveRefresh } from "@/hooks/useLiveRefresh";
import { PLAN, PLAN_START, PLAN_TARGET, SCENARIOS, TASKS, targetMonth, meetingsFor, plannedNew, pricePlanFromPortfolio } from "@/lib/growthPlan.js";

type Stats = { active: number; total: number; inactive_this_month: number; monthly: { month: string; new: number }[]; daily: { day: string; new: number }[]; channels: Record<string, number> };

const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const monthLabel = (ym: string) => { const [y, m] = ym.split("-").map(Number); return `${MONTHS[m - 1]} ${y}`; };
const fmt = (n: number) => n.toLocaleString("tr-TR");
const tl = (n: number) => `${fmt(Math.round(n))} TL`;
const istanbulDay = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(d);
const CHANNEL: Record<string, { label: string; color: string }> = {
  organic: { label: "Organik arama", color: "#1d4ed8" },
  referral: { label: "Uzman tavsiyesi", color: "#8b5cf6" },
  social: { label: "Sosyal medya / Meta", color: "#60a5fa" },
  ads: { label: "Google reklam", color: "#f59e0b" },
  direct: { label: "Doğrudan", color: "#14b8a6" },
  unknown: { label: "Kaynağı bilinmiyor", color: "#94a3b8" },
};

function Line({ points, color = "#1d4ed8", fill = true, max, w = 640, h = 200 }: { points: number[]; color?: string; fill?: boolean; max: number; w?: number; h?: number }) {
  if (points.length < 2) return null;
  const xy = points.map((v, i) => [(i / (points.length - 1)) * w, h - (v / (max || 1)) * (h - 16) - 4]);
  const d = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return <>
    {fill && <path d={`${d} L${w},${h} L0,${h} Z`} fill={color} opacity={0.08} />}
    <path d={d} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
  </>;
}

export default function GrowthTarget() {
  const navigate = useNavigate();
  const planRef = useRef<HTMLDivElement>(null);
  const { userProfile, loading: roleLoading } = useUserRole();
  const isAdmin = userProfile?.role === "admin";
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["growth-target-stats"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc("get_growth_target_stats");
      if (error) throw error; return data as Stats;
    },
  });
  const rev = useQuery({
    queryKey: ["growth-target-revenue"],
    enabled: isAdmin,
    queryFn: async () => { const { data, error } = await (supabase as any).rpc("get_growth_target_revenue"); if (error) throw error; return data as { revenue: number; matched: number; active: number }; },
  });
  useLiveRefresh(["specialists", "automatic_orders"], () => { refetch(); rev.refetch(); }, { enabled: isAdmin, intervalMs: 30000 });
  const pricing = useMemo(() => pricePlanFromPortfolio(PLAN, rev.isError ? undefined : rev.data), [rev.data, rev.isError]);

  const today = istanbulDay();
  const ym = today.slice(0, 7);
  const v = useMemo(() => {
    if (!data) return null;
    const active = data.active;
    const pct = Math.min(100, (active / PLAN_TARGET) * 100);
    const monthNew = data.monthly.find((m) => m.month === ym)?.new ?? 0;
    const prevYm = (() => { const [y, m] = ym.split("-").map(Number); return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`; })();
    const prevNew = data.monthly.find((m) => m.month === prevYm)?.new ?? 0;
    const byDay = new Map(data.daily.map((d) => [d.day, d.new]));
    const days: { day: string; n: number }[] = [];
    for (let i = 34; i >= 0; i--) { const d = istanbulDay(new Date(Date.now() - i * 86400000)); days.push({ day: d, n: byDay.get(d) ?? 0 }); }
    const last7 = days.slice(-7).reduce((s, d) => s + d.n, 0);
    const prev7 = days.slice(-14, -7).reduce((s, d) => s + d.n, 0);
    const weekly = prev7 ? Math.round(((last7 - prev7) / prev7) * 100) : null;
    let run = 0; const cum = days.map((d) => (run += d.n));
    const goalYm = targetMonth() as string;
    const [gy, gm] = goalYm.split("-").map(Number);
    const goalEnd = new Date(Date.UTC(gy, gm, 0));
    const daysLeft = Math.max(0, Math.ceil((goalEnd.getTime() - new Date(today + "T00:00:00Z").getTime()) / 86400000));
    const planRow = PLAN.find((r) => r.month === ym);
    const planNew = planRow?.new ?? plannedNew(ym);
    const nextPlan = PLAN.find((r) => r.month > ym) ?? PLAN[0];
    const expectedLoss = Math.floor(active * 0.1 + 0.5);
    const projected = active + planNew - expectedLoss;
    const chTotal = Object.values(data.channels).reduce((s, n) => s + n, 0) || 1;
    const channels = Object.entries(data.channels).map(([k, n]) => ({ k, n, pct: Math.round((n / chTotal) * 100) })).sort((a, b) => b.n - a.n);
    const spark = data.monthly.slice(-8).map((m) => m.new);
    return { active, pct, monthNew, prevNew, last7, prev7, weekly, days, cum, goalYm, daysLeft, planRow, planNew, nextPlan, expectedLoss, projected, channels, spark };
  }, [data, ym, today]);

  if (roleLoading) return <div className="gt-page"><div className="gt-hero" /><div className="gt-body"><div className="gt-card gt-skel h-40 animate-pulse" /></div></div>;
  if (!isAdmin) return <div className="gt-page"><div className="gt-wrap py-16 text-center"><h1 className="text-2xl font-semibold">Bu sayfa yalnız yönetici içindir.</h1></div></div>;

  const remaining = Math.max(0, PLAN_TARGET - (v?.active ?? 0));
  const upcoming = Object.keys(TASKS).filter((k) => k >= ym).slice(0, 3);
  const scenarioMax = 1300;
  const ticks = [0, 250, 500, 750, 1000, 1250];
  const scColors: Record<string, string> = { "35 kayıt/ay": "#94a3b8", "40 kayıt/ay": "#60a5fa", "Kademeli plan": "#1d4ed8" };
  const scenarioData = Object.fromEntries(Object.entries(SCENARIOS).map(([k, rows]) => [k, [PLAN_START.closing, ...(rows as any[]).map((r) => r.closing)]]));
  const nowIdx = Math.max(0, PLAN.findIndex((r) => r.month === ym) + 1);

  return (
    <div className="gt-page">
      <div className="gt-hero">
        <div className="gt-wrap">
          <button type="button" className="gt-back" onClick={() => navigate("/divan_paneli/dashboard")}><ArrowLeft size={17} />Divan Paneline Dön</button>
          <div className="gt-center">
            <div className="gt-eyebrow">Büyüme merkezi · Hedef takibi</div>
            <h1 className="gt-title">Hedefine her gün biraz daha yakın.</h1>
            <div className="gt-sub">{fmt(PLAN_TARGET)} Müşteri Hedefi · 2027–2029 planı</div>
          </div>
        </div>
      </div>

      <div className="gt-body">
        {error && <div className="gt-card text-red-600">Veriler yüklenemedi. Sayfayı yenileyin.</div>}
        <div className="gt-card">
          {isLoading || !v ? <div className="gt-skel h-24 animate-pulse" /> : <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="gt-big">{fmt(v.active)} / {fmt(PLAN_TARGET)} <small>aktif müşteri</small></div>
                <div className="gt-muted mt-1">%{v.pct.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} tamamlandı · aylık ciro potansiyeli {rev.data && !rev.isError ? tl(Number(rev.data.revenue)) : "—"}</div>
                {rev.data && !rev.isError && <div className="gt-note mt-2">Paket tutarı eşleşen {rev.data.matched} / {rev.data.active} aktif uzman{rev.data.active > rev.data.matched ? ` · ${rev.data.active - rev.data.matched} uzmanın paket tutarı eksik; toplama ve ortalamaya dahil değil.` : "."}</div>}
              </div>
              <span className="gt-pill"><Target size={13} />Plan hedefi: {monthLabel(v.goalYm)}</span>
            </div>
            <div className="gt-bar"><span style={{ width: `${v.pct}%` }} /></div>
            <div className="gt-left-txt">{fmt(remaining)} müşteri kaldı</div>
          </>}
        </div>

        <div className="gt-grid3">
          <div className="gt-card gt-kpi">
            <span className="gt-kpi-ic"><Users size={20} /></span>
            <div className="flex-1"><div className="gt-kpi-l">Bu ay kazanılan</div><div className="gt-kpi-v">{v ? fmt(v.monthNew) : "—"}</div><div className="gt-muted">Geçen ay: {v ? fmt(v.prevNew) : "—"}</div></div>
            {v && v.spark.length > 1 && <svg width="90" height="36" viewBox="0 0 90 36"><Line points={v.spark} max={Math.max(...v.spark, 1)} fill={false} w={90} h={36} /></svg>}
          </div>
          <div className="gt-card gt-kpi">
            <span className="gt-kpi-ic">{v && (v.weekly ?? 0) < 0 ? <TrendingDown size={20} /> : <TrendingUp size={20} />}</span>
            <div><div className="gt-kpi-l">Haftalık büyüme</div>
              <div className={`gt-kpi-v ${v && (v.weekly ?? 1) < 0 ? "gt-down" : "gt-up"}`}>{!v ? "—" : v.weekly === null ? `+${v.last7}` : `${v.weekly >= 0 ? "+" : ""}%${Math.abs(v.weekly)}`}</div>
              <div className="gt-muted">Son 7 gün {v ? v.last7 : "—"} · önceki 7 gün {v ? v.prev7 : "—"}</div></div>
          </div>
          <div className="gt-card gt-kpi">
            <span className="gt-kpi-ic"><CalendarDays size={20} /></span>
            <div><div className="gt-kpi-l">Hedefe kalan</div><div className="gt-kpi-v">{v ? `${fmt(v.daysLeft)} gün` : "—"}</div><div className="gt-muted">Plana göre {v ? monthLabel(v.goalYm) : ""} sonu</div></div>
          </div>
        </div>

        <div className="gt-grid2">
          <div className="gt-card">
            <div className="flex items-center justify-between"><h3>Müşteri kazanım trendi</h3>{v && <span className="gt-pill">Bu hafta +{v.last7} müşteri</span>}</div>
            <p className="gt-muted">Son 5 haftada kazanılan yeni müşterilerin birikimli toplamı</p>
            {v ? <>
              <svg className="gt-chart" viewBox="0 0 640 200" preserveAspectRatio="none">
                {[0.25, 0.5, 0.75].map((t) => <line key={t} x1="0" x2="640" y1={200 * t} y2={200 * t} stroke="#eef1f8" strokeDasharray="4 4" />)}
                <Line points={v.cum} max={Math.max(...v.cum, 1)} />
              </svg>
              <div className="flex justify-between gt-muted">{[0, 7, 14, 21, 28, 34].map((i) => { const d = v.days[i].day; return <span key={i}>{Number(d.slice(8))} {SHORT[Number(d.slice(5, 7)) - 1]}</span>; })}</div>
            </> : <div className="gt-skel h-52 animate-pulse" />}
          </div>
          <div className="gt-card">
            <h3>Kazanım kanalları</h3>
            <p className="gt-muted">Aktif müşterilerin kayıt kaynağı</p>
            {v?.channels.map((c) => <div key={c.k} className="gt-ch"><span><i className="gt-dot" style={{ background: CHANNEL[c.k]?.color ?? "#94a3b8" }} />{CHANNEL[c.k]?.label ?? c.k}</span><b>%{c.pct} <span className="gt-muted font-normal">({c.n})</span></b></div>)}
            <p className="gt-note mt-2">Kaynak, kayıt formundaki ziyaret bilgisinden okunur; form takibinden önce kaydolan müşteriler “bilinmiyor” görünür.</p>
          </div>
        </div>

        <div className="gt-grid4">
          <div className="gt-card"><div className="gt-kpi-l">Bu ay plan: yeni kayıt</div><div className="gt-kpi-v">{v ? fmt(v.planNew || v.nextPlan.new) : "—"}</div>
            {v && <><div className="gt-bar thin"><span style={{ width: `${Math.min(100, (v.monthNew / (v.planNew || v.nextPlan.new || 1)) * 100)}%` }} /></div><div className="gt-muted mt-2">Gerçekleşen {v.monthNew} · {v.planNew ? "" : `plan ${monthLabel(v.nextPlan.month)}'da başlar`}</div></>}</div>
          <div className="gt-card"><div className="gt-kpi-l">Beklenen aylık kayıp (%10)</div><div className="gt-kpi-v">{v ? fmt(v.expectedLoss) : "—"}</div><div className="gt-muted">Bu ay pasife düşen: {data ? data.inactive_this_month : "—"}</div></div>
          <div className="gt-card"><div className="gt-kpi-l">Ay sonu tahmini kapanış</div><div className="gt-kpi-v">{v ? fmt(v.projected) : "—"}</div><div className="gt-muted">Aktif + plan kaydı − kayıp{v?.planRow ? ` · plan ${fmt(v.planRow.closing)}` : ""}</div></div>
          <div className="gt-card"><div className="gt-kpi-l"><PhoneCall size={13} className="inline mr-1" />Gereken görüşme (%15 dönüşüm)</div>{v && (() => { const m = meetingsFor(v.planNew || v.nextPlan.new); return <><div className="gt-kpi-v">{fmt(m.month)}/ay</div><div className="gt-muted">Günde ~{m.day} görüşme · 22 iş günü</div></>; })()}</div>
        </div>

        <div className="gt-card">
          <div className="flex flex-wrap items-center justify-between gap-2"><h3>Büyümenin matematiği</h3><span className="gt-muted">Aylık %10 kayıp · aktif paket ortalaması {pricing.average === null ? "—" : tl(pricing.average)}</span></div>
          <svg className="gt-chart" style={{ height: 260 }} viewBox="0 0 700 260" preserveAspectRatio="none">
            {ticks.map((t) => <g key={t}><line x1="0" x2="700" y1={260 - (t / scenarioMax) * 244 - 4} y2={260 - (t / scenarioMax) * 244 - 4} stroke={t === 1000 ? "#16a34a" : "#eef1f8"} strokeDasharray={t === 1000 ? "6 4" : "3 4"} /></g>)}
            {Object.entries(scenarioData).map(([k, pts]) => <Line key={k} points={pts} color={scColors[k]} fill={k === "Kademeli plan"} max={scenarioMax} w={700} h={260} />)}
            <line x1={(nowIdx / 36) * 700} x2={(nowIdx / 36) * 700} y1="0" y2="260" stroke="#f59e0b" strokeDasharray="3 3" />
          </svg>
          <div className="flex justify-between gt-muted"><span>Ara 26</span><span>Ara 27</span><span>Ara 28</span><span>Ara 29</span></div>
          <div className="gt-legend">{Object.keys(scenarioData).map((k) => <span key={k}><i style={{ background: scColors[k] }} />{k}</span>)}<span><i style={{ background: "#16a34a" }} />1.000 hedef çizgisi</span><span><i style={{ background: "#f59e0b" }} />Bugün</span></div>
          <div className="gt-grid3 mt-4">
            {(["2027-12", "2028-12", "2029-12"]).map((m) => { const r = pricing.rows.find((x) => x.month === m); if (!r) return null; return <div key={m} className="rounded-2xl border border-border p-4"><div className="gt-muted">{monthLabel(m)} sonu</div><div className="gt-kpi-v">{fmt(r.closing)} müşteri</div><div className="gt-muted">Tahmini aylık ciro potansiyeli {r.revenue === null ? "—" : tl(r.revenue)}</div></div>; })}
          </div>
          <p className="gt-note mt-3">Formül: kapanış = açılış + yeni ücretli kayıt − kayıp; kayıp = açılış × %10. 35–40 kayıt/ayla denge 350–400 müşteride kalır, hedef için kapasitenin kademeli artması gerekir. Bu bir yönetim hedefidir, gerçekleşme garantisi değildir.</p>
        </div>

        <div className="gt-card">
          <h3>Sonraki adımlar</h3>
          {upcoming.map((k, i) => <div key={k} className="gt-step"><span className={`gt-check ${i === 0 ? "done" : ""}`}>{i === 0 && <Check size={14} />}</span><div className="flex-1">{TASKS[k as keyof typeof TASKS]}</div><span className="gt-pill">{monthLabel(k)}</span></div>)}
          <div className="flex justify-end mt-3"><button type="button" className="gt-btn" onClick={() => planRef.current?.scrollIntoView({ behavior: "smooth" })}>Aksiyonları gör</button></div>
        </div>

        <div className="gt-card" ref={planRef}>
          <div className="flex flex-wrap items-center justify-between gap-2"><h3><Wallet size={18} />Aylık uygulama planı</h3><span className="gt-muted">Başlangıç: {monthLabel(PLAN_START.month)} · {PLAN_START.closing} aktif müşteri</span></div>
          <div className="gt-scroll mt-3">
            <table className="gt-table">
              <thead><tr><th>Ay</th><th>Açılış</th><th>Yeni</th><th>Kayıp</th><th>Net</th><th>Kapanış</th><th>Ciro pot.</th><th className="!text-left">Yönetim görevi</th></tr></thead>
              <tbody>{pricing.rows.map((r) => <tr key={r.month} className={r.month === ym ? "is-now" : r.month === targetMonth() ? "is-goal" : ""}>
                <td>{monthLabel(r.month)}</td><td>{fmt(r.opening)}</td><td>{r.new}</td><td>{r.loss}</td><td>+{r.net}</td><td><b>{fmt(r.closing)}</b></td><td>{r.revenue === null ? "—" : tl(r.revenue)}</td><td className="!text-left gt-muted" style={{ minWidth: 260 }}>{TASKS[r.month as keyof typeof TASKS]}</td>
              </tr>)}</tbody>
            </table>
          </div>
          <p className="gt-note mt-3">Tahmini ciro potansiyeli = ay sonu portföyü × aktif uzmanların paket ortalaması ({pricing.average === null ? "paket verisi bekleniyor" : tl(pricing.average)}). Ortalama, eşleşen gerçek paket tutarlarının toplamı ÷ eşleşen aktif uzman sayısıdır; eksik fiyatlar için 5.000 TL varsayılmaz. Gelecekte aynı paket dağılımının sürmesi varsayılır; gerçek tahsilat değildir. Müşteri sayıları belgedeki büyüme planıdır.</p>
        </div>
      </div>
    </div>
  );
}
