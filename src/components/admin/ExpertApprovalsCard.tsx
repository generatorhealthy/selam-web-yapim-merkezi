import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Calendar, FileText, MessageSquare, ShieldCheck, ArrowRight, Star, Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLiveRefresh } from "@/hooks/useLiveRefresh";

async function count(q: any): Promise<number> {
  const { count: c, error } = await q;
  if (error) throw error;
  return c ?? 0;
}

async function loadExpertApprovals() {
  const db = supabase as any;
  const [appointments, blogs, questions, reviews, videos] = await Promise.all([
    count(db.from("appointments").select("id", { count: "exact", head: true })
      .eq("status", "pending").eq("admin_review_required", true).is("admin_released_at", null)
      .or("created_by_specialist.is.null,created_by_specialist.eq.false")),
    count(db.from("blog_posts").select("id", { count: "exact", head: true }).eq("status", "pending")),
    count(db.from("specialist_questions").select("id", { count: "exact", head: true }).eq("status", "pending")),
    count(db.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending")),
    supabase.functions.invoke("profile-videos", { body: { action: "review-count" } }).then(({ data, error }) => { if (error) throw error; return Number(data?.total ?? 0); }),
  ]);
  return { appointments, blogs, questions, reviews, videos };
}

/** "Uzman Onayları": everything waiting for Divan approval before it reaches a specialist. */
export default function ExpertApprovalsCard() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["adb-expert-approvals"], queryFn: loadExpertApprovals, refetchInterval: 15000, refetchIntervalInBackground: false });
  useLiveRefresh(["appointments", "blog_posts", "specialist_questions", "reviews"], () => qc.invalidateQueries({ queryKey: ["adb-expert-approvals"] }), { intervalMs: 60000 });
  const d = q.data;
  const items = [
    { label: "Randevu onayları", value: d?.appointments, icon: Calendar, route: "/divan_paneli/appointments" },
    { label: "Blog yazısı onayları", value: d?.blogs, icon: FileText, route: "/divan_paneli/blog" },
    { label: "Soru onayları", value: d?.questions, icon: MessageSquare, route: "/divan_paneli/soru-onaylari" },
    { label: "Yorum onayları", value: d?.reviews, icon: Star, route: "/divan_paneli/reviews" },
    { label: "Tanıtım videosu onayları", value: d?.videos, icon: Video, route: "/divan_paneli/specialists" },
  ];
  const total = d ? d.appointments + d.blogs + d.questions + d.reviews + d.videos : undefined;
  return (
    <section className="adb-wrap adb-approvals" aria-label="Uzman Onayları">
      <div className="adb-approvals-head">
        <span className="adb-kpi-icon"><ShieldCheck className="h-4 w-4" /></span>
        <div><h3>Uzman Onayları</h3><small>Uzmana gitmeden önce onayınızı bekleyenler · anlık</small></div>
        <b className="adb-approvals-total">{q.isLoading ? "…" : total}</b>
      </div>
      <div className="adb-approvals-grid">
        {items.map((it) => {
          const Icon = it.icon;
          const has = (it.value ?? 0) > 0;
          return (
            <button type="button" key={it.label} className={`adb-approval ${has ? "has-items" : ""}`} onClick={() => navigate(it.route)}>
              <span className="adb-kpi-head"><span className="adb-kpi-icon"><Icon className="h-4 w-4" /></span>{it.label}</span>
              <span className="adb-kpi-body"><b>{q.isLoading ? "…" : it.value}</b><ArrowRight className="h-4 w-4" /></span>
              <small>{has ? "Onay bekliyor" : "Bekleyen yok"}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
