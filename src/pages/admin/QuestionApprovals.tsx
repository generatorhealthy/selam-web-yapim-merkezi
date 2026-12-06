import "../panel-refresh.css";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AdminBackButton from "@/components/AdminBackButton";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { maskAskerName } from "@/lib/askerMask";

type Q = { id: string; asker_name: string; question: string; status: string; created_at: string; specialists: { name: string } | null };
const LABEL: Record<string, string> = { pending: "Bekliyor", approved: "Onaylandı", rejected: "Reddedildi" };

export default function QuestionApprovals() {
  const qc = useQueryClient(); const { toast } = useToast();
  const { data = [], isLoading } = useQuery({
    queryKey: ["specialist-questions"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("specialist_questions").select("id,asker_name,question,status,created_at,specialists(name)").order("created_at", { ascending: false }).limit(200);
      if (error) throw error; return data as Q[];
    },
  });
  const review = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await (supabase as any).from("specialist_questions").update({ status, reviewed_at: new Date().toISOString(), reviewed_by: u.user?.id }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, v) => { qc.invalidateQueries({ queryKey: ["specialist-questions"] }); toast({ title: v.status === "approved" ? "Soru onaylandı, uzmana iletildi" : "Soru reddedildi", description: v.status === "approved" ? "Panel bildirimi oluşturuldu. SMS kuyruğa alındı; gönderimler 5 dakikada bir işlenir." : undefined }); },
    onError: () => toast({ title: "İşlem yapılamadı", variant: "destructive" }),
  });
  const pending = data.filter(q => q.status === "pending");
  return (
    <div className="pr-page min-h-screen">
      <div className="bg-white shadow-sm border-b"><div className="container mx-auto px-4 py-6"><AdminBackButton /><h1 className="text-3xl font-bold text-gray-900">Soru Onayları</h1><p className="text-sm text-gray-500 mt-1">{pending.length} soru onay bekliyor. Onaylanan sorular uzmanın paneline düşer.</p></div></div>
      <div className="container mx-auto px-4 py-8 space-y-3">
        {isLoading && <div className="h-24 rounded-xl bg-gray-100 animate-pulse" />}
        {!isLoading && data.length === 0 && <p className="text-gray-500">Henüz soru yok.</p>}
        {data.map(q => (
          <div key={q.id} className="rounded-2xl border bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm"><b>{maskAskerName(q.asker_name)}</b> → <b>{q.specialists?.name || "—"}</b> · {new Date(q.created_at).toLocaleString("tr-TR")}</div>
              <Badge variant={q.status === "pending" ? "secondary" : q.status === "approved" ? "default" : "destructive"}>{LABEL[q.status] || q.status}</Badge>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-gray-800">{q.question}</p>
            {q.status === "pending" && (
              <div className="mt-4 flex gap-2">
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" disabled={review.isPending} onClick={() => review.mutate({ id: q.id, status: "approved" })}><Check size={16} className="mr-1" />Onayla</Button>
                <Button size="sm" variant="outline" disabled={review.isPending} onClick={() => review.mutate({ id: q.id, status: "rejected" })}><X size={16} className="mr-1" />Reddet</Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
