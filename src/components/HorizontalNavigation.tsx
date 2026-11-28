import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { X, ChevronRight, Menu, Search, Home, Users, BadgePercent, BookOpen, Phone, LogIn, MessageCircle } from "lucide-react";
import { iconUrl } from "@/components/home/media";
import "./site-header.css";

import { AdminTopBar } from "./AdminTopBar";
import RegistrationForm from "./RegistrationForm";
import { useIsMobile } from "@/hooks/use-mobile";
import { useUserRole } from "@/hooks/useUserRole";

export function HorizontalNavigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const { user, userProfile: roleProfile, loading: isLoading } = useUserRole();
  const userRole = roleProfile?.role ?? null;
  const isLoggedIn = Boolean(user);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const authInitialized = !isLoading;
  const isMobile = useIsMobile();

  const handleLogoError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    console.log('Navigation logo yüklenemedi, metin logo gösterilecek');
    const img = e.target as HTMLImageElement;
    // Eğer logo yüklenmezse metin logo göster
    img.style.display = 'none';
    const parent = img.parentElement;
    if (parent) {
      parent.innerHTML = '<div class="text-lg font-bold text-blue-600">Doktorum Ol</div>';
    }
  };

  const fetchUserProfile = async (userId: string) => {
    try {
      if (userRole === 'specialist') {
          const { data: specialistProfile } = await supabase
            .from('specialists')
            .select('profile_picture, name')
            .eq('user_id', userId)
            .maybeSingle();
          
          if (specialistProfile) {
            setUserProfile(specialistProfile);
          } else {
            if (user?.email) {
              const { data: specialistByEmail } = await supabase
                .from('specialists')
                .select('profile_picture, name')
                .eq('email', user.email)
                .maybeSingle();
              setUserProfile(specialistByEmail || null);
            }
          }
      } else if (userRole === 'patient') {
        const { data: patient } = await supabase
          .from('patient_profiles')
          .select('full_name, profile_picture')
          .eq('user_id', userId)
          .maybeSingle();
        setUserProfile(patient ? { name: patient.full_name, profile_picture: patient.profile_picture } : null);
      } else {
        setUserProfile(null);
      }
    } catch (error) {
      console.log('Profile fetch error:', error);
      setUserProfile(null);
    }
  };

  useEffect(() => {
    // Yalnızca avatar gösterilen rollerde profil çekilir; diğer rollerde
    // (admin, staff, muhasebe...) gereksiz sorgu ve re-render oluşmaz.
    if (!user || (userRole !== 'specialist' && userRole !== 'patient')) {
      setUserProfile((prev: any) => (prev === null ? prev : null));
      return;
    }
    void fetchUserProfile(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, userRole]);

  const isActive = (path: string) => currentPath === path;

  const handleProfileClick = () => {
    // Auth tam initialize olmamışsa veya loading devam ediyorsa işlem yapma
    if (!authInitialized || isLoading) {
      return;
    }
    
    
    if (isLoggedIn && userRole === 'specialist') {
      navigate("/doktor-paneli");
    } else if (isLoggedIn && (userRole === 'admin' || userRole === 'staff')) {
      navigate("/divan_paneli/dashboard");
    } else if (isLoggedIn && userRole === 'patient') {
      navigate("/danisan-paneli");
    } else {
      navigate("/giris-yap");
    }
    setIsMobileMenuOpen(false);
  };

  const getUserInitials = () => {
    if (userProfile?.name) {
      return userProfile.name.split(' ').map((n: string) => n[0]).join('').toUpperCase();
    }
    return 'U';
  };

  // Show specialist profile if conditions are met
  const shouldShowSpecialistProfile = authInitialized && !isLoading && isLoggedIn && userRole === 'specialist';


  const navigationItems = [
    { path: "/", label: "Anasayfa", Icon: Home },
    { path: "/uzmanlar", label: "Uzmanlar", Icon: Users },
    { path: "/kayit-linki", label: "Fiyatlandırma", Icon: BadgePercent },
    { path: "/blog", label: "Blog", Icon: BookOpen },
    { path: "/iletisim", label: "İletişim", Icon: Phone }
  ];

  const handleMenuItemClick = () => {
    setIsMobileMenuOpen(false);
  };

  // Tam ekran menü açıkken arka plan kaydırmasını kilitle
  useEffect(() => {
    if (isMobileMenuOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isMobileMenuOpen]);


  const active = (path: string) => (path === "/" ? currentPath === "/" : currentPath === path || currentPath.startsWith(path + "/"));
  const showPanel = shouldShowSpecialistProfile || (authInitialized && !isLoading && isLoggedIn && userRole === "patient");
  const panelLabel = userRole === "patient" ? "Danışan Paneli" : "Uzman Paneli";
  const go = (to: string) => { navigate(to); setIsMobileMenuOpen(false); };

  return (
    <>
      <AdminTopBar userRole={userRole} />
      <header className="sh-header">
        <div className="sh-inner">
          <Link to="/" className="sh-logo" aria-label="Doktorum Ol ana sayfa" onClick={handleMenuItemClick}>
            <img src="/logo.webp" alt="Doktorum Ol" width="412" height="98" loading="eager" />
          </Link>
          <nav className="sh-nav" aria-label="Ana menü">
            {navigationItems.map(({ path, label, Icon }) => (
              <Link key={path} to={path} className={active(path) ? "sh-active" : ""} aria-current={active(path) ? "page" : undefined}>
                <Icon size={17} strokeWidth={1.8} />{label}
              </Link>
            ))}
          </nav>
          <div className="sh-right">
            <button type="button" className="sh-icon" aria-label="Uzman ara" onClick={() => go("/uzmanlar")}><Search size={19} /></button>
            {!authInitialized && <div className="sh-skel" />}
            {showPanel && (
              <button type="button" className="sh-profile" onClick={handleProfileClick}>
                <Avatar className="h-9 w-9">
                  <AvatarImage src={userProfile?.profile_picture || undefined} alt="Profil" />
                  <AvatarFallback className="bg-[image:var(--home-button-gradient)] text-primary-foreground text-sm">{getUserInitials()}</AvatarFallback>
                </Avatar>
                <span><strong>{userProfile?.name || (userRole === "patient" ? "Danışan" : "Dr. Uzman")}</strong><small>{panelLabel}</small></span>
              </button>
            )}
            {authInitialized && !isLoggedIn && (
              <>
                <Link to="/kayit-ol" className="sh-signup">Üye Ol</Link>
                <Link to="/giris-yap" className="sh-login"><LogIn size={17} />Giriş Yap</Link>
              </>
            )}
            <button type="button" className="sh-burger" aria-label="Menüyü aç" aria-expanded={isMobileMenuOpen} onClick={() => setIsMobileMenuOpen(true)}><Menu size={21} /></button>
          </div>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="sh-mobile" role="dialog" aria-modal="true" aria-label="Mobil menü">
          <div className="sh-m-top">
            <Link to="/" className="sh-m-logo" onClick={handleMenuItemClick}><img src="/logo.webp" alt="Doktorum Ol" width="412" height="98" /></Link>
            <button type="button" className="sh-m-close" aria-label="Menüyü kapat" onClick={() => setIsMobileMenuOpen(false)}><X size={22} /></button>
          </div>
          <nav className="sh-m-nav" aria-label="Mobil ana menü">
            {navigationItems.map(({ path, label }, i) => (
              <Link key={path} to={path} onClick={handleMenuItemClick} className={active(path) ? "sh-m-active" : ""}>
                <small>{String(i + 1).padStart(2, "0")}</small>{label}
              </Link>
            ))}
          </nav>
          <img className="sh-m-art" src={iconUrl} alt="" aria-hidden="true" />
          <div className="sh-m-bottom">
            {showPanel ? (
              <button type="button" className="sh-m-btn sh-m-btn-light" onClick={handleProfileClick}>{panelLabel}<ChevronRight size={18} /></button>
            ) : authInitialized && !isLoggedIn ? (
              <div className="sh-m-actions">
                <button type="button" className="sh-m-btn sh-m-btn-light" onClick={() => go("/giris-yap")}>Giriş Yap</button>
                <button type="button" className="sh-m-btn sh-m-btn-ghost" onClick={() => go("/kayit-ol")}>Üye Ol</button>
              </div>
            ) : null}
            <div className="sh-m-contact">
              <a href="tel:05308232275"><Phone size={17} />0530 823 22 75</a>
              <a href="https://wa.me/905308232275" target="_blank" rel="noopener noreferrer"><MessageCircle size={17} />WhatsApp</a>
            </div>
          </div>
        </div>
      )}

      <RegistrationForm isOpen={showRegistrationForm} onClose={() => setShowRegistrationForm(false)} />
    </>
  );
}
