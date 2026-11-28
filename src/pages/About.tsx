import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import "@/components/home/home.css";
import "./contact-page.css";
import "./blog-detail.css";
import "./about-page.css";
import { iconUrl } from "@/components/home/media";
import { createSpecialtySlug } from "@/utils/doctorUtils";
import { BadgeCheck, CheckCircle2, AlertTriangle, Layers, MapPinned, Award } from "lucide-react";
import {
  Target,
  Eye,
  Lightbulb,
  ShieldCheck,
  Handshake,
  Users,
  CalendarCheck,
  Video,
  Stethoscope,
  HeartPulse,
  Search,
  Star,
  ArrowRight,
} from "lucide-react";

const values = [
  {
    Icon: Lightbulb,
    title: "Yenilikçilik",
    text: "Randevu, yönlendirme ve iletişim süreçlerini teknolojiyle sürekli sadeleştiriyoruz.",
  },
  {
    Icon: ShieldCheck,
    title: "Güven",
    text: "Uzman bilgilerini doğrular, danışan verilerini KVKK'ya uygun şekilde koruruz.",
  },
  {
    Icon: Eye,
    title: "Şeffaflık",
    text: "Sağlık hizmeti vermediğimizi açıkça belirtir, yönlendirme sürecini şeffaf yürütürüz.",
  },
  {
    Icon: Handshake,
    title: "Ortaklık",
    text: "Uzmanlarımızı müşteri değil iş ortağı görür, başarılarını kendi başarımız sayarız.",
  },
];

const services = [
  {
    Icon: Search,
    title: "Uzman bulma",
    text: "Branş, şehir ve online/yüz yüze tercihine göre size uygun uzmanı saniyeler içinde bulun.",
  },
  {
    Icon: CalendarCheck,
    title: "Online randevu",
    text: "Uygun saatleri görüp anında randevu oluşturun; SMS ve e-posta ile bilgilendirilin.",
  },
  {
    Icon: Video,
    title: "Online görüşme",
    text: "Şehir fark etmeksizin online danışmanlık imkanıyla uzmana evinizden ulaşın.",
  },
  {
    Icon: Star,
    title: "Değerlendirme",
    text: "Seans sonrası uzmanınızı puanlayın; deneyimler yeni danışanlara yol gösterir.",
  },
];

const specialties = [
  "Psikolog",
  "Psikolojik Danışman",
  "Aile Danışmanı",
  "Psikiyatri",
  "Diyetisyen",
  "Kadın Doğum ve Hastalıkları",
  "Cildiye",
  "Diş Hekimi",
  "Çocuk Gelişimi",
  "Dil ve Konuşma Terapisi",
  "Fizyoterapi",
];

const stats = [
  { value: "100+", label: "Kayıtlı uzman" },
  { value: "20+", label: "Branş ve uzmanlık alanı" },
  { value: "81", label: "İlden erişim (online)" },
  { value: "Her ay", label: "Danışan yönlendirme garantisi" },
];

const statIcons = [Users, Layers, MapPinned, Award];
const valueBg = ["cp-bg-blue", "cp-bg-mint", "cp-bg-peach", "cp-bg-sky"];
const offers = [
  "Her ay danışan yönlendirme garantisi",
  "SEO uyumlu, profesyonel uzman profil sayfası",
  "Randevu takvimi ve müsaitlik yönetimi",
  "Danışan portföyü, test ve seans notu yönetimi",
  "Blog yazılarıyla kişisel marka ve görünürlük desteği",
  "SMS, e-posta ve WhatsApp ile otomatik bilgilendirme",
  "Mobil uygulama üzerinden panel erişimi",
  "Değerlendirme ve yorum sistemiyle güven artışı",
];

const About = () => (
  <div className="home-page min-h-screen">
    <Helmet>
      <title>Hakkımızda | Doktorum Ol Randevu Sitesi</title>
      <meta name="description" content="Doktorum Ol; psikolog, aile danışmanı, diyetisyen ve daha birçok branşta uzmanı danışanlarla buluşturan danışan yönlendirme ve online randevu platformudur." />
      <meta name="keywords" content="hakkımızda, doktorum ol, danışan yönlendirme, online randevu, psikolog, aile danışmanı" />
      <link rel="canonical" href="https://doktorumol.com.tr/hakkimizda" />
    </Helmet>
    <HorizontalNavigation />

    <section className="ab-hero">
      <div className="home-container ab-hero-grid relative z-10">
        <div>
          <p className="cp-eyebrow">Hakkımızda</p>
          <h1 className="cp-title text-left">Doğru uzmana <span>kolayca ulaşın</span></h1>
          <p className="cp-copy mt-5 text-lg max-w-xl">Doktorum Ol, bizzat sağlık hizmeti sunmayan; doktorları, psikologları ve danışmanları danışanlarla buluşturan bir danışan yönlendirme, tanıtım ve online randevu platformudur. Amacımız sağlık ve danışmanlık süreçlerini daha erişilebilir, daha anlaşılır ve daha etkili hale getirmektir.</p>
          <div className="cp-actions mt-7">
            <Link to="/uzmanlar" className="cp-btn">Uzmanları keşfet <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/kayit-ol" className="ab-btn-outline">Uzman olarak katıl</Link>
          </div>
        </div>
        <div className="ab-orb-wrap">
          <div className="ab-orb"><img src={iconUrl} alt="" width={180} height={180} /></div>
          <div className="ab-float ab-float-1"><BadgeCheck className="h-5 w-5" /><span><strong>Onaylı uzmanlar</strong><small>Belgeleri doğrulanmış</small></span></div>
          <div className="ab-float ab-float-2"><CalendarCheck className="h-5 w-5" /><span><strong>Online randevu</strong><small>Dakikalar içinde</small></span></div>
        </div>
      </div>
    </section>

    <main className="home-container">
      <section className="ab-stats">
        {stats.map((st, k) => { const I = statIcons[k]; return (
          <div key={st.label} className="ab-stat"><span className="ab-ic"><I className="h-5 w-5" /></span><strong>{st.value}</strong><p>{st.label}</p></div>
        ); })}
      </section>

      <section className="ab-two">
        <div><p className="cp-eyebrow">Hikayemiz</p><h2 className="cp-h2">İki tarafın ihtiyacını <span>tek platformda</span> buluşturduk</h2></div>
        <div className="cp-copy text-[17px] space-y-4">
          <p>Doktorum Ol, danışanların doğru uzmanı bulmakta zorlandığını; uzmanların ise dijital görünürlük ve düzenli danışan akışı konusunda desteğe ihtiyaç duyduğunu görerek yola çıktı. Bugün psikolojiden diyetisyenliğe, aile danışmanlığından kadın doğum ve hastalıklarına kadar geniş bir branş ağında; online ve yüz yüze randevu alınabilen bir platform olarak hizmet veriyoruz.</p>
          <p>Uzmanlarımız için profesyonel profil sayfaları, randevu takvimi, danışan yönetimi ve blog ile içerik üretme imkanı sunuyoruz. Danışanlar içinse arama, karşılaştırma, randevu ve seans sonrası değerlendirme adımlarının tamamını tek bir yerde topluyoruz.</p>
        </div>
      </section>

      <section className="ab-mv">
        <div className="ab-mission"><span className="ab-ic ab-ic-white"><Target className="h-5 w-5" /></span><small>MİSYONUMUZ</small><p>İhtiyaç duyan bireyleri doğru uzmanla buluşturmak; randevu ve iletişim süreçlerini sadeleştirerek danışmanlık hizmetine erişimi kolaylaştırmak.</p></div>
        <div className="ab-vision"><span className="ab-ic ab-ic-white"><Eye className="h-5 w-5" /></span><small>VİZYONUMUZ</small><p>Türkiye'de danışan ile uzmanı buluşturan en güvenilir dijital köprü olmak; her ay binlerce doğru yönlendirmenin adresi haline gelmek.</p></div>
      </section>

      <section className="ab-section">
        <p className="cp-eyebrow text-center">Değerlerimiz</p>
        <h2 className="cp-h2 text-center">Bizi biz yapan <span>dört ilke</span></h2>
        <div className="ab-grid4">
          {values.map(({ Icon, title, text }, k) => (
            <div key={title} className={`ab-value ${valueBg[k]}`}><span className="ab-ic ab-ic-white"><Icon className="h-5 w-5" /></span><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </section>

      <section className="ab-section">
        <p className="cp-eyebrow text-center">Ne yapıyoruz?</p>
        <h2 className="cp-h2 text-center">Uzman bulmaktan <span>değerlendirmeye</span> tüm süreç</h2>
        <p className="cp-copy text-center max-w-2xl mx-auto">Danışan için doğru uzmanı bulmaktan seans sonrası değerlendirmeye kadar tüm süreci tek platformda yönetiyoruz.</p>
        <div className="ab-grid4">
          {services.map(({ Icon, title, text }, k) => (
            <div key={title} className="ab-step"><b>0{k + 1}</b><span className="ab-ic"><Icon className="h-5 w-5" /></span><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </section>

      <section className="ab-offer">
        <div className="ab-offer-left">
          <img src={iconUrl} alt="" width={110} height={110} className="ab-tilt" />
          <p className="cp-eyebrow">Uzmanlar için</p>
          <h2 className="cp-h2">Uzmanlarımıza <span>sunduklarımız</span></h2>
          <Link to="/kayit-linki" className="cp-btn">Paketleri incele <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="ab-offer-grid">{offers.map((o) => <div key={o}><CheckCircle2 className="h-5 w-5" /> {o}</div>)}</div>
      </section>

      <section className="ab-section">
        <h2 className="cp-h2 text-center">Uzmanlık <span>alanlarımız</span></h2>
        <p className="cp-copy text-center">Online ve yüz yüze randevu alabileceğiniz branşlardan bazıları:</p>
        <div className="ab-pills">{specialties.map((sp) => <Link key={sp} to={`/uzmanlik/${createSpecialtySlug(sp)}`}><Stethoscope className="h-4 w-4" /> {sp}</Link>)}</div>
      </section>

      <section className="ab-two ab-goal">
        <div><span className="ab-ic"><HeartPulse className="h-5 w-5" /></span><h2 className="cp-h2">Neyi hedefliyoruz?</h2><p className="ab-goal-text">Danışmanlık ve sağlık alanındaki profesyonellerin daha geniş kitlelere ulaşmasını; danışanların ise ihtiyaçlarına uygun, güvenilir uzmanlara kolayca erişmesini amaçlıyoruz. Doktorum Ol; daha bilinçli, erişilebilir ve verimli bir sağlık iletişiminin kapılarını aralayan bir danışan yönlendirme platformudur.</p></div>
        <div className="ab-warn"><AlertTriangle className="h-6 w-6 flex-none" /><p><strong>Önemli not:</strong> Doktorum Ol bir sağlık kuruluşu değildir ve tıbbi teşhis, tedavi veya danışmanlık hizmeti sunmaz. Platform üzerindeki tüm hizmetler, ilgili alanda yetkin bağımsız uzmanlar tarafından verilir. Acil durumlarda lütfen 112'yi arayın.</p></div>
      </section>

      <section className="ab-cta">
        <span className="bd-cta-ic"><img src={iconUrl} alt="" /></span>
        <h2>Size uygun uzmanı bulmaya hazır mısınız?</h2>
        <p>Branşınızı seçin, uygun saati belirleyin ve randevunuzu dakikalar içinde oluşturun.</p>
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          <Link to="/uzmanlar" className="bd-cta-btn">Randevu al <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/iletisim" className="ab-cta-ghost">Bize ulaşın</Link>
        </div>
      </section>
    </main>
  </div>
);

export default About;
