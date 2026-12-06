
import { useState, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock, User, Share2, Facebook, Twitter, Linkedin, MessageCircle, List, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import Footer from "@/components/Footer";
import BlogSpecialistCard from "@/components/BlogSpecialistCard";
import { Helmet } from "react-helmet-async";
import { SafeHtmlContent } from "@/components/SafeHtmlContent";
import { Capacitor } from "@capacitor/core";
import { EDITOR_LABEL, authorDisplayName, isEditorName } from "@/lib/authorLabel";
import { blogCategoryOf } from "@/lib/blogCategory";
import { blogShareImage } from "@/lib/blogShareImage";
import { BlogNotice } from "@/components/BlogNotice";
import { normalizeBlogWhitespace } from "@/lib/blogWhitespace.js";
import { iconUrl } from "@/components/home/media";
import { createSpecialtySlug } from "@/utils/doctorUtils";
import { ChevronRight, Link2, Bookmark, Lightbulb, BadgeCheck, ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import "@/components/home/home.css";
import "./blog-page.css";
import "./blog-detail.css";

const isNativeApp = Capacitor.isNativePlatform();

interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string | null;
  featured_image: string | null;
  slug: string;
  author_name: string;
  author_type: string;
  published_at: string;
  updated_at: string;
  word_count: number | null;
  specialist_id: string | null;
  keywords: string | null;
  seo_title: string | null;
  seo_description: string | null;
  specialists?: {
    specialty: string;
  } | null;
}

interface RelatedPost {
  id: string;
  title: string;
  slug: string;
  featured_image: string | null;
  excerpt: string | null;
  published_at: string;
}

interface Specialist {
  id: string;
  name: string;
  specialty: string;
  city: string;
  experience: number;
  bio: string;
  profile_picture: string | null;
  online_consultation: boolean;
  face_to_face_consultation: boolean;
  slug?: string;
}

interface TocItem {
  id: string;
  text: string;
  level: number;
}

// Extract headings from HTML content for TOC
const extractHeadings = (html: string): TocItem[] => {
  const headingRegex = /<h([2-3])[^>]*>(.*?)<\/h[2-3]>/gi;
  const headings: TocItem[] = [];
  let match;
  while ((match = headingRegex.exec(html)) !== null) {
    const text = new DOMParser().parseFromString(normalizeBlogWhitespace(match[2]), 'text/html').body.textContent?.trim() || '';
    if (text) {
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\u00e7\u011f\u0131\u00f6\u015f\u00fc\s-]/g, '')
        .replace(/\s+/g, '-')
        .slice(0, 60);
      headings.push({ id, text, level: parseInt(match[1]) });
    }
  }
  return headings;
};

// Extract FAQ pairs from content (H2/H3 followed by paragraph)
const extractFaqFromContent = (html: string): { question: string; answer: string }[] => {
  const faqRegex = /<h[2-3][^>]*>(.*?)<\/h[2-3]>\s*(?:<[^h][^>]*>)*([\s\S]*?)(?=<h[2-3]|$)/gi;
  const faqs: { question: string; answer: string }[] = [];
  let match;
  while ((match = faqRegex.exec(html)) !== null) {
    const question = match[1].replace(/<[^>]*>/g, '').trim();
    const answer = match[2].replace(/<[^>]*>/g, '').trim();
    if (question && answer && answer.length > 20 && question.length < 200) {
      faqs.push({ question, answer: answer.slice(0, 500) });
    }
  }
  return faqs.slice(0, 10); // Max 10 FAQ items
};

// Add IDs to headings in HTML for anchor links
const addHeadingIds = (html: string): string => {
  return html.replace(/<h([2-3])([^>]*)>(.*?)<\/h[2-3]>/gi, (match, level, attrs, content) => {
    const text = new DOMParser().parseFromString(normalizeBlogWhitespace(content), 'text/html').body.textContent?.trim() || '';
    const id = text
      .toLowerCase()
      .replace(/[^a-z0-9\u00e7\u011f\u0131\u00f6\u015f\u00fc\s-]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 60);
    return `<h${level}${attrs} id="${id}">${content}</h${level}>`;
  });
};

const BlogDetail = () => {
  const { slug } = useParams();
  const { toast } = useToast();
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [specialist, setSpecialist] = useState<Specialist | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<RelatedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [tocOpen, setTocOpen] = useState(false);
  const [activeId, setActiveId] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (slug) {
      fetchBlog();
    }
  }, [slug]);

  const fetchBlog = async () => {
    try {
      setLoading(true);

      const [blogPostRes, legacyBlogRes] = await Promise.all([
        supabase
          .from('blog_posts')
          .select('*')
          .eq('slug', slug)
          .eq('status', 'published')
          .maybeSingle(),
        supabase
          .from('blogs')
          .select('*')
          .eq('slug', slug)
          .eq('status', 'published')
          .maybeSingle()
      ]);

      const blogPostError = blogPostRes.error && blogPostRes.error.code !== 'PGRST116' ? blogPostRes.error : null;
      const legacyBlogError = legacyBlogRes.error && legacyBlogRes.error.code !== 'PGRST116' ? legacyBlogRes.error : null;

      if (blogPostError && legacyBlogError) {
        console.error('Blog yazısı çekilirken hata:', { blogPostError, legacyBlogError });
        toast({
          title: "Hata",
          description: "Blog yazısı yüklenirken bir hata oluştu.",
          variant: "destructive"
        });
        return;
      }

      const blogPostData = blogPostRes.data as any;
      const legacyBlogData = legacyBlogRes.data as any;

      if (!blogPostData && !legacyBlogData) {
        setBlog(null);
        return;
      }

      const normalizedBlog: BlogPost = blogPostData
        ? {
            id: blogPostData.id,
            title: blogPostData.title,
            content: blogPostData.content,
            excerpt: blogPostData.excerpt,
            featured_image: blogPostData.featured_image,
            slug: blogPostData.slug,
            author_name: blogPostData.author_name,
            author_type: blogPostData.author_type || 'editor',
            published_at: blogPostData.published_at || blogPostData.created_at,
            updated_at: blogPostData.updated_at || blogPostData.published_at || blogPostData.created_at,
            word_count: blogPostData.word_count,
            specialist_id: blogPostData.specialist_id,
            keywords: blogPostData.keywords || null,
            seo_title: blogPostData.seo_title || null,
            seo_description: blogPostData.seo_description || null,
            specialists: null,
          }
        : {
            id: legacyBlogData.id,
            title: legacyBlogData.title,
            content: legacyBlogData.content,
            excerpt: legacyBlogData.excerpt,
            featured_image: legacyBlogData.featured_image,
            slug: legacyBlogData.slug,
            author_name: legacyBlogData.author_name || 'Editör',
            author_type: (legacyBlogData.author_name === 'Admin' || legacyBlogData.author_name === 'admin') ? 'admin' : 'editor',
            published_at: legacyBlogData.updated_at || legacyBlogData.created_at,
            updated_at: legacyBlogData.updated_at || legacyBlogData.created_at,
            word_count: legacyBlogData.content ? String(legacyBlogData.content).split(/\s+/).filter(Boolean).length : null,
            specialist_id: null,
            keywords: legacyBlogData.tags ? (Array.isArray(legacyBlogData.tags) ? legacyBlogData.tags.join(', ') : legacyBlogData.tags) : null,
            seo_title: null,
            seo_description: null,
            specialists: null,
          };

      // Uzman tarafından yazılmış bloglarda uzmanlık bilgisini tamamla (güvenli RPC)
      if (blogPostData?.author_type === 'specialist' && blogPostData.author_id) {
        const { data: specialistList } = await supabase.rpc('get_specialist_basic_info');
        const specialistData = (specialistList || []).find(
          (s: any) => s.user_id === blogPostData.author_id
        );

        normalizedBlog.specialists = specialistData ? { specialty: specialistData.specialty } : null;
      }

      setBlog(normalizedBlog);

      // Fetch related posts (same table, random 3 posts excluding current)
      const { data: relatedData } = await supabase
        .from('blog_posts')
        .select('id, title, slug, featured_image, excerpt, published_at')
        .eq('status', 'published')
        .neq('slug', slug)
        .order('published_at', { ascending: false })
        .limit(60);

      if (relatedData && relatedData.length > 0) {
        const cat = blogCategoryOf(normalizedBlog.title, normalizedBlog.keywords ? normalizedBlog.keywords.split(',') : null);
        const same = relatedData.filter((p: any) => blogCategoryOf(p.title) === cat);
        const shuffled = (same.length >= 3 ? same : relatedData).sort(() => 0.5 - Math.random());
        setRelatedPosts(shuffled.slice(0, 3).map((p: any) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          featured_image: p.featured_image,
          excerpt: p.excerpt,
          published_at: p.published_at,
        })));
      }

      // specialist_id varsa uzman kartını göster (güvenli RPC)
      if (normalizedBlog.specialist_id && normalizedBlog.author_type === 'specialist' && !isEditorName(normalizedBlog.author_name)) {
        const { data: specialistList } = await supabase.rpc('get_specialist_basic_info');
        const specialistData = (specialistList || []).find(
          (s: any) => s.id === normalizedBlog.specialist_id
        );

        if (specialistData) {
          const { data: pub } = await supabase.rpc('get_public_specialists');
          const p = (pub || []).find((x: any) => x.id === specialistData.id) as any;
          setSpecialist({ ...specialistData, slug: p?.slug, profile_picture: specialistData.profile_picture || p?.profile_picture || null });
        }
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

  const getReadTime = (wordCount: number | null) => {
    if (!wordCount) return "5 dakika";
    const minutes = Math.ceil(wordCount / 200);
    return `${minutes} dakika`;
  };

  // Memoized TOC and FAQ extraction
  const tocItems = useMemo(() => blog ? extractHeadings(blog.content) : [], [blog]);
  const faqItems = useMemo(() => blog ? extractFaqFromContent(blog.content) : [], [blog]);
  const processedContent = useMemo(() => blog ? addHeadingIds(normalizeBlogWhitespace(blog.content)) : '', [blog]);

  // E-E-A-T: Gerçek yazar / uzman inceleme bilgisi
  const reviewer = useMemo(() => {
    if (!blog) return null;
    const specialtyLabel = specialist?.specialty || blog.specialists?.specialty || 'Uzman';
    const specialistName = specialist?.name || (blog.author_type === 'specialist' ? blog.author_name : null);
    if (specialistName) {
      return {
        name: specialistName,
        title: specialtyLabel,
        displayName: `${specialtyLabel} ${specialistName}`,
        type: 'specialist' as const,
      };
    }
    return {
      name: EDITOR_LABEL,
      title: EDITOR_LABEL,
      displayName: EDITOR_LABEL,
      type: 'editorial' as const,
    };
  }, [blog, specialist]);

  useEffect(() => {
    if (!tocItems.length) return;
    const els = tocItems.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) setActiveId(vis.target.id);
    }, { rootMargin: "-80px 0px -65% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [tocItems, processedContent]);

  const reviewedDate = blog?.updated_at || blog?.published_at || '';

  const shareUrl = typeof window !== 'undefined' ? `https://doktorumol.com.tr/blog/${blog?.slug || ''}` : '';
  const shareTitle = blog?.title || "";
  const shareDescription = blog?.excerpt || "";

  const handleShare = (platform: string) => {
    let url = "";
    
    switch (platform) {
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case "twitter":
        url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`;
        break;
      case "linkedin":
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
        break;
      case "whatsapp":
        url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareTitle + ' ' + shareUrl)}`;
        break;
      default:
        return;
    }
    
    window.open(url, '_blank', 'width=600,height=400');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <HorizontalNavigation />
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-white rounded-lg p-0 mb-8">
            <div style={{ height: '320px', background: '#f0f0f0', borderRadius: '8px 8px 0 0' }}></div>
            <div style={{ padding: '2rem' }}>
              <div style={{ height: '2rem', background: '#f0f0f0', borderRadius: '4px', marginBottom: '1rem', width: '60%' }}></div>
              <div style={{ height: '1rem', background: '#f0f0f0', borderRadius: '4px', marginBottom: '0.5rem' }}></div>
              <div style={{ height: '1rem', background: '#f0f0f0', borderRadius: '4px', width: '80%' }}></div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Helmet>
          <title>Yazı Bulunamadı | Doktorum Ol</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <HorizontalNavigation />
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="text-center py-20">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Blog Yazısı Bulunamadı</h1>
            <p className="text-gray-600 mb-6">Aradığınız blog yazısı bulunamadı veya yayından kaldırılmış olabilir.</p>
            <Button asChild>
              <Link to="/blog">Blog Sayfasına Dön</Link>
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const ogImage = blogShareImage(blog.featured_image);
  const stripHtmlSnippet = (html: string, len = 155) => {
    const text = (html || '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
    if (text.length <= len) return text;
    return text.slice(0, len).replace(/\s+\S*$/, '') + '…';
  };
  const ogDescription =
    (blog.seo_description && blog.seo_description.trim()) ||
    (blog.excerpt && blog.excerpt.trim()) ||
    stripHtmlSnippet(blog.content) ||
    blog.title;
  const pageTitle =
    (blog.seo_title && blog.seo_title.trim()) ||
    `${blog.title} | Doktorum Ol Blog`;

  const category = blogCategoryOf(blog.title, blog.keywords ? blog.keywords.split(',') : null);
  const tagCls = category === "Beslenme" ? "bp-tag-green" : category === "Kadın Sağlığı" ? "bp-tag-peach" : "bp-tag-blue";
  const tags = (blog.keywords || "").split(",").map((t) => t.trim()).filter(Boolean).slice(0, 8);
  const h2s = tocItems.filter((t) => t.level === 2);
  const authorLabel = authorDisplayName(blog.author_name, blog.author_type);
  const findPath = specialist ? `/uzmanlar` : `/uzmanlar`;
  const copyLink = async () => { await navigator.clipboard.writeText(shareUrl); toast({ title: "Bağlantı kopyalandı" }); };
  const nativeShare = async () => { if (navigator.share) { try { await navigator.share({ title: shareTitle, url: shareUrl }); } catch { /* vazgeçildi */ } } else copyLink(); };
  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { toast({ title: "Geçerli bir e-posta girin", variant: "destructive" }); return; }
    const { error } = await supabase.functions.invoke("send-contact-email", { body: { name: "Blog bülteni abonesi", email: email.trim(), subject: "Blog bülteni aboneliği", message: `${email.trim()} adresi blog bültenine abone olmak istiyor.` } });
    if (error) { toast({ title: "Abonelik alınamadı", variant: "destructive" }); return; }
    setEmail(""); toast({ title: "Abonelik talebiniz alındı" });
  };

  return (
    <div className="home-page min-h-screen">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={ogDescription} />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://doktorumol.com.tr/blog/${blog.slug}`} />
        <meta property="og:title" content={blog.title} />
        <meta property="og:description" content={ogDescription} />
        {ogImage && <meta property="og:image" content={ogImage} />}
        <meta property="og:site_name" content="Doktorum Ol" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@Doktorum_Ol" />
        <meta name="twitter:title" content={blog.title} />
        <meta name="twitter:description" content={ogDescription} />
        {ogImage && <meta name="twitter:image" content={ogImage} />}
        
        {/* Article specific */}
        <meta property="article:published_time" content={blog.published_at} />
        <meta property="article:modified_time" content={blog.updated_at} />
        <meta property="article:author" content={blog.author_name} />
        {blog.keywords && <meta name="keywords" content={blog.keywords} />}
        
        {/* Canonical URL */}
        <link rel="canonical" href={`https://doktorumol.com.tr/blog/${blog.slug}`} />
        
        {/* Preload LCP image */}
        {blog.featured_image && (
          <link rel="preload" as="image" href={blog.featured_image} />
        )}
        
        {/* JSON-LD Article Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": blog.title,
            "description": ogDescription,
            "image": ogImage,
            "datePublished": blog.published_at,
            "dateModified": blog.updated_at,
            "wordCount": blog.word_count || undefined,
            "author": reviewer
              ? {
                  "@type": "Person",
                  "name": reviewer.name,
                  ...(reviewer.type === 'specialist' ? { "jobTitle": reviewer.title } : {}),
                }
              : { "@type": "Person", "name": blog.author_name },
            "publisher": {
              "@id": "https://doktorumol.com.tr/#organization"
            },
            "mainEntityOfPage": {
              "@type": "WebPage",
              "@id": `https://doktorumol.com.tr/blog/${blog.slug}`
            }
          })}
        </script>

        {/* JSON-LD MedicalWebPage - E-E-A-T: yazar + uzman inceleme sinyali */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "MedicalWebPage",
            "name": blog.title,
            "description": ogDescription,
            "url": `https://doktorumol.com.tr/blog/${blog.slug}`,
            "datePublished": blog.published_at,
            "dateModified": blog.updated_at,
            "lastReviewed": reviewedDate || blog.updated_at,
            "inLanguage": "tr-TR",
            "author": reviewer
              ? {
                  "@type": "Person",
                  "name": reviewer.name,
                  ...(reviewer.type === 'specialist' ? { "jobTitle": reviewer.title } : {}),
                }
              : { "@type": "Person", "name": blog.author_name },
            "reviewedBy": reviewer && reviewer.type === 'specialist'
              ? { "@type": "Person", "name": reviewer.name, "jobTitle": reviewer.title }
              : { "@type": "Organization", "name": EDITOR_LABEL },
            "publisher": {
              "@id": "https://doktorumol.com.tr/#organization"
            }
          })}
        </script>

        
        {/* JSON-LD BreadcrumbList */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Ana Sayfa", "item": "https://doktorumol.com.tr/" },
              { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://doktorumol.com.tr/blog" },
              { "@type": "ListItem", "position": 3, "name": blog.title, "item": `https://doktorumol.com.tr/blog/${blog.slug}` }
            ]
          })}
        </script>

        {/* JSON-LD FAQPage - extracted from content headings */}
        {faqItems.length >= 2 && (
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": faqItems.map(faq => ({
                "@type": "Question",
                "name": faq.question,
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": faq.answer
                }
              }))
            })}
          </script>
        )}
      </Helmet>
      <HorizontalNavigation />

      <section className="bd-hero">
        <div className="home-container relative z-10 text-center">
          <nav className="bd-crumb" aria-label="Breadcrumb"><Link to="/blog" className="bd-back"><ArrowLeft size={15} /> Blog</Link><ChevronRight size={15} /><span>{category}</span></nav>
          <span className={`bp-tag ${tagCls}`}>{category}</span>
          <h1 className="bd-title">{blog.title}</h1>
          {blog.excerpt && <p className="bd-excerpt">{blog.excerpt}</p>}
          <div className="bd-meta">
            <span className="bd-author">{specialist?.profile_picture ? <img src={specialist.profile_picture} alt="" /> : <img src={iconUrl} alt="" />}<strong>{authorLabel}</strong><small>Doktorum Ol</small></span>
            <span><Calendar size={15} /> {new Date(blog.published_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <span><Clock size={15} /> {getReadTime(blog.word_count)} okuma</span>
            {blog.word_count ? <span><FileText size={15} /> {blog.word_count.toLocaleString('tr-TR')} kelime</span> : null}
          </div>
        </div>
      </section>

      <div className="home-container">
        {blog.featured_image && <img src={blog.featured_image} alt={blog.title} className="bd-cover" fetchPriority="high" loading="eager" decoding="async" width={1200} height={440} />}

        <div className="bd-layout">
          <article className="min-w-0">
            {h2s.length >= 2 && (
              <div className="bd-toc-mobile">
                <button type="button" onClick={() => setTocOpen(!tocOpen)} aria-expanded={tocOpen}><List size={17} /> Bu yazıda <ChevronRight size={16} className={tocOpen ? "rotate-90" : ""} /></button>
                {tocOpen && <nav>{h2s.map((t) => <a key={t.id} href={`#${t.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' }); setTocOpen(false); }}>{t.text}</a>)}</nav>}
              </div>
            )}
            <SafeHtmlContent content={processedContent} className="bd-prose" preserveHeadingIds />

            {reviewer && (
              <div className="bd-note"><ShieldCheck size={20} /><div><p>Bu içerik <strong>{reviewer.displayName}</strong> tarafından incelenmiştir.</p>{reviewedDate && <p className="opacity-80">Son güncelleme / inceleme: {new Date(reviewedDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>}</div></div>
            )}

            {isNativeApp && (
              <div className="bd-note bd-note-warn"><Lightbulb size={20} /><p><strong>Tıbbi Uyarı:</strong> Bu yazıdaki bilgiler genel bilgilendirme amaçlıdır ve profesyonel tıbbi tavsiye, tanı veya tedavi yerine geçmez. Sağlığınızla ilgili herhangi bir karar almadan önce mutlaka uzman bir hekime danışın. Acil durumlarda 112'yi arayın.</p></div>
            )}

            <BlogNotice />

            {tags.length > 0 && <div className="bd-tags">{tags.map((t) => <span key={t}>#{t}</span>)}</div>}

            <div className="bd-cta">
              <span className="bd-cta-ic"><img src={iconUrl} alt="" /></span>
              <div className="flex-1"><h2>Bu konuda bir uzmanla görüşün</h2><p>Doğrulanmış uzmanlarımızla online veya yüz yüze randevu oluşturun.</p></div>
              <Link to={findPath} className="bd-cta-btn">Uzman bul <ArrowRight size={16} /></Link>
            </div>
          </article>

          <aside className="bd-side">
            {h2s.length >= 2 && (
              <div className="bd-card bd-toc">
                <h3>Bu yazıda</h3>
                <nav>{h2s.map((t) => <a key={t.id} href={`#${t.id}`} className={activeId === t.id ? "bd-toc-active" : ""} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{t.text}</a>)}</nav>
                <div className="bd-share">
                  <button type="button" onClick={copyLink} aria-label="Bağlantıyı kopyala"><Link2 size={17} /></button>
                  <button type="button" onClick={() => handleShare('whatsapp')} aria-label="WhatsApp'ta paylaş"><MessageCircle size={17} /></button>
                  <button type="button" onClick={nativeShare} aria-label="Paylaş"><Share2 size={17} /></button>
                  <button type="button" onClick={() => toast({ title: "Kaydetmek için tarayıcınızda Ctrl+D (Mac: ⌘+D) kullanın" })} aria-label="Kaydet"><Bookmark size={17} /></button>
                </div>
              </div>
            )}
            {specialist && (
              <div className="bd-card bd-expert">
                <small className="bd-label">Önerilen uzman</small>
                <div className="flex items-center gap-3 mt-3">
                  {specialist.profile_picture ? <img src={specialist.profile_picture} alt={specialist.name} /> : <span className="dp-avatar">{specialist.name.charAt(0)}</span>}
                  <div><strong className="flex items-center gap-1">{specialist.name} <BadgeCheck size={16} className="text-home-brand" /></strong><small>{specialist.specialty}</small></div>
                </div>
                <div className="dp-chips mt-3">{specialist.online_consultation && <span className="dp-chip dp-chip-blue">Online</span>}{specialist.face_to_face_consultation !== false && <span className="dp-chip dp-chip-green">Yüz Yüze</span>}</div>
                {specialist.slug && <Link to={`/randevu-al/${createSpecialtySlug(specialist.specialty)}/${specialist.slug}`} className="dp-btn dp-btn-primary w-full mt-4">Randevu Al</Link>}
              </div>
            )}
            <div className="bd-card bd-news">
              <h3>Yeni yazılardan haberdar olun</h3>
              <form onSubmit={subscribe}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-posta adresiniz" aria-label="E-posta adresiniz" /><button type="submit" className="bp-btn w-full justify-center">Abone ol</button></form>
            </div>
          </aside>
        </div>

        {relatedPosts.length > 0 && (
          <section className="bd-related">
            <div className="bp-head"><h2>Benzer <span>yazılar</span></h2><Link to="/blog" className="bp-count">Tüm yazılar</Link></div>
            <div className="bp-grid">
              {relatedPosts.map((post) => (
                <Link key={post.id} to={`/blog/${post.slug}`} className="bp-card">
                  <div className="bp-grid-img">{post.featured_image && <img src={post.featured_image} alt={post.title} loading="lazy" />}<span className={`bp-tag ${tagCls}`}>{blogCategoryOf(post.title)}</span></div>
                  <div className="bp-grid-body">
                    <p className="bp-meta">{new Date(post.published_at).toLocaleDateString('tr-TR')}</p>
                    <h3>{post.title}</h3>
                    {post.excerpt && <p className="bp-excerpt text-sm" style={{ WebkitLineClamp: 2 }}>{post.excerpt}</p>}
                    <div className="bp-read mt-4">Yazıyı oku <span className="bp-arrow"><ArrowUpRight size={16} /></span></div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default BlogDetail;
