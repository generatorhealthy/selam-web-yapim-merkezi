import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BadgeCheck, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { createSpecialtySlug } from "@/utils/doctorUtils";
import { pickRandomItems } from "./randomSelection";
import { thumbUrl } from "./media";

type Expert = { href: string; name: string; specialty: string; detail: string; photo: string; initials: string; tone: keyof typeof toneClasses };
const TONES = ["blue", "mint", "sky", "peach"] as const;

const toneClasses = { blue: "bg-home-blue", mint: "bg-home-mint", sky: "bg-home-sky", peach: "bg-home-peach" } as const;

export default function FeaturedExperts() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [brokenPhotos, setBrokenPhotos] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const selectExpert = (index: number) => {
    const track = trackRef.current;
    const card = track?.children.item(index);
    setSelected(index);
    if (track && card instanceof HTMLElement && track.scrollWidth > track.clientWidth) {
      track.scrollTo({
        left: card.offsetLeft - (track.clientWidth - card.clientWidth) / 2,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
  };

  useEffect(() => {
    let active = true;
    void supabase.rpc("get_public_specialists").then(({ data, error }) => {
      if (!active || error || !Array.isArray(data)) return;
      const pool = (data as any[]).filter((s) => s.slug && s.name && s.specialty);
      const withPhoto = pool.filter((s) => s.profile_picture);
      const picked = pickRandomItems(withPhoto.length >= 4 ? withPhoto : pool, 4);
      setExperts(picked.map((s, i) => {
        const types = [s.online_consultation ? "Online" : "", s.face_to_face_consultation !== false ? "Yüz yüze" : ""].filter(Boolean).join(" · ");
        return {
          href: `/${createSpecialtySlug(s.specialty)}/${s.slug}`,
          name: String(s.name).trim(),
          specialty: s.specialty,
          detail: [s.city, types].filter(Boolean).join(" · "),
          photo: s.profile_picture || "",
          initials: String(s.name).split(/\s+/).filter((w: string) => !w.endsWith(".")).map((w: string) => w[0]).slice(0, 2).join("").toLocaleUpperCase("tr-TR"),
          tone: TONES[i % TONES.length],
        };
      }));
    });
    return () => { active = false; };
  }, []);

  return (
    <section className="home-featured py-16 md:py-24" aria-labelledby="featured-experts-title">
      <div className="home-container home-featured-layout">
        <div className="home-featured-intro">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-home-copy">Sizin için seçtik</p>
          <h2 id="featured-experts-title" className="home-featured-title">İyi hissetmek,<br />doğru kişiyle<br />başlar.</h2>
          <p className="mt-5 text-base leading-7 text-home-copy">Doğru destekle iyi hissetmek de mümkün.</p>
          <Button asChild className="home-button home-button-primary mt-7 h-auto">
            <Link to="/uzmanlar">Uzmanları keşfet <ArrowUpRight size={17} /></Link>
          </Button>
        </div>
        <div className="home-featured-carousel" role="region" aria-label="Öne çıkan dört uzman" aria-roledescription="karusel">
        <div ref={trackRef} className="home-featured-track" onScroll={() => {
          const track = trackRef.current;
          if (!track || track.scrollWidth <= track.clientWidth) return;
          const center = track.scrollLeft + track.clientWidth / 2;
          let closest = 0;
          let distance = Infinity;
          Array.from(track.children).forEach((card, index) => {
            if (!(card instanceof HTMLElement)) return;
            const current = Math.abs(card.offsetLeft + card.clientWidth / 2 - center);
            if (current < distance) { distance = current; closest = index; }
          });
          setSelected(closest);
        }}>
          {experts.length === 0 && [0, 1, 2, 3].map((i) => <div key={i} className="home-featured-skeleton animate-pulse bg-home-page" />)}
          {experts.map((expert, index) => {
            const photo = expert.photo;
            const showPhoto = photo && !brokenPhotos[expert.href];

            return (
              <Link key={expert.href} to={expert.href} className={`home-featured-card group ${selected === index ? "home-featured-card-active" : ""}`} aria-label={`${expert.name}, ${expert.specialty}, profili gör`}>
                <div className={`home-featured-photo ${toneClasses[expert.tone]}`}>
                    {showPhoto ? (
                      <img
                        src={thumbUrl(photo, 640)}
                        alt={`${expert.name} profil fotoğrafı`}
                        width="400"
                        height="480"
                        loading="lazy"
                        className="h-full w-full object-cover object-[center_20%]"
                        onError={() => setBrokenPhotos((current) => ({ ...current, [expert.href]: true }))}
                      />
                    ) : <span className="text-5xl font-bold text-home-brand">{expert.initials}</span>}
                  <span className="home-featured-profile-arrow"><ArrowUpRight size={18} /></span>
                </div>
                <div className="home-featured-card-body">
                  <h3 className="home-featured-name">{expert.name}</h3>
                  <p className="mt-1 text-sm leading-5 text-home-copy">{expert.specialty}</p>
                  <div className="mt-3 flex items-start gap-1.5">
                    {expert.detail && <p className="home-featured-detail"><MapPin size={12} className="mt-0.5 shrink-0" />{expert.detail}</p>}
                    <BadgeCheck size={16} className="mt-1 shrink-0 fill-home-brand text-primary-foreground" />
                  </div>
                  <span className="mt-auto flex items-center justify-between gap-2 pt-5 text-sm font-semibold text-home-ink">Profili gör <ArrowUpRight size={16} className="shrink-0 text-home-brand" /></span>
                </div>
              </Link>
            );
          })}
        </div>
        {experts.length > 0 && <div className="home-featured-controls">
          <Button variant="outline" size="icon" className="home-featured-nav" aria-label="Önceki uzman" title="Önceki uzman" onClick={() => selectExpert((selected - 1 + experts.length) % experts.length)}><ChevronLeft /></Button>
          <div className="flex items-center gap-1">
            {experts.map((expert, index) => <Button key={expert.href} variant="ghost" size="icon" className="home-featured-dot-button" aria-label={`${index + 1}. uzmanı göster`} aria-pressed={selected === index} onClick={() => selectExpert(index)}><span className={`home-featured-dot ${selected === index ? "home-featured-dot-active" : ""}`} /></Button>)}
          </div>
          <Button variant="outline" size="icon" className="home-featured-nav" aria-label="Sonraki uzman" title="Sonraki uzman" onClick={() => selectExpert((selected + 1) % experts.length)}><ChevronRight /></Button>
        </div>}
        </div>
      </div>
    </section>
  );
}
