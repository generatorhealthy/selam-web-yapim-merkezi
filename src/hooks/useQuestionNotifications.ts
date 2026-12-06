import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type QuestionNotice = { id: string; specialist_id: string; created_at: string; read_at: string | null };

export function useQuestionNotifications(specialistId?: string) {
  const qc = useQueryClient();
  const key = ["question-notifications", specialistId];
  const { data = [] } = useQuery({
    queryKey: key,
    enabled: Boolean(specialistId),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      if (!specialistId) return [];
      const { data, error } = await supabase.from("specialist_question_notifications" as never)
        .select("id,specialist_id,created_at,read_at").eq("specialist_id", specialistId)
        .order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return (data || []) as unknown as QuestionNotice[];
    },
  });
  useEffect(() => {
    if (!specialistId) return;
    const refresh = () => { void qc.invalidateQueries({ queryKey: ["question-notifications", specialistId] }); };
    const channel = supabase.channel(`question-notices-${specialistId}-${Math.random().toString(36).slice(2)}`);
    for (const event of ["INSERT", "UPDATE"] as const) {
      channel.on("postgres_changes", { event, schema: "public", table: "specialist_question_notifications", filter: `specialist_id=eq.${specialistId}` }, refresh);
    }
    channel.subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [specialistId, qc]);
  const markRead = useMutation({
    mutationFn: async (id: string) => {
      if (!specialistId) throw new Error("Uzman oturumu gerekli");
      const { error } = await (supabase as any).from("specialist_question_notifications")
        .update({ read_at: new Date().toISOString() }).eq("id", id).eq("specialist_id", specialistId).is("read_at", null);
      if (error) throw error;
    },
    onSuccess: () => { void qc.invalidateQueries({ queryKey: key }); },
  });
  return { notices: data, unread: data.filter(n => !n.read_at).length, markRead: markRead.mutate };
}