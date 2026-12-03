import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Keeps a panel page current without a reload: refreshes on database changes
 * (when realtime is available for the table), every `intervalMs` while the tab
 * is visible, and when the tab regains focus. Calls are debounced and never overlap.
 */
export function useLiveRefresh(
  tables: string[],
  refresh: () => unknown | Promise<unknown>,
  { enabled = true, intervalMs = 15000 }: { enabled?: boolean; intervalMs?: number } = {},
) {
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;
  const key = tables.join(",");

  useEffect(() => {
    if (!enabled) return;
    let running = false;
    let queued = false;
    let debounce: number | undefined;

    const run = async () => {
      if (document.visibilityState === "hidden") return;
      if (running) { queued = true; return; }
      running = true;
      try { await refreshRef.current(); } catch { /* next tick retries */ }
      running = false;
      if (queued) { queued = false; void run(); }
    };
    const schedule = () => {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(() => void run(), 700);
    };

    const channel = supabase.channel(`live-${key}-${Math.random().toString(36).slice(2)}`);
    key.split(",").filter(Boolean).forEach((table) => {
      channel.on("postgres_changes" as any, { event: "*", schema: "public", table }, schedule);
    });
    channel.subscribe();

    const timer = window.setInterval(() => void run(), intervalMs);
    const onVisible = () => { if (document.visibilityState === "visible") schedule(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", schedule);

    return () => {
      window.clearTimeout(debounce);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", schedule);
      supabase.removeChannel(channel);
    };
  }, [key, enabled, intervalMs]);
}
