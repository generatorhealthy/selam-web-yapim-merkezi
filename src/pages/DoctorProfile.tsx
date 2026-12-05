import AskSpecialistQuestion from "@/components/questions/AskSpecialistQuestion";
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Calendar, Star, Phone, MessageCircle, GraduationCap, CheckCircle, Award, FileText, Share2, Quote, ChevronDown, ArrowUpRight, ShieldCheck, BookOpen } from "lucide-react";
import "@/components/home/home.css";
import "./blog-page.css";
import "./contact-page.css";
import "./doctor-profile.css";
import { iconUrl } from "@/components/home/media";
import { createSpecialtySlug } from "@/utils/doctorUtils";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import ReviewForm from "@/components/ReviewForm";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import Footer from "@/components/Footer";
import GoogleMap from "@/components/GoogleMap";
import RecentlyViewedSpecialists, { addToRecentlyViewed } from "@/components/RecentlyViewedSpecialists";
import WhatsAppContactDialog from "@/components/WhatsAppContactDialog";
import { InterestsDisplay } from "@/components/InterestsSelector";
import ProfileVideos from '@/components/ProfileVideos';

interface Specialist {
  id: string;
  name: string;
  specialty: string;
  hospital?: string;
  city: string;
  experience?: number;
  rating?: number;
  reviews_count?: number;
  bio?: string;
  education?: string;
  university?: string;
  certifications?: string;
  profile_picture?: string;
  consultation_type?: string;
  working_hours_start?: string;
  working_hours_end?: string;
  available_days?: string[];
  address?: string;
  phone?: string;
  email?: string;
  online_consultation?: boolean;
  face_to_face_consultation?: boolean;
  faq?: string;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  slug?: string;
  interests?: string[];
}

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  published_at: string;
  featured_image?: string;
  slug: string;
  seo_title?: string;
  seo_description?: string;
  keywords?: string;
  word_count?: number;
  author_name?: string;
  author_id?: string;
}

interface Review {
  id: string;
  reviewer_name?: string;
  reviewer_display_name?: string;
  rating: number;
  comment: string;
  created_at: string;
  specialist_name?: string;
  specialist_specialty?: string;
}

const DoctorProfile = () => {
  const { specialtySlug, doctorName } = useParams();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [specialist, setSpecialist] = useState<Specialist | null>(null);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [blogLoading, setBlogLoading] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [bookingClosed, setBookingClosed] = useState(false);

  useEffect(() => {
    console.log('DoctorProfile mounted, specialtySlug:', specialtySlug, 'doctorName:', doctorName);
    if (specialtySlug && doctorName) {
      fetchSpecialist();
    }
  }, [specialtySlug, doctorName]);

  const fetchSpecialist = async () => {
    try {
      setLoading(true);
      console.log('Fetching specialist for:', doctorName, 'in specialty:', specialtySlug);
      
      // Query via RPC for permanent URLs (bypasses RLS safely)
      const { data: foundSpecialists, error: slugError } = await supabase
        .rpc('get_public_specialist_by_slug', { p_slug: doctorName });

      const foundSpecialist = foundSpecialists?.[0] || null;

      if (slugError) {
        console.error('Error fetching specialist by slug:', slugError);
        throw slugError;
      }

      console.log('Found specialist by slug match:', foundSpecialist);

      if (!foundSpecialist) {
        // Fallback: URL may be missing the numeric suffix (e.g. /yesim-demir vs /yesim-demir-1)
        const { data: resolved } = await supabase
          .rpc('resolve_specialist_slug', { p_slug: doctorName });
        const match = Array.isArray(resolved) ? resolved[0] : resolved;
        if (match?.slug && match.slug !== doctorName) {
          navigate(`/${createSpecialtySlug(match.specialty || '')}/${match.slug}`, { replace: true });
          return;
        }
        console.log('No specialist found with both matching doctor and specialty slugs');
        setSpecialist(null);
        return;
      }


      console.log('Setting specialist data:', foundSpecialist);
      setSpecialist(foundSpecialist);
      supabase.rpc('is_specialist_booking_closed' as any, { p_specialist_id: foundSpecialist.id })
        .then(({ data }) => setBookingClosed(data === true));
      
      // Track recently viewed
      addToRecentlyViewed({
        id: foundSpecialist.id,
        name: foundSpecialist.name,
        specialty: foundSpecialist.specialty,
        profile_picture: foundSpecialist.profile_picture,
        city: foundSpecialist.city,
        slug: foundSpecialist.slug,
      });
      
      // Fetch blog posts and reviews for this specialist
      if (foundSpecialist?.id) {
        fetchBlogPosts(foundSpecialist.id, foundSpecialist.user_id, foundSpecialist.name);
        fetchReviews(foundSpecialist.id);
      }
      
    } catch (error) {
      console.error('Beklenmeyen hata:', error);
      toast({
        title: "Hata",
        description: "Beklenmeyen bir hata oluştu.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchBlogPosts = async (specialistId: string, userId?: string, specialistName?: string) => {
    try {
      setBlogLoading(true);
      console.log('Fetching blog posts for specialist:', specialistId);
      console.log('Specialist user_id:', userId);
      console.log('Specialist name:', specialistName);
      
      let blogData = null;
      
      // First approach: Try to match by specialist_id
      console.log('Trying to fetch blogs by specialist_id:', specialistId);
      const { data: blogsBySpecialistId, error: errorBySpecialistId } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('specialist_id', specialistId)
        .in('status', ['published', 'approved'])
        .order('published_at', { ascending: false });

      if (!errorBySpecialistId && blogsBySpecialistId && blogsBySpecialistId.length > 0) {
        console.log('Found blogs by specialist_id:', blogsBySpecialistId.length);
        blogData = blogsBySpecialistId;
      } else {
        console.log('No blogs found by specialist_id, error:', errorBySpecialistId);
      }

      // Second approach: Try to match by author_id (user_id) if no specialist_id match
      if ((!blogData || blogData.length === 0) && userId) {
        console.log('Trying to fetch blogs by author_id:', userId);
        const { data: blogsByAuthorId, error: errorById } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('author_id', userId)
          .in('status', ['published', 'approved'])
          .order('published_at', { ascending: false });

        if (!errorById && blogsByAuthorId && blogsByAuthorId.length > 0) {
          console.log('Found blogs by author_id:', blogsByAuthorId.length);
          blogData = blogsByAuthorId;
        } else {
          console.log('No blogs found by author_id, error:', errorById);
        }
      }

      // Third approach: If no results with specialist_id or user_id, try matching by exact author_name
      if ((!blogData || blogData.length === 0) && specialistName) {
        console.log('Trying to fetch blogs by exact author_name:', specialistName);
        const { data: blogsByAuthorName, error: errorByName } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('author_name', specialistName)
          .in('status', ['published', 'approved'])
          .order('published_at', { ascending: false });

        if (!errorByName && blogsByAuthorName && blogsByAuthorName.length > 0) {
          console.log('Found blogs by exact author_name:', blogsByAuthorName.length);
          blogData = blogsByAuthorName;
        } else {
          console.log('No blogs found by exact author_name, error:', errorByName);
        }
      }

      // Fourth approach: Try case-insensitive matching by author_name
      if ((!blogData || blogData.length === 0) && specialistName) {
        console.log('Trying case-insensitive author_name search for:', specialistName);
        const { data: blogsByNameInsensitive, error: errorByNameInsensitive } = await supabase
          .from('blog_posts')
          .select('*')
          .ilike('author_name', specialistName)
          .in('status', ['published', 'approved'])
          .order('published_at', { ascending: false });

        if (!errorByNameInsensitive && blogsByNameInsensitive && blogsByNameInsensitive.length > 0) {
          console.log('Found blogs by case-insensitive author_name:', blogsByNameInsensitive.length);
          blogData = blogsByNameInsensitive;
        } else {
          console.log('No blogs found by case-insensitive author_name, error:', errorByNameInsensitive);
        }
      }

      console.log('Final blog posts result for specialist:', specialistName);
      console.log('Blog posts found:', blogData?.length || 0);
      console.log('Blog posts data:', blogData);
      
      setBlogPosts(blogData || []);
      
    } catch (error) {
      console.error('Blog yazıları yüklenirken hata:', error);
      setBlogPosts([]);
    } finally {
      setBlogLoading(false);
    }
  };

  const fetchReviews = async (specialistId: string) => {
    try {
      setReviewsLoading(true);
      
      // SECURITY: Use secure function instead of direct table access
      const { data, error } = await supabase
        .rpc('get_public_reviews', { p_specialist_id: specialistId, p_limit: 50 });

      if (error) {
        console.error('Değerlendirmeler çekilirken hata:', error);
        return;
      }

      console.log('Reviews fetched:', data);
      setReviews((data as unknown as Review[]) || []);
    } catch (error) {
      console.error('Değerlendirmeler yüklenirken hata:', error);
    } finally {
      setReviewsLoading(false);
    }
  };

  const CALL_CENTER_NUMBER = '05308232275';
  const resolveCallNumber = (phone?: string | null) => {
    const digits = (phone || '').replace(/\D/g, '');
    if (!digits) return CALL_CENTER_NUMBER;
    // Eski santral numaraları -> yeni santral numarası
    if (digits.endsWith('2167060611') || digits.endsWith('2162350650')) return CALL_CENTER_NUMBER;
    return phone as string;
  };

  const handlePhoneCall = () => {
    window.open(`tel:${resolveCallNumber(specialist?.phone)}`, '_self');
  };

  const [waDialogOpen, setWaDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("hakkinda");
  const [openFaq, setOpenFaq] = useState(0);
  const [showAllReviews, setShowAllReviews] = useState(false);

  const handleWhatsApp = () => {
    setWaDialogOpen(true);
  };

  const getAppointmentTypes = () => {
    const types = [];
    if (specialist?.online_consultation) types.push('Online');
    if (specialist?.face_to_face_consultation !== false) types.push('Yüz Yüze');
    return types.length > 0 ? types : ['Yüz Yüze'];
  };

  const maskName = (name: string) => {
    if (!name || name.length <= 3) return name;
    const firstThree = name.substring(0, 3);
    return firstThree + '***';
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
        }`}
      />
    ));
  };

  const handleReviewSubmitted = () => {
    if (specialist?.id) {
      fetchReviews(specialist.id);
    }
  };

  const parseFAQ = (faqString?: string) => {
    if (!faqString) return [];
    try {
      const parsed = JSON.parse(faqString);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('FAQ parse error:', error);
      return [];
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#f0f2f5' }}>
        <HorizontalNavigation />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Profil yükleniyor...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!specialist) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#f0f2f5' }}>
        <Helmet>
          <title>Uzman Bulunamadı | Doktorum Ol</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <HorizontalNavigation />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="text-center px-4">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Uzman Bulunamadı</h1>
            <p className="text-gray-600 mb-4">Aradığınız uzman profili bulunamadı.</p>
            <p className="text-sm text-gray-500 mb-4">
              Aranan: {specialtySlug}/{doctorName}
            </p>
            <Button asChild>
              <Link to="/uzmanlar">Uzmanlar Listesine Dön</Link>
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const numericRating = typeof specialist.rating === 'string' ? parseFloat(specialist.rating) : (specialist.rating || 4.8);
  const specialtySlugForLinks = createSpecialtySlug(specialist?.specialty || '');

  const pageTitle = specialist.seo_title || `${specialist.name} - ${specialist.specialty} | Doktorum Ol`;
  const pageDescription = specialist.seo_description || `${specialist.name}, ${specialist.city} bölgesinde ${specialist.specialty} alanında hizmet veren uzman. Online ve yüz yüze danışmanlık.`;
  const pageKeywords = specialist.seo_keywords || `${specialist.name}, ${specialist.specialty}, ${specialist.city}, online danışmanlık`;

  const faqData = parseFAQ(specialist.faq);
  const certList = (specialist.certifications || "").split(/\n+/).map((c) => c.trim()).filter(Boolean);
  const avgRating = reviews.length ? reviews.reduce((a, r) => a + (r.rating || 0), 0) / reviews.length : numericRating;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => Math.round(r.rating) === n).length }));
  const profilePath = `/${specialtySlugForLinks}/${specialist.slug || doctorName}`;
  const bookPath = `/randevu-al${profilePath}`;
  const types = getAppointmentTypes();
  const bioParas = (specialist.bio || "").split(/\n+/).filter((x) => x.trim());
  const tabs = [
    ["hakkinda", "Hakkında", true], ["universite", "Üniversite", !!specialist.university], ["sss", "SSS", faqData.length > 0],
    ["soru-sor", "Soru Sor", !(specialist as any).profile_only], ["sertifikalar", "Sertifikalar", certList.length > 0], ["konum", "Konum", !!specialist.address || !!specialist.city],
    ["degerlendirmeler", "Değerlendirmeler", true], ["blog", "Blog", blogPosts.length > 0],
  ].filter((t) => t[2]) as [string, string, boolean][];
  const goTo = (id: string) => { setActiveTab(id); document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) { try { await navigator.share({ title: specialist.name, url }); } catch { /* vazgeçildi */ } }
    else { await navigator.clipboard.writeText(url); toast({ title: "Bağlantı kopyalandı" }); }
  };
  const stars = (r: number, size = 16) => Array.from({ length: 5 }, (_, k) => <Star key={k} size={size} className={k < Math.round(r) ? "dp-star-on" : "dp-star-off"} />);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(specialist.address || specialist.city || "")}`;

  return (
    <div className="home-page dp-page min-h-screen">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="keywords" content={pageKeywords} />
        <link rel="canonical" href={`https://doktorumol.com.tr/${specialtySlugForLinks}/${specialist.slug || doctorName}`} />
        <meta property="og:url" content={`https://doktorumol.com.tr/${specialtySlugForLinks}/${specialist.slug || doctorName}`} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        {specialist.profile_picture && <meta property="og:image" content={specialist.profile_picture} />}
        <meta property="og:type" content="profile" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
      </Helmet>
      <HorizontalNavigation />
      <RecentlyViewedSpecialists currentSpecialistId={specialist.id} />

      <section className="dp-hero">
        <div className="home-container relative z-10">
          <div className="dp-profile">
            <div className="dp-photo">
              <img src={specialist.profile_picture || "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&h=300&fit=crop&crop=face"} alt={specialist.name} />
            </div>
            <div className="dp-main">
              <div className="dp-chips"><span className="dp-chip dp-chip-green"><CheckCircle size={14} /> Onaylı Profil</span><span className="dp-chip dp-chip-blue">{specialist.specialty}</span></div>
              <h1 className="dp-name">{specialist.name}</h1>
              <div className="dp-meta">
                {specialist.city && <span><MapPin size={16} /> {specialist.city}</span>}
                {specialist.experience ? <span><Award size={16} /> {specialist.experience} yıl deneyim</span> : null}
                <span><Star size={16} className="dp-star-on" /> <strong>{avgRating.toFixed(1)}</strong>{reviews.length > 0 && ` (${reviews.length} değerlendirme)`}</span>
              </div>
              <div className="dp-chips">{types.map((t) => <span key={t} className={`dp-chip ${t === "Online" ? "dp-chip-blue" : "dp-chip-green"}`}>{t}</span>)}</div>
              <div className="dp-actions">
                {bookingClosed ? (
                  <p className="text-sm text-muted-foreground">Bu uzman şu anda yeni randevu kabul etmemektedir.</p>
                ) : (
                  <Link to={bookPath} className="dp-btn dp-btn-primary"><Calendar size={17} /> Randevu Al</Link>
                )}
                <div className="dp-actions-row">
                  {!bookingClosed && <button type="button" onClick={handlePhoneCall} className="dp-btn dp-btn-outline"><Phone size={17} /> Ara</button>}
                  {!bookingClosed && <button type="button" onClick={handleWhatsApp} className="dp-btn dp-btn-wa"><MessageCircle size={17} /> WhatsApp</button>}
                  <button type="button" onClick={share} className="dp-icon-btn" aria-label="Paylaş"><Share2 size={17} /></button>
                </div>
              </div>
            </div>
            <div className="dp-quote">
              {reviews.length > 0 ? (
                <>
                  <div className="flex items-center justify-between"><Quote className="dp-quote-ic" size={28} /><span className="flex">{stars(reviews[0].rating)}</span></div>
                  <p className="dp-quote-text">“{reviews[0].comment.length > 140 ? reviews[0].comment.slice(0, 140) + "…" : reviews[0].comment}”</p>
                  <p className="dp-quote-by">{reviews[0].reviewer_display_name || reviews[0].reviewer_name || "Danışan"} · {new Date(reviews[0].created_at).toLocaleDateString("tr-TR")}</p>
                </>
              ) : <p className="dp-quote-text">Bu uzman için henüz değerlendirme yok. İlk değerlendirmeyi siz yapın.</p>}
              <div className="dp-stats">
                <div><strong>{specialist.experience || "—"}</strong><span>yıl deneyim</span></div>
                <div><strong>{avgRating.toFixed(1)}</strong><span>puan</span></div>
                <div><strong>{reviews.length}</strong><span>yorum</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <nav className="dp-tabs-wrap"><div className="home-container"><div className="dp-tabs">
        {tabs.map(([id, label]) => <button key={id} type="button" onClick={() => goTo(id)} className={`dp-tab ${activeTab === id ? "dp-tab-active" : ""}`}>{label}</button>)}
      </div></div></nav>

      <div className="home-container dp-layout">
        <main className="dp-content">
          <section id="hakkinda" className="dp-card">
            <h2 className="dp-h2"><span><FileText size={18} /></span> Hakkında</h2>
            {bioParas.length ? bioParas.map((p, k) => <p key={k} className="dp-p">{p}</p>) : <p className="dp-p">Henüz biyografi bilgisi eklenmemiş.</p>}
            {specialist.interests && specialist.interests.length > 0 && <div className="dp-tags">{specialist.interests.map((x) => <span key={x}>{x}</span>)}</div>}
            <div className="dp-info3">
              {specialist.university && <div className="cp-bg-blue" id="universite"><GraduationCap size={20} /><small>Üniversite</small><p>{specialist.university}</p></div>}
              {specialist.education && <div className="cp-bg-mint"><FileText size={20} /><small>Eğitim</small><p>{specialist.education}</p></div>}
              {specialist.experience ? <div className="cp-bg-peach"><Award size={20} /><small>Deneyim</small><p>{specialist.experience} yıl</p></div> : null}
            </div>
            <div className="dp-video"><ProfileVideos specialistId={specialist.id} poster={specialist.profile_picture} /></div>
          </section>

          {certList.length > 0 && (
            <section id="sertifikalar" className="dp-card">
              <div className="dp-h2-row"><h2 className="dp-h2"><span><Award size={18} /></span> Sertifikalar</h2><span className="dp-count">{certList.length} sertifika</span></div>
              <div className="dp-grid2">{certList.map((c, k) => <div key={k} className="dp-cert"><Award size={18} /> {c}</div>)}</div>
            </section>
          )}


          {!(specialist as any).profile_only && (
            <section id="soru-sor" className="dp-card">
              <h2 className="dp-h2"><span><FileText size={18} /></span> Soru Sor</h2>
              <AskSpecialistQuestion specialistId={specialist.id} specialistName={specialist.name} />
            </section>
          )}

          {faqData.length > 0 && (
            <section id="sss" className="dp-card">
              <h2 className="dp-h2"><span><MessageCircle size={18} /></span> Sıkça sorulan sorular</h2>
              <div className="dp-faq">
                {faqData.map((item: any, k: number) => (
                  <div key={k} className={`dp-faq-item ${openFaq === k ? "dp-faq-open" : ""}`}>
                    <button type="button" onClick={() => setOpenFaq(openFaq === k ? -1 : k)} aria-expanded={openFaq === k}>{item.question}<ChevronDown size={18} /></button>
                    {openFaq === k && <p>{item.answer}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section id="degerlendirmeler" className="dp-card">
            <h2 className="dp-h2"><span><Star size={18} /></span> Değerlendirmeler</h2>
            <div className="dp-summary">
              <div className="text-center"><strong className="dp-big">{avgRating.toFixed(1)}</strong><div className="flex justify-center">{stars(avgRating)}</div><small>{reviews.length} değerlendirme</small></div>
              <div className="dp-bars">{dist.map(({ n, c }) => <div key={n}><span>{n}</span><i><b style={{ width: reviews.length ? `${(c / reviews.length) * 100}%` : 0 }} /></i><span>{c}</span></div>)}</div>
            </div>
            {reviewsLoading ? <div className="h-32 animate-pulse rounded-3xl bg-home-page" /> : reviews.length > 0 && (
              <div className="dp-grid2">
                {(showAllReviews ? reviews : reviews.slice(0, 4)).map((r) => {
                  const nm = r.reviewer_display_name || r.reviewer_name || "Anonim";
                  return (
                    <div key={r.id} className="dp-review">
                      <div className="flex items-center gap-3"><span className="dp-avatar">{nm.charAt(0)}</span><div><strong>{nm}</strong><div className="flex items-center gap-2"><span className="flex">{stars(r.rating, 13)}</span><small>{new Date(r.created_at).toLocaleDateString("tr-TR")}</small></div></div></div>
                      <p>{r.comment}</p>
                    </div>
                  );
                })}
              </div>
            )}
            {reviews.length > 4 && !showAllReviews && <button type="button" onClick={() => setShowAllReviews(true)} className="dp-btn dp-btn-outline mt-4">Tüm değerlendirmeleri gör</button>}
            <div className="dp-form"><ReviewForm doctorId={specialist.id} doctorName={specialist.name} onReviewSubmitted={handleReviewSubmitted} /></div>
          </section>

          <section id="konum" className="dp-card">
            <h2 className="dp-h2"><span><MapPin size={18} /></span> Konum</h2>
            <GoogleMap address={specialist.address || ""} doctorName={specialist.name} />
          </section>
        </main>

        <aside className="dp-side">
{!bookingClosed && (
          <div className="dp-card dp-book">
            <div className="flex items-center gap-3"><img src={iconUrl} alt="" width={44} height={44} className="rounded-xl" /><div><strong>Randevu oluştur</strong><small className="block">Uygun gün ve saati seçin</small></div></div>
            <div className="dp-toggle">{types.map((t) => <span key={t}>{t}</span>)}</div>
            <Link to={bookPath} className="dp-btn dp-btn-primary w-full"><Calendar size={17} /> Randevu Al</Link>
            <div className="dp-actions-row"><button type="button" onClick={handlePhoneCall} className="dp-btn dp-btn-outline flex-1"><Phone size={16} /> Ara</button><button type="button" onClick={handleWhatsApp} className="dp-btn dp-btn-wa flex-1"><MessageCircle size={16} /> WhatsApp</button></div>
          </div>
          )}
          {(specialist.city || specialist.address) && (
            <div className="dp-card dp-loc">
              <div className="dp-loc-map"><span><img src={iconUrl} alt="" /></span></div>
              <strong>Konum</strong>
              <p>{specialist.city}</p>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="dp-link">Google Maps'te Aç <ArrowUpRight size={15} /></a>
            </div>
          )}
          <div className="dp-trust"><ShieldCheck size={22} /><div><strong>Onaylı uzman</strong><p>Bu uzmanın kimlik ve mesleki belgeleri Doktorum Ol tarafından doğrulanmıştır.</p></div></div>
        </aside>
      </div>

      {blogPosts.length > 0 && (
        <section id="blog" className="home-container dp-blog">
          <div className="dp-card">
            <div className="dp-h2-row"><h2 className="dp-h2"><span><BookOpen size={18} /></span> Blog yazıları</h2><span className="dp-count">{blogPosts.length} yazı</span></div>
            <div className="bp-grid">
              {blogPosts.map((post) => (
                <Link key={post.id} to={`/blog/${post.slug}`} className="bp-card">
                  <div className="bp-grid-img">{post.featured_image && <img src={post.featured_image} alt={post.title} loading="lazy" />}</div>
                  <div className="bp-grid-body">
                    <p className="bp-meta">{specialist.name} • {new Date(post.published_at).toLocaleDateString("tr-TR")}</p>
                    <h3>{post.title}</h3>
                    {post.excerpt && <p className="bp-excerpt text-sm" style={{ WebkitLineClamp: 2 }}>{post.excerpt}</p>}
                    <div className="bp-read mt-4">Yazıyı oku <span className="bp-arrow"><ArrowUpRight size={16} /></span></div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}


      <WhatsAppContactDialog open={waDialogOpen} onOpenChange={setWaDialogOpen} specialistName={specialist.name} specialistSpecialty={specialist.specialty} specialistUrl={typeof window !== "undefined" ? window.location.href : ""} />
    </div>
  );
};

export default DoctorProfile;
