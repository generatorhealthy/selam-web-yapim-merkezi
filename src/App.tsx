import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from "react-router-dom";
import { HelmetProvider } from 'react-helmet-async';
import { usePlatform } from "@/hooks/usePlatform";
import { MobileLayout } from "@/components/MobileLayout";
import ScrollToTop from "@/components/ScrollToTop";
import HomeFooter from "@/components/home/HomeFooter";
import CookieConsent from "@/components/CookieConsent";
import FloatingWhatsAppButton from "@/components/FloatingWhatsAppButton";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import SeoEngagementTracker from "@/components/SeoEngagementTracker";
import ErrorBoundary from "@/components/ErrorBoundary";
import { useNetworkRecovery } from "@/hooks/useNetworkRecovery";
import { useNativeApp } from "@/hooks/useNativeApp";
import Index from "./pages/Index";
import SpecialOfferNew from "./pages/SpecialOfferNew";
import RegistrationLinkOffer from "./pages/RegistrationLinkOffer";
import DokiLogos from "./pages/DokiLogos";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import BlogDetail from "./pages/BlogDetail";
import DoctorList from "./pages/DoctorList";
import DoctorProfile from "./pages/DoctorProfile";
import SpecialistReviewPage from "./pages/SpecialistReviewPage";
import BookAppointment from "./pages/BookAppointment";
import DanismanlikRandevusuAl from "./pages/DanismanlikRandevusuAl";
import RandevuSayfasi from "./pages/RandevuSayfasi";
import SpecialtyRoute from "./pages/SpecialtyRoute";
import Packages from "./pages/Packages";
import CampaignPackage from "./pages/CampaignPackage";
import CampaignPremiumPackage from "./pages/CampaignPremiumPackage";
import SpecialOffer from "./pages/SpecialOffer";
import Checkout from "./pages/Checkout";
import PaymentSuccess from "./pages/PaymentSuccess";
import Privacy from "./pages/Privacy";
import DisclosureText from "./pages/DisclosureText";
import ExplicitConsent from "./pages/ExplicitConsent";
import LegalPage from "./pages/legal/LegalPage";
import publication from "@/content/legal/publication.json";
import { canShowLegalCandidate } from "@/lib/legalPublication.js";
import DistanceSalesContract from "./pages/DistanceSalesContract";
import VisitorConsultantAgreement from "./pages/VisitorConsultantAgreement";
import CommentRules from "./pages/CommentRules";
import SSS from "./pages/SSS";
import NotFound from "./pages/NotFound";
import Landing from "./pages/Landing";
import LoginPage from "./pages/LoginPage";
import TestInterface from "./components/TestInterface";
import TestTaking from "./components/TestTaking";
import TestResult from "./pages/TestResult";
import SpecialistRegistration from "./pages/SpecialistRegistration";
import PatientSignup from "./pages/PatientSignup";
import PatientLogin from "./pages/PatientLogin";
import PatientDashboard from "./pages/PatientDashboard";
import ResetPassword from "./pages/ResetPassword";
import PartnerLogin from "./pages/PartnerLogin";
import Career from "./pages/Career";
import { lazyPanel } from "@/lib/lazyPanel";

// Native-only screens share the existing recoverable lazy bundle; web visitors do not load them.
const MobileHome = lazyPanel(() => import("./pages/mobile/MobileHome"));
const MobileSearch = lazyPanel(() => import("./pages/mobile/MobileSearch"));
const MobileProfile = lazyPanel(() => import("./pages/mobile/MobileProfile"));
const MobileSpecialistDetail = lazyPanel(() => import("./pages/mobile/MobileSpecialistDetail"));
const MobileBooking = lazyPanel(() => import("./pages/mobile/MobileBooking"));
const MobileAppointments = lazyPanel(() => import("./pages/mobile/MobileAppointments"));
const MobileTests = lazyPanel(() => import("./pages/mobile/MobileTests"));
const MobileTestTaker = lazyPanel(() => import("./pages/mobile/MobileTestTaker"));
const MobileLogin = lazyPanel(() => import("./pages/mobile/MobileLogin"));
const MobileSignup = lazyPanel(() => import("./pages/mobile/MobileSignup"));
const MobileDashboard = lazyPanel(() => import("./pages/mobile/MobileDashboard"));
const MobilePatientDashboard = lazyPanel(() => import("./pages/mobile/MobilePatientDashboard"));
const MobilePatientAppointments = lazyPanel(() => import("./pages/mobile/MobilePatientAppointments"));
const MobilePatientFavorites = lazyPanel(() => import("./pages/mobile/MobilePatientFavorites"));
const MobilePatientProfile = lazyPanel(() => import("./pages/mobile/MobilePatientProfile"));
const MobilePatientTests = lazyPanel(() => import("./pages/mobile/MobilePatientTests"));
const MobileSpecialistAppointments = lazyPanel(() => import("./pages/mobile/MobileSpecialistAppointments"));
const MobileSpecialistNewAppointment = lazyPanel(() => import("./pages/mobile/MobileSpecialistNewAppointment"));
const MobileSpecialistClients = lazyPanel(() => import("./pages/mobile/MobileSpecialistClients"));
const MobileSpecialistProfile = lazyPanel(() => import("./pages/mobile/MobileSpecialistProfile"));
const MobileSpecialistBlog = lazyPanel(() => import("./pages/mobile/MobileSpecialistBlog"));
const MobileSpecialistContracts = lazyPanel(() => import("./pages/mobile/MobileSpecialistContracts"));
const MobileSpecialistSupport = lazyPanel(() => import("./pages/mobile/MobileSpecialistSupport"));
const MobileSpecialistSubscription = lazyPanel(() => import("./pages/mobile/MobileSpecialistSubscription"));
const MobileSpecialistReferrals = lazyPanel(() => import("./pages/mobile/MobileSpecialistReferrals"));
const MobileSpecialistPortfolio = lazyPanel(() => import("./pages/mobile/MobileSpecialistPortfolio"));
const MobileBlogDetail = lazyPanel(() => import("./pages/mobile/MobileBlogDetail"));
const MobileBlog = lazyPanel(() => import("./pages/mobile/MobileBlog"));

// Panel ekranları ayrı dosyada: ziyaretçi sayfaları bu kodu indirmez (mobil hız / SEO).
const AdminWorkspace = lazyPanel(() => import("./pages/admin/AdminWorkspace"));
const LegalDraft = lazyPanel(() => import("./pages/legal/LegalDraft"));
const DoctorDashboard = lazyPanel(() => import("./pages/doctor/DoctorDashboard"));
const PartnerDashboard = lazyPanel(() => import("./pages/partner/PartnerDashboard"));
const VoiceAssistant = lazyPanel(() => import("./pages/VoiceAssistant"));

// Create QueryClient outside of component to prevent re-creation on renders.
// Aggressive caching = clicks return cached data instantly, refetch happens in background.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5,        // 5 min: data considered fresh
      gcTime: 1000 * 60 * 30,          // 30 min: keep in memory
      refetchOnWindowFocus: false,     // don't refetch when tabbing back
      refetchOnReconnect: false,
      refetchOnMount: false,           // use cache instantly on remount
    },
  },
});

const LegacyBlogRedirect = () => {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={slug ? `/blog/${slug}` : "/blog"} replace />;
};

const MobileBlogDetailRedirect = () => {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={slug ? `/mobile/blog/${slug}` : "/mobile/home"} replace />;
};

const SiteFooter = () => {
  const { pathname } = useLocation();
  const isHomePage = pathname === "/";
  const isDivanPanel = pathname === "/divan_paneli" || pathname.startsWith("/divan_paneli/");

  if (isHomePage || isDivanPanel || pathname === "/kayit-ol") return null;
  return <HomeFooter />;
};

const AppContent = () => {
  const { isNative } = usePlatform();
  const legalCandidate = (kind: keyof typeof publication.documents) => canShowLegalCandidate(publication.documents[kind], window.location.hostname);
  useNetworkRecovery();
  useNativeApp();
  const { pathname: currentPath } = useLocation();
  useEffect(() => {
    const on = currentPath === "/divan_paneli" || currentPath.startsWith("/divan_paneli/");
    const doc = currentPath === "/doktor-paneli" || currentPath.startsWith("/doktor-paneli/");
    document.documentElement.classList.toggle("divan-panel-text", on || doc);
  }, [currentPath]);

  return (
    <>
      <ScrollToTop />
      <AnalyticsTracker />
      <SeoEngagementTracker />
      <CookieConsent />
      <FloatingWhatsAppButton />
        <ErrorBoundary>
        <Routes>
          <Route path="/doki-logos" element={<DokiLogos />} />
          {/* Mobile Routes */}
          {isNative && (
            <Route path="/mobile" element={<MobileLayout />}>
              <Route index element={<Navigate to="/mobile/home" replace />} />
              <Route path="home" element={<MobileHome />} />
              <Route path="search" element={<MobileSearch />} />
              <Route path="specialist/:id" element={<MobileSpecialistDetail />} />
              <Route path="booking/:specialistId" element={<MobileBooking />} />
              <Route path="appointments" element={<MobileAppointments />} />
              <Route path="tests" element={<MobileTests />} />
              <Route path="tests/:testId" element={<MobileTestTaker />} />
              <Route path="profile" element={<MobileProfile />} />
              <Route path="login" element={<MobileLogin />} />
              <Route path="dashboard" element={<MobileDashboard />} />
              <Route path="specialist-appointments" element={<MobileSpecialistAppointments />} />
              <Route path="specialist-appointments/new" element={<MobileSpecialistNewAppointment />} />
              <Route path="specialist-clients" element={<MobileSpecialistClients />} />
              <Route path="specialist-profile" element={<MobileSpecialistProfile />} />
              <Route path="specialist-blog" element={<MobileSpecialistBlog />} />
              <Route path="specialist-contracts" element={<MobileSpecialistContracts />} />
              <Route path="specialist-support" element={<MobileSpecialistSupport />} />
              <Route path="specialist-subscription" element={<MobileSpecialistSubscription />} />
              <Route path="specialist-referrals" element={<MobileSpecialistReferrals />} />
              <Route path="specialist-portfolio" element={<MobileSpecialistPortfolio />} />
              <Route path="blog" element={<MobileBlog />} />
              <Route path="blog/:slug" element={<MobileBlogDetail />} />
              <Route path="register" element={<SpecialistRegistration />} />
              <Route path="signup" element={<MobileSignup />} />
              <Route path="patient-dashboard" element={<MobilePatientDashboard />} />
              <Route path="patient-appointments" element={<MobilePatientAppointments />} />
              <Route path="patient-favorites" element={<MobilePatientFavorites />} />
              <Route path="patient-profile" element={<MobilePatientProfile />} />
              <Route path="patient-tests" element={<MobilePatientTests />} />
            </Route>
          )}

          {/* Native: blog detay için /blog/:slug → mobil detay rotasına yönlendir */}
          {isNative && (
            <Route path="/blog/:slug" element={<MobileBlogDetailRedirect />} />
          )}

          {/* Native: ödeme & yasal sayfalara erişim (kayıt akışı için gerekli) */}
          {isNative && (
            <>
              <Route path="/odeme/:packageType" element={<Checkout />} />
              <Route path="/odeme-sayfasi" element={<Checkout />} />
              <Route path="/aktif-odeme" element={<Checkout fixedPackage="aktif-odeme" />} />
              <Route path="/abonelik-devami" element={<Checkout fixedPackage="abonelik-devami" />} />
              <Route path="/odeme-linki" element={<Checkout fixedPackage="odeme-linki" />} />
              <Route path="/blog/aktif-odeme" element={<Navigate to="/aktif-odeme" replace />} />
              <Route path="/blog/abonelik-devami" element={<Navigate to="/abonelik-devami" replace />} />
              <Route path="/blog/odeme-linki" element={<Navigate to="/odeme-linki" replace />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/checkout/:packageType" element={<Checkout />} />
              <Route path="/odeme-basarili" element={<PaymentSuccess />} />
              <Route path="/payment-success" element={<PaymentSuccess />} />
              <Route path="/gizlilik-politikasi" element={<Privacy />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/aydinlatma-metni" element={legalCandidate("disclosure") ? <LegalPage document="disclosure" /> : <DisclosureText />} />
              <Route path="/disclosure-text" element={legalCandidate("disclosure") ? <LegalPage document="disclosure" /> : <DisclosureText />} />
              <Route path="/acik-riza" element={legalCandidate("consent") ? <LegalPage document="consent" /> : <ExplicitConsent />} />
              <Route path="/cagri-merkezi-aydinlatma-metni" element={legalCandidate("call") ? <LegalPage document="call" /> : <NotFound />} />
              <Route path="/kvkk-taslak/:doc" element={<LegalDraft />} />
              <Route path="/explicit-consent" element={legalCandidate("consent") ? <LegalPage document="consent" /> : <ExplicitConsent />} />
              <Route path="/ziyaretci-danisman-sozlesmesi" element={<VisitorConsultantAgreement />} />
              <Route path="/visitor-consultant-agreement" element={<VisitorConsultantAgreement />} />
              <Route path="/mesafeli-satis-sozlesmesi" element={<DistanceSalesContract />} />
              <Route path="/distance-sales-contract" element={<DistanceSalesContract />} />
              <Route path="/kayit-ol" element={<SpecialistRegistration />} />
              <Route path="/sesli-asistan" element={<VoiceAssistant />} />
            </>
          )}

          {/* Redirect root to mobile if native */}
          {isNative ? (
            <Route path="/" element={<Navigate to="/mobile/home" replace />} />
          ) : (
            <>
              {/* Web Routes */}
              <Route path="/" element={<Index />} />
              <Route path="/about" element={<About />} />
              <Route path="/hakkimizda" element={<About />} />
              <Route path="/iletisim" element={<Contact />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/blog" element={<Navigate to="/blog" replace />} />
              <Route path="/blog/partner-giris" element={<Navigate to="/partner-giris" replace />} />
              <Route path="/blog/partner" element={<Navigate to="/partner" replace />} />
              <Route path="/blog/ozel-firsat" element={<Navigate to="/ozel-firsat" replace />} />
              <Route path="/blog/kayit-linki" element={<Navigate to="/kayit-linki" replace />} />
              <Route path="/blog/bu-aya-ozel" element={<Navigate to="/bu-aya-ozel" replace />} />
              <Route path="/blog/danismanlik-randevusu-al" element={<Navigate to="/danismanlik-randevusu-al" replace />} />
              <Route path="/danismanlik-randevusu-al" element={<DanismanlikRandevusuAl />} />
              <Route path="/blog/:slug" element={<BlogDetail />} />
              <Route path="/yazilar/:slug" element={<LegacyBlogRedirect />} />
              <Route path="/uzmanlar" element={<DoctorList />} />
              <Route path="/:specialtySlug/:doctorName/uzmani-degerlendir" element={<SpecialistReviewPage />} />
              <Route path="/:specialtySlug/:doctorName" element={<DoctorProfile />} />
              <Route path="/randevu-al/:specialtySlug/:doctorName" element={<BookAppointment />} />
              <Route path="/randevu-sayfasi" element={<RandevuSayfasi />} />
              <Route path="/uzmanlik/:specialty" element={<SpecialtyRoute />} />
              <Route path="/paketler" element={<Navigate to="/kayit-linki" replace />} />
              
              <Route path="/kampanyali-paket" element={<Navigate to="/kayit-linki" replace />} />
              <Route path="/kampanyali-premium-paket" element={<Navigate to="/kayit-linki" replace />} />
              <Route path="/indirimli-paket" element={<Navigate to="/kayit-linki" replace />} />
              <Route path="/bu-aya-ozel" element={<Navigate to="/kayit-linki" replace />} />
              <Route path="/ozel-firsat" element={<SpecialOfferNew />} />
              <Route path="/kayit-linki" element={<RegistrationLinkOffer />} />
              <Route path="/odeme/:packageType" element={<Checkout />} />
              <Route path="/odeme-sayfasi" element={<Checkout />} />
              <Route path="/aktif-odeme" element={<Checkout fixedPackage="aktif-odeme" />} />
              <Route path="/abonelik-devami" element={<Checkout fixedPackage="abonelik-devami" />} />
              <Route path="/odeme-linki" element={<Checkout fixedPackage="odeme-linki" />} />
              <Route path="/blog/aktif-odeme" element={<Navigate to="/aktif-odeme" replace />} />
              <Route path="/blog/abonelik-devami" element={<Navigate to="/abonelik-devami" replace />} />
              <Route path="/blog/odeme-linki" element={<Navigate to="/odeme-linki" replace />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/checkout/:packageType" element={<Checkout />} />
              <Route path="/odeme-basarili" element={<PaymentSuccess />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/gizlilik-politikasi" element={<Privacy />} />
              <Route path="/disclosure-text" element={legalCandidate("disclosure") ? <LegalPage document="disclosure" /> : <DisclosureText />} />
              <Route path="/aydinlatma-metni" element={legalCandidate("disclosure") ? <LegalPage document="disclosure" /> : <DisclosureText />} />
              <Route path="/acik-riza" element={legalCandidate("consent") ? <LegalPage document="consent" /> : <ExplicitConsent />} />
              <Route path="/cagri-merkezi-aydinlatma-metni" element={legalCandidate("call") ? <LegalPage document="call" /> : <NotFound />} />
              <Route path="/kvkk-taslak/:doc" element={<LegalDraft />} />
              <Route path="/explicit-consent" element={legalCandidate("consent") ? <LegalPage document="consent" /> : <ExplicitConsent />} />
              <Route path="/mesafeli-satis-sozlesmesi" element={<DistanceSalesContract />} />
              <Route path="/visitor-consultant-agreement" element={<VisitorConsultantAgreement />} />
              <Route path="/ziyaretci-danisan-sozlesmesi" element={<VisitorConsultantAgreement />} />
              <Route path="/comment-rules" element={<CommentRules />} />
              <Route path="/yorum-kurallari" element={<CommentRules />} />
              <Route path="/sss" element={<SSS />} />
              <Route path="/sikca-sorulan-sorular" element={<SSS />} />
              <Route path="/anasayfa" element={<Landing />} />
              <Route path="/giris-yap" element={<LoginPage />} />
              <Route path="/sifre-sifirla" element={<ResetPassword />} />
              <Route path="/kayit-ol" element={<SpecialistRegistration />} />
              <Route path="/sesli-asistan" element={<VoiceAssistant />} />
              <Route path="/uye-ol" element={<PatientSignup />} />
              <Route path="/danisan-giris" element={<PatientLogin />} />
              <Route path="/danisan-paneli" element={<PatientDashboard />} />

              {/* Partner Portal */}
              <Route path="/partner-giris" element={<PartnerLogin />} />
              <Route path="/partner" element={<PartnerDashboard />} />
              
              
              {/* Panel is one self-contained workspace; cards never fetch another page chunk. */}
              <Route path="/divan_paneli/*" element={<AdminWorkspace />} />
              <Route path="/kariyer" element={<Career />} />
              
                
              {/* Test Routes */}
              <Route path="/test/:testId" element={<TestInterface />} />
              <Route path="/test/:testId/:specialistId" element={<TestInterface />} />
              <Route path="/test-al/:testId" element={<TestTaking />} />
              <Route path="/test-al/:testId/:specialistId" element={<TestTaking />} />
              <Route path="/test-sonuc/:testId/:specialistId" element={<TestResult />} />
              <Route path="/:specialtySlug/:specialistName/test/:testId" element={<TestInterface />} />
              <Route path="/:specialtySlug/:specialistName/uzmani-degerlendir" element={<SpecialistReviewPage />} />
              <Route path="/:specialtySlug/:specialistName" element={<DoctorProfile />} />
              
              {/* Doctor Routes */}
              <Route path="/doktor-paneli" element={<DoctorDashboard />} />
              
              {/* Dynamic catch-all for legacy blog slugs - handled by .htaccess in production */}
              
              <Route path="*" element={<NotFound />} />
            </>
          )}
        </Routes>
        </ErrorBoundary>
      <SiteFooter />
    </>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </TooltipProvider>
      </HelmetProvider>
    </QueryClientProvider>
  );
}

export default App;
