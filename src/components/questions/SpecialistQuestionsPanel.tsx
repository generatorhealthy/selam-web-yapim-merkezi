import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { maskAskerName } from "@/lib/askerMask";

/** Uzmanın paneli: yalnız admin onayından geçmiş sorular (RLS de yalnız bunları döndürür). */
export default function SpecialistQuestionsPanel({ specialistId }: { specialistId: string }) {
  const { data = [], isLoading } = useQuery({
    queryKey: ["my-questions", specialistId],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("specialist_questions").select("id,asker_name,asker_phone,question,created_at").eq("specialist_id", specialistId).eq("status", "approved").order("created_at", { ascending: false });
      if (error) throw error; return data as any[];
    },
  });
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">Gelen Sorular</h2>
      {isLoading && <div className="h-20 rounded-xl bg-gray-100 animate-pulse" />}
      {!isLoading && data.length === 0 && <p className="text-gray-500">Henüz onaylanmış soru yok.</p>}
      {data.map(q => (
        <div key={q.id} className="rounded-2xl border bg-white p-5">
          <div className="text-sm text-gray-600"><b>{maskAskerName(q.asker_name)}</b> · <a className="underline" href={`tel:+${q.asker_phone}`}>{q.asker_phone}</a> · {new Date(q.created_at).toLocaleString("tr-TR")}</div>
          <p className="mt-2 whitespace-pre-wrap">{q.question}</p>
        </div>
      ))}
    </div>
  );
}
