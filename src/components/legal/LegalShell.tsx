import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { ChevronRight, Printer, Download, Building2, FileText, Shield, ScrollText, ShoppingBag, UserCheck, PhoneCall, MessageSquareText, Cookie, HelpCircle, Mail } from "lucide-react";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import publication from "@/content/legal/publication.json";
import { canShowLegalCandidate } from "@/lib/legalPublication.js";
import "@/components/home/home.css";
import "@/pages/contact-page.css";
import "./legal-shell.css";

const LINKS = [
  { to: "/gizlilik-politikasi", label: "Gizlilik Sözleşmesi", Icon: Shield },
  { to: "/ziyaretci-danisan-sozlesmesi", label: "Ziyaretçi-Danışan Sözleşmesi", Icon: ScrollText },
  { to: "/mesafeli-satis-sozlesmesi", label: "Mesafeli Satış Sözleşmesi", Icon: ShoppingBag },
  { to: "/aydinlatma-metni", label: "KVKK Aydınlatma Metni", Icon: FileText },
  { to: "/acik-riza", label: "Açık Rıza Bilgilendirmesi", Icon: UserCheck },
  { to: "/cagri-merkezi-aydinlatma-metni", label: "Çağrı Merkezi Aydınlatma Metni", Icon: PhoneCall, call: true },
  { to: "/yorum-kurallari", label: "Yorum Yayınlanma Kuralları", Icon: MessageSquareText },
  { to: "/sss", label: "Sıkça Sorulan Sorular", Icon: HelpCircle },
];

const slug = (t: string) => t.toLocaleLowerCase("tr-TR").replace(/[^a-z0-9çğıöşü\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 60);

/** Yasal metinler için ortak görünüm. Metin içeriği çocuk olarak aynen gelir; yalnızca çevresi ve tipografi değişir. */
export default function LegalShell({ title, updated, children, notice }: { title: string; updated?: string | null; children: ReactNode; notice?: ReactNode }) {
  const { pathname } = useLocation();
  const docRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [toc, setToc] = useState<{ id: string; text: string }[]>([]);
  const [minutes, setMinutes] = useState(0);
  const showCall = canShowLegalCandidate(publication.documents.call, typeof window !== "undefined" ? window.location.hostname : "");
  const isNative = Capacitor.isNativePlatform();

  useEffect(() => {
    const el = docRef.current;
    if (!el) return;
    const scan = () => {
      const words = (el.innerText || "").split(/\s+/).filter(Boolean).length;
      setMinutes(Math.max(1, Math.round(words / 200)));
      const hs = Array.from(el.querySelectorAll("h2")) as HTMLElement[];
      setToc(hs.map((h, i) => { if (!h.id) h.id = slug(h.innerText) || `bolum-${i + 1}`; return { id: h.id, text: h.innerText.trim() }; }).filter((x) => x.text));
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [pathname]);

  useEffect(() => { navRef.current?.querySelector<HTMLElement>(".lg-nav-active")?.scrollIntoView({ inline: "center", block: "nearest" }); }, [pathname]);

  return (
    <div className="home-page lg-page min-h-screen">
      <div className="lg-noprint"><HorizontalNavigation /></div>
      <section className="lg-hero">
        <div className="home-container relative z-10 text-center">
          <nav className="lg-crumb lg-noprint" aria-label="Breadcrumb"><Link to="/">Anasayfa</Link><ChevronRight size={14} /><span>Yasal</span><ChevronRight size={14} /><strong>{title}</strong></nav>
          <h1 className="lg-title">{title}</h1>
          <p className="lg-meta">{updated && <>Son güncelleme: {new Date(updated).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })} · </>}Yaklaşık {minutes || 1} dakika okuma</p>
          <div className="lg-tools lg-noprint">
            <button type="button" onClick={() => window.print()}><Printer size={15} /> Yazdır</button>
            <button type="button" onClick={() => window.print()} title="Yazdırma penceresinde 'PDF olarak kaydet' seçin"><Download size={15} /> PDF indir</button>
          </div>
        </div>
      </section>

      <div className="home-container lg-layout">
        <aside className="lg-side lg-noprint">
          <p className="lg-side-title">YASAL METİNLER</p>
          <nav ref={navRef} className="lg-nav">
            {LINKS.filter((l) => !l.call || showCall).map(({ to, label, Icon }) => (
              <Link key={to} to={to} className={pathname === to ? "lg-nav-active" : ""}><span><Icon size={16} /></span>{label}</Link>
            ))}
            {!isNative && <button type="button" onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))}><span><Cookie size={16} /></span>Çerez Tercihleri</button>}
          </nav>
        </aside>

        <main className="lg-card">
          {notice}
          <div className="lg-company">
            <span className="lg-company-ic"><Building2 size={20} /></span>
            <div>
              <small>VERİ SORUMLUSU / HİZMET SAĞLAYICI</small>
              <strong>Doktorum Ol Bilgi ve Teknoloji Hizmetleri Ltd. Şti.</strong>
              <p>MERSİS: 0309075357800001 · Küçükbakkalköy Mah. Selvili Sok. No:4 İç Kapı No:20 Ataşehir/İstanbul</p>
              <p>E-posta: info@doktorumol.com.tr · KEP: doktorumol@hs01.kep.tr</p>
            </div>
          </div>
          {toc.length >= 2 && (
            <div className="lg-toc lg-noprint"><span>Bu sayfada</span>{toc.map((t) => <a key={t.id} href={`#${t.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: "smooth" }); }}>{t.text}</a>)}</div>
          )}
          <div ref={docRef} className="lg-doc">{children}</div>
        </main>
      </div>

      <section className="home-container lg-noprint">
        <div className="lg-help">
          <div><h2>Bu metinle ilgili sorunuz mu var?</h2><p>KVKK başvuruları ve sözleşmeyle ilgili talepleriniz için bize yazın.</p></div>
          <div className="flex flex-wrap gap-2">
            <a href="mailto:info@doktorumol.com.tr" className="cp-btn"><Mail size={16} /> info@doktorumol.com.tr</a>
            <span className="lg-kep">KEP: doktorumol@hs01.kep.tr</span>
          </div>
        </div>
      </section>
    </div>
  );
}
