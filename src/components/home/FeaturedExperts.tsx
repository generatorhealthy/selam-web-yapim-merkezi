import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BadgeCheck, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { createSpecialtySlug } from "@/utils/doctorUtils";
import { pickRandomItems } from "./randomSelection";
import { expertBioPreview } from "@/lib/expertBioPreview";
import { thumbUrl } from "./media";

type Expert = { href: string; name: string; specialty: string; detail: string; bio: string; photo: string; initials: string; tone: keyof typeof toneClasses };
const TONES = ["blue", "mint", "sky", "peach"] as const;

const toneClasses = { blue: "bg-home-blue", mint: "bg-home-mint", sky: "bg-home-sky", peach: "bg-home-peach" } as const;

export default function FeaturedExperts() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [brokenPhotos, setBrokenPhotos] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    void supabase.rpc("get_public_specialists").then(({ data, error }) => {
      if (!active || error || !Array.isArray(data)) return;
      const pool = (data as any[]).filter((s) => s.slug && s.name && s.specialty);
      const withPhoto = pool.filter((s) => s.profile_picture);
      const picked = pickRandomItems(withPhoto.length >= 4 ? withPhoto : pool, 4);
      setExperts(picked.map((s, i) => {
        const types = [s.online_consultation ? "Online" : "", s.face_to_face_consultation !== false ? "Yüz yüze" : ""].filter(Boolean).join(" · ");
        const biography = new DOMParser().parseFromString(String(s.bio || ""), "text/html");
        biography.querySelectorAll("script, style").forEach((node) => node.remove());
        biography.querySelectorAll("p, br, li, div").forEach((node) => node.append(" "));
        return {
          href: `/${createSpecialtySlug(s.specialty)}/${s.slug}`,
          name: String(s.name).trim(),
          specialty: s.specialty,
          detail: [s.city, types].filter(Boolean).join(" · "),
          bio: expertBioPreview(biography.body.textContent || ""),
          photo: s.profile_picture || "",
          initials: String(s.name).split(/\s+/).filter((w: string) => !w.endsWith(".")).map((w: string) => w[0]).slice(0, 2).join("").toLocaleUpperCase("tr-TR"),
          tone: TONES[i % TONES.length],
        };
      }));
    });
    return () => { active = false; };
  }, []);

  return (
    <section className="py-16 md:py-24">
      <div className="home-container">
        <div className="flex items-end justify-between gap-4">
          <h2 className="home-section-title">Öne çıkan <span className="text-home-brand">uzmanlar</span></h2>
          <Link to="/uzmanlar" className="home-button home-button-outline home-button-small shrink-0">Tüm uzmanlar <ArrowUpRight size={16} /></Link>
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {experts.length === 0 && [0, 1, 2, 3].map((i) => <div key={i} className="h-[330px] animate-pulse rounded-[26px] bg-home-page" />)}
          {experts.map((expert) => {
            const photo = expert.photo;
            const showPhoto = photo && !brokenPhotos[expert.href];

            return (
              <Link key={expert.href} to={expert.href} className="group flex min-w-0 flex-col rounded-[26px] border border-home-line bg-background p-5 transition-all hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-start justify-between">
                  <span className={`home-expert-initials ${toneClasses[expert.tone]}`}>
                    {showPhoto ? (
                      <img
                        src={thumbUrl(photo, 160)}
                        alt={`${expert.name} profil fotoğrafı`}
                        width="62"
                        height="68"
                        loading="lazy"
                        className="h-full w-full rounded-[inherit] object-cover object-[center_20%]"
                        onError={() => setBrokenPhotos((current) => ({ ...current, [expert.href]: true }))}
                      />
                    ) : expert.initials}
                  </span>
                  <ArrowUpRight size={18} className="text-home-brand transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <h3 className="mt-5 flex items-start gap-1.5 text-base font-bold leading-6 text-home-ink">{expert.name}<BadgeCheck size={16} className="mt-1 shrink-0 fill-home-brand text-primary-foreground" /></h3>
                <p className="mt-1 text-xs font-semibold text-home-brand">{expert.specialty}</p>
                <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-5 text-home-copy"><MapPin size={13} className="mt-0.5 shrink-0" />{expert.detail}</p>
                {expert.bio && <p className="mb-5 mt-4 break-words text-sm leading-6 text-home-copy">{expert.bio}</p>}
                <span className="mt-auto flex items-center justify-between gap-2 border-t border-home-line pt-4 text-xs font-semibold text-home-brand">Profili incele <ArrowUpRight size={16} className="shrink-0" /></span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
