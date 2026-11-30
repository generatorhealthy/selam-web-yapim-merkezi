import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/** Uzmanın kendi profil videolarından reddedilmemiş olanların sayısı. */
export function useProfileVideoCount(specialistId?: string) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!specialistId) return;
    let alive = true;
    const load = () => supabase.functions.invoke("profile-videos", { body: { action: "mine", specialistId } }).then(({ data }) => {
      if (!alive) return;
      const videos = (data?.videos || []) as { moderation_status?: string }[];
      setCount(videos.filter(v => v.moderation_status !== "rejected").length);
    });
    void load();
    window.addEventListener("profile-videos-changed", load);
    return () => { alive = false; window.removeEventListener("profile-videos-changed", load); };
  }, [specialistId]);
  return count;
}
