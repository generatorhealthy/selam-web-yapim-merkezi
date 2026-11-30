import { Helmet } from "react-helmet-async";
import { useMemo, useState } from "react";
import { Search, ChevronDown, LayoutGrid, CreditCard, Users, UserCog, Monitor, Phone, MessageCircle, Mail } from "lucide-react";
import "@/components/home/home.css";
import "./contact-page.css";
import "./blog-page.css";
import "./about-page.css";
import "./faq-page.css";
import { iconUrl } from "@/components/home/media";
import { Link } from "react-router-dom";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";

const faqs = [
  {
    q: "Üyelik paketinizin süresi ve ödeme koşulları nelerdir?",
    a: "Platformumuzda sunulan üyelik paketi, 12 ay taahhütlü olarak yapılandırılmıştır. Uzmanlarımız ödemelerini aylık dönemler hâlinde gerçekleştirir; ancak üyelik, toplamda 12 aylık bir taahhüt sürecini kapsamaktadır. Bu yapı, uzmanlarımıza ödeme kolaylığı sağlarken, sürdürülebilir bir hizmet planlaması yapmamıza da olanak tanımaktadır.",
  },
  {
    q: "Danışan yönlendirme ve kazanç konusunda garanti sunuyor musunuz?",
    a: "Platformumuz, uzmanlarımıza danışan yönlendirme garantisi sunmaktadır. Sosyal medya, Google ve diğer dijital mecralar üzerinden bizlere ulaşan danışanlar, uzmanlık alanlarına uygun şekilde uzmanlarımıza yönlendirilmektedir. Ancak yönlendirilen danışanların mutlaka danışmanlık hizmeti satın alacağına veya bu yönlendirmelerden belirli bir gelir elde edileceğine dair herhangi bir kazanç garantisi tarafımızca verilmemektedir. Özetle: danışan yönlendirme garantisi tarafımızca sağlanmakta, kazanç garantisi ise verilmemektedir.",
  },
  {
    q: "Profilime giriş yapamıyorum, nasıl bir yol izlemeliyim?",
    a: "Profiline giriş yapmakta güçlük yaşayan uzmanlarımız, müşteri destek ekibimizle iletişime geçerek hızlı bir şekilde yardım alabilir. Şifresini unutan uzmanlarımız ise giriş ekranında yer alan “Şifremi Unuttum” seçeneği aracılığıyla e-posta adreslerine iletilen bağlantı üzerinden yeni bir şifre oluşturup hesaplarına güvenle erişim sağlayabilir.",
  },
  {
    q: "Doktorumol.com.tr bir sağlık kuruluşu mudur?",
    a: "Doktorumol.com.tr bir sağlık kuruluşu değildir. Platformumuz; uzmanları ve danışanları aynı çatı altında buluşturan, dijital tanıtım ve yönlendirme hizmeti sunan bir reklam ve aracılık platformudur. Sunulan tüm sağlık ve danışmanlık hizmetleri, ilgili uzmanların kendi mesleki sorumlulukları çerçevesinde verilmektedir.",
  },
  {
    q: "Profil bilgilerimi nasıl sildirebilirim?",
    a: "Profil bilgilerinizin sistemimizden kaldırılması ve üyeliğinizin sonlandırılması için müşteri destek ekibimize yazılı olarak başvuruda bulunmanız yeterlidir. Talebinizin alınmasının ardından üyeliğiniz en kısa sürede kapatılarak kişisel verileriniz, KVKK kapsamındaki yükümlülüklerimiz çerçevesinde sistemimizden silinir.",
  },
  {
    q: "Kampanyalı paket fiyatları neden zaman zaman değişiklik gösteriyor?",
    a: "Kampanyalı paket fiyatlarımız; dönemsel kampanyalar, pazar koşulları ve hizmet kapsamındaki güncellemeler doğrultusunda zaman zaman değişiklik gösterebilmektedir. Daha önceki bir görüşmede tarafınıza farklı bir fiyat iletilmiş olsa dahi, üyelik işleminin gerçekleştirildiği tarihte geçerli olan güncel fiyat esas alınmaktadır. Bu nedenle tüm üyelik işlemleri, başvuru anında size iletilen güncel fiyat üzerinden tamamlanmaktadır.",
  },
  {
    q: "Aylık olarak kaç danışan yönlendirmesi yapılmaktadır?",
    a: "Platformumuz, uzmanlarımıza düzenli olarak danışan yönlendirmesi sağlamaktadır. Ancak yönlendirilen danışan sayısı; sezonluk yoğunluk, uzmanlık alanı, hizmet bölgesi ve kampanya dönemleri gibi pek çok değişkene bağlı olarak aydan aya farklılık gösterebilmektedir. Bu nedenle her ay için sabit bir danışan sayısı taahhüt edilmemekte; yönlendirmeler, mevcut talep doğrultusunda en uygun şekilde planlanmaktadır.",
  },
  {
    q: "Üyeliğimi ücretsiz olarak iptal edebilir miyim?",
    a: "Üyelik iptal süreci, ilgili ay içerisinde tarafınıza danışan yönlendirmesi yapılıp yapılmadığına bağlı olarak değerlendirilmektedir. İlgili ay içerisinde herhangi bir danışan yönlendirmesi yapılmamış ise üyeliğiniz ücretsiz olarak iptal edilebilmektedir. Ancak tarafınıza danışan yönlendirmesi yapılmış ve danışan sizinle iletişime geçtikten sonra herhangi bir nedenle hizmet almaktan vazgeçmiş ise, platformumuz danışan yönlendirme yükümlülüğünü yerine getirmiş kabul edildiğinden ücretsiz iptal hakkı uygulanamamaktadır.",
  },
  { q: "Expert OS ile Expert OS Plus arasındaki fark nedir?", a: "Expert OS; profil yönetimi, online randevu sistemi, danışan yönetimi ve yapay zekâ destekli içerik araçlarını içerir. Expert OS Plus bunlara ek olarak size özel profesyonel web sitesi, alan adı yönetimi ve web yazılım altyapısı sunar.", cat: "Üyelik & Ödeme" },
  { q: "Paket fiyatlarına KDV dahil mi?", a: "Evet. Sayfada görünen aylık paket fiyatlarına KDV dahildir.", cat: "Üyelik & Ödeme" },
  { q: "Hangi ödeme yöntemlerini kullanabilirim?", a: "Kredi kartı veya banka havalesi ile ödeme yapabilirsiniz. Kredi kartı ödemeleri Garanti BBVA güvenli ödeme sayfası üzerinden alınır.", cat: "Üyelik & Ödeme" },
  { q: "Kredi kartı bilgilerim sizde saklanıyor mu?", a: "Hayır. Kart bilgileriniz Doktorum Ol sunucularına ulaşmaz; tüm işlem Garanti BBVA'nın güvenli ödeme sayfasında gerçekleşir.", cat: "Üyelik & Ödeme" },
  { q: "Aylık ödemeler kartımdan otomatik mi çekilir?", a: "Evet. Kredi kartı ile ödemeyi seçtiğinizde, 12 aylık üyelik süresi boyunca aylık ücret kartınızdan otomatik olarak tahsil edilir.", cat: "Üyelik & Ödeme" },
  { q: "Banka havalesiyle ödeme nasıl yapılır?", a: "Ödemenizi DOKTORUM OL BİLGİ VE TEKNOLOJİ HİZMETLERİ adına TR95 0004 6007 2188 8000 3848 15 IBAN numarasına gönderip dekontu bize iletmeniz yeterlidir.", cat: "Üyelik & Ödeme" },
  { q: "Banka havalesinden kredi kartına geçebilir miyim?", a: "Evet. Uzman panelindeki \"Aboneliğim\" bölümünden \"Kredi Kartına Geç\" seçeneğiyle geçiş yapabilirsiniz; kalan aylarınız kartınızdan otomatik tahsil edilir.", cat: "Üyelik & Ödeme" },
  { q: "Kartımı değiştirmek istiyorum, ne yapmalıyım?", a: "Uzman panelinizdeki \"Aboneliğim\" bölümünden kart bilgilerinizi güncelleyebilirsiniz.", cat: "Üyelik & Ödeme" },
  { q: "Kartımdan ödeme çekilemezse ne olur?", a: "Size SMS ile bilgi verilir ve panelinizde uyarı görünür. Kartınızı güncelleyebilir ya da ödemenizi banka havalesi ile yapabilirsiniz.", cat: "Üyelik & Ödeme" },
  { q: "Fatura bilgilerimi nasıl girerim, kurumsal fatura alabilir miyim?", a: "Ödeme sayfasında bireysel veya kurumsal fatura seçebilirsiniz. Kurumsal fatura için firma adı, vergi numarası ve vergi dairesi bilgilerinizi girmeniz yeterlidir.", cat: "Üyelik & Ödeme" },
  { q: "Faturam ne zaman ve nasıl gönderilir?", a: "Ödemeniz onaylandıktan sonra e-faturanız kayıtlı e-posta adresinize gönderilir.", cat: "Üyelik & Ödeme" },
  { q: "12 ay sonunda üyeliğim nasıl yenilenir?", a: "Üyeliğiniz sözleşmenizde belirtilen koşullara göre yenilenir. Yenileme tutarı sözleşmedeki güncelleme maddesine göre belirlenir ve yenileme öncesinde tarafınıza bilgi verilir.", cat: "Üyelik & Ödeme" },
  { q: "Davet linkiyle meslektaşımı davet edersem ne kazanırım?", a: "Davet linkinizle kayıt olan her meslektaşınız için üyeliğinize +2 ay eklenir.", cat: "Üyelik & Ödeme" },
  { q: "Davet kodumu nereden bulabilirim?", a: "Size özel davet kodunuz ve linkiniz uzman panelinizde yer alır. Kod, ödeme sayfasındaki \"Davet kodu ekle\" alanına da girilebilir.", cat: "Üyelik & Ödeme" },
  { q: "Danışanlar bana nasıl ulaşıyor?", a: "Danışanlar profilinizi inceleyerek online randevu formu üzerinden talep oluşturur. Talepler kısa bir ön kontrolden sonra size iletilir.", cat: "Danışan Yönlendirme" },
  { q: "Randevu talebi geldiğinde nasıl haberdar olurum?", a: "Yeni talepler için SMS ve e-posta ile bilgilendirilirsiniz; talepleri uzman panelinizden de takip edebilirsiniz.", cat: "Danışan Yönlendirme" },
  { q: "Online ve yüz yüze görüşmeyi birlikte sunabilir miyim?", a: "Evet. Profilinizde iki görüşme türünü de açabilirsiniz; danışanlar size uygun olanı seçerek randevu talep eder.", cat: "Danışan Yönlendirme" },
  { q: "Danışan ücretini kim belirler, platform komisyon alıyor mu?", a: "Seans ücretinizi siz belirlersiniz ve ödemeyi danışandan siz alırsınız. Platform seanslarınızdan komisyon almaz.", cat: "Danışan Yönlendirme" },
  { q: "Hangi şehirlerden danışan gelir?", a: "Yüz yüze görüşmelerde profilinizde belirttiğiniz şehirden, online görüşmelerde ise Türkiye'nin her yerinden danışanlar size ulaşabilir.", cat: "Danışan Yönlendirme" },
  { q: "Kayıt olduktan sonra profilim ne zaman yayına alınır?", a: "Paket satın alımınızın ardından ekibimiz sizinle iletişime geçer; bilgileriniz kontrol edildikten sonra profiliniz yayına alınır.", cat: "Hesap & Profil" },
  { q: "Profilime video ekleyebilir miyim?", a: "Evet. Uzman panelinizden tanıtım videonuzu yükleyebilirsiniz; video onaylandıktan sonra profilinizde görünür.", cat: "Hesap & Profil" },
  { q: "Profil gücü nedir, nasıl yükseltirim?", a: "Profil gücü, profilinizin ne kadar eksiksiz olduğunu gösterir. Fotoğraf, özgeçmiş, eğitim bilgileri, çalışma saatleri ve video ekleyerek artırabilirsiniz.", cat: "Hesap & Profil" },
  { q: "Çalışma saatlerimi ve müsaitliğimi nasıl güncellerim?", a: "Uzman panelindeki profil düzenleme bölümünden çalışma gün ve saatlerinizi istediğiniz zaman değiştirebilirsiniz.", cat: "Hesap & Profil" },
  { q: "Blog yazısı yayınlayabilir miyim?", a: "Evet. Panelinizden blog yazısı ekleyebilir veya yapay zekâ destekli içerik aracını kullanabilirsiniz; yazılar inceleme sonrası yayınlanır.", cat: "Hesap & Profil" },
  { q: "Şifremi unuttum, ne yapmalıyım?", a: "Giriş sayfasındaki \"Şifremi unuttum\" bağlantısıyla şifrenizi sıfırlayabilir veya telefonunuza gelen SMS koduyla giriş yapabilirsiniz.", cat: "Hesap & Profil" },
  { q: "Mobil uygulamanız var mı?", a: "Evet. Doktorum Ol uygulamasını App Store ve Google Play'den indirerek panelinize telefonunuzdan ulaşabilirsiniz.", cat: "Hesap & Profil" },
  { q: "Hangi uzmanlık alanları platformda yer alabilir?", a: "Psikolog, klinik psikolog, psikolojik danışman, aile danışmanı, diyetisyen, psikiyatrist ve diğer sağlık uzmanları platforma katılabilir.", cat: "Platform" },
  { q: "Kayıt olmak için hangi belgeler gerekiyor?", a: "Başvuru sırasında diploma ve mesleğinizi gösteren belgeler istenebilir; eksik belge olması durumunda ekibimiz sizinle iletişime geçer.", cat: "Platform" },
  { q: "Kişisel verilerim nasıl korunuyor?", a: "Verileriniz KVKK kapsamında işlenir ve güvenli altyapıda saklanır. Ayrıntılar Aydınlatma Metni'nde yer alır.", cat: "Platform" },
  { q: "Destek ekibine nasıl ulaşabilirim?", a: "Pazartesi–Cumartesi 10:00–18:00 saatleri arasında telefon, WhatsApp veya iletişim formu üzerinden bize ulaşabilirsiniz.", cat: "Platform" },
];

const CATS = [
  { name: "Tümü", Icon: LayoutGrid },
  { name: "Üyelik & Ödeme", Icon: CreditCard },
  { name: "Danışan Yönlendirme", Icon: Users },
  { name: "Hesap & Profil", Icon: UserCog },
  { name: "Platform", Icon: Monitor },
];
const FAQ_CATS = ["Üyelik & Ödeme", "Danışan Yönlendirme", "Hesap & Profil", "Platform", "Hesap & Profil", "Üyelik & Ödeme", "Danışan Yönlendirme", "Üyelik & Ödeme"];

const SSS = () => {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Tümü");
  const [open, setOpen] = useState(0);
  const items = useMemo(() => faqs.map((f, i) => ({ ...f, n: i + 1, cat: (f as { cat?: string }).cat ?? FAQ_CATS[i] })), []);
  const term = q.toLocaleLowerCase("tr-TR");
  const shown = items.filter((f) => (cat === "Tümü" || f.cat === cat) && (!term || (f.q + " " + f.a).toLocaleLowerCase("tr-TR").includes(term)));
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };

  return (
    <div className="home-page min-h-screen">
      <Helmet>
        <title>Sıkça Sorulan Sorular (SSS) | Doktorumol</title>
        <meta name="description" content="Doktorumol paketleri, danışan yönlendirme, üyelik iptali, profil yönetimi ve daha fazlası hakkında sıkça sorulan soruların cevaplarını bulun." />
        <link rel="canonical" href="https://doktorumol.com.tr/sss" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <HorizontalNavigation />

      <section className="cp-hero">
        <div className="home-container relative z-10 text-center">
          <p className="cp-eyebrow">Yardım merkezi</p>
          <h1 className="cp-title">Sıkça sorulan <span>sorular</span></h1>
          <p className="cp-lead">Paketlerimiz, danışan yönlendirmesi, üyelik ve ödeme süreçleri hakkında merak edilenleri sizin için derledik.</p>
          <form className="bp-search" role="search" onSubmit={(e) => e.preventDefault()}>
            <Search className="h-5 w-5" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Sorunuzu yazın..." aria-label="Sorunuzu yazın" />
            <button type="submit" className="bp-btn">Ara</button>
          </form>
        </div>
      </section>

      <main className="home-container fq-layout">
        <aside className="fq-cats">
          {CATS.map(({ name, Icon }) => {
            const count = name === "Tümü" ? items.length : items.filter((f) => f.cat === name).length;
            return (
              <button key={name} type="button" aria-pressed={cat === name} onClick={() => { setCat(name); setOpen(-1); }} className={`fq-cat ${cat === name ? "fq-cat-active" : ""}`}>
                <span className="fq-cat-ic"><Icon className="h-4 w-4" /></span><span className="flex-1 text-left">{name}</span><span className="fq-count">{count}</span>
              </button>
            );
          })}
        </aside>
        <div className="fq-list">
          {shown.length === 0 && <p className="cp-copy text-center py-10">Aramanıza uygun soru bulunamadı.</p>}
          {shown.map((f) => {
            const isOpen = open === f.n - 1;
            return (
              <div key={f.n} className={`fq-item ${isOpen ? "fq-open" : ""}`}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : f.n - 1)}>
                  <span className="fq-num">{String(f.n).padStart(2, "0")}</span>
                  <span className="flex-1 text-left"><small>{f.cat}</small><strong>{f.q}</strong></span>
                  <span className="fq-arrow"><ChevronDown className="h-5 w-5" /></span>
                </button>
                {isOpen && <p className="fq-answer">{f.a}</p>}
              </div>
            );
          })}
        </div>
      </main>

      <section className="home-container">
        <div className="bp-news fq-help">
          <img src={iconUrl} alt="" />
          <div className="flex-1"><h2>Sorunuz hâlâ <span>cevapsız</span> mı?</h2><p>Destek ekibimiz size yardımcı olmaktan memnuniyet duyar. Bize telefon, WhatsApp veya e-posta ile ulaşın.</p></div>
          <div className="fq-help-btns">
            <a href="tel:05308232275" className="cp-btn"><Phone className="h-4 w-4" /> Bizi arayın</a>
            <a href="https://wa.me/905308232275" target="_blank" rel="noopener noreferrer" className="cp-btn cp-btn-wa"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
            <a href="mailto:info@doktorumol.com.tr" className="ab-btn-outline"><Mail className="h-4 w-4 mr-1" /> E-posta</a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SSS;
