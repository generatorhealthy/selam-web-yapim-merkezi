import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserRole } from "@/hooks/useUserRole";
import { useAdminActivityTracker } from "@/hooks/useAdminActivityTracker";
import {
  Users, UserPlus, Calendar, FileText, MessageSquare, ShoppingCart, BarChart3, Trophy, Scale, DollarSign,
  UserCheck, ArrowRight, ArrowUpRight, Sparkles, Zap, ClipboardCheck, Activity, Clock, MessageCircle, Phone,
  Database, Map, Image, Share2, HardDrive, CreditCard, Shield, Mail, ShieldCheck, Smartphone, Server,
  Briefcase, Handshake, TrendingUp, Search, Bell, ChevronDown, ChevronRight, Star, LayoutGrid, List,
  LogOut, ExternalLink, Home, Menu, X, Megaphone, Settings, Wallet, Globe,
} from "lucide-react";
import "./admin-dashboard.css";

type CategoryKey = "uzman" | "danisan" | "satis" | "iletisim" | "icerik" | "hukuk" | "ekip" | "sistem";

const CATEGORIES: { key: CategoryKey; name: string; nav: string; bg: string; fg: string; icon: typeof Users }[] = [
  { key: "uzman", name: "Uzmanlar", nav: "Uzmanlar", bg: "#eef3ff", fg: "#1a3ee9", icon: Users },
  { key: "danisan", name: "Danışanlar & Randevu", nav: "Danışanlar", bg: "#e6f5ff", fg: "#0b84c6", icon: Calendar },
  { key: "satis", name: "Satış & Ödemeler", nav: "Satış", bg: "#e9f8ee", fg: "#178a46", icon: Wallet },
  { key: "iletisim", name: "İletişim", nav: "İletişim", bg: "#e4f9ec", fg: "#12a150", icon: MessageCircle },
  { key: "icerik", name: "İçerik, SEO & Pazarlama", nav: "İçerik", bg: "#f2eeff", fg: "#6d4ae0", icon: Megaphone },
  { key: "hukuk", name: "Hukuk & Sözleşmeler", nav: "Hukuk", bg: "#fff0f4", fg: "#d93d6a", icon: Scale },
  { key: "ekip", name: "Ekip & Kullanıcılar", nav: "Ekip", bg: "#fff3ec", fg: "#d4602a", icon: Briefcase },
  { key: "sistem", name: "Sistem & Loglar", nav: "Sistem", bg: "#f0f2f7", fg: "#4b5068", icon: Settings },
];

// Route → category. Anything unmapped falls back to "sistem" so no module is ever dropped.
const ROUTE_CATEGORY: Record<string, CategoryKey> = {
  specialists: "uzman", "specialists/add": "uzman", "quick-register": "uzman", "uzman-basvurulari": "uzman",
  "specialist-applications": "uzman", "incomplete-registrations": "uzman", tests: "uzman", "success-statistics": "uzman", partners: "uzman",
  "meta-leads": "danisan", "client-referrals": "danisan", "client-calendar": "danisan", appointments: "danisan",
  customers: "danisan", reviews: "danisan", "call-reports": "danisan",
  orders: "satis", "orders/new": "satis", packages: "satis", "registration-analytics": "satis", "banka-havalesi-bildirimleri": "satis",
  "kart-abonelikleri": "satis", "garanti-odemeleri": "satis", "cancellation-fees": "satis", accounting: "satis",
  whatsapp: "iletisim", "whatsapp-bulk": "iletisim", "whatsapp-bot": "iletisim", "sms-management": "iletisim",
  "pbx-management": "iletisim", "bulk-email": "iletisim", "support-tickets": "iletisim",
  blog: "icerik", "seo-content": "icerik", "kelime-siralayici": "icerik", sitemap: "icerik", "instagram-posts": "icerik",
  "social-media": "icerik", "lead-intelligence": "icerik", "image-converter": "icerik", "ai-assistant": "icerik",
  "legal-proceedings": "hukuk", "legal-evidence": "hukuk", contracts: "hukuk", "pre-info-form": "hukuk", "consent-logs": "hukuk",
  users: "ekip", "users/create": "ekip", "employee-salaries": "ekip", "staff-attendance": "ekip", "career-applications": "ekip",
  "log-management": "sistem", "admin-activity-logs": "sistem", "mobile-activity-logs": "sistem", "email-logs": "sistem",
  "database-backup": "sistem", "panel-guvenligi": "sistem",
};
const categoryOf = (route: string): CategoryKey => ROUTE_CATEGORY[route.replace("/divan_paneli/", "")] ?? "sistem";
const catMeta = (k: CategoryKey) => CATEGORIES.find((c) => c.key === k)!;

const QUICK = [
  { title: "Siparişler", route: "/divan_paneli/orders" },
  { title: "Müşteri Yönetimi", route: "/divan_paneli/customers" },
  { title: "Hukuki İşlemler", route: "/divan_paneli/legal-proceedings" },
  { title: "Hoppa Ödemeleri", route: "/divan_paneli/kart-abonelikleri" },
  { title: "Garanti BBVA Ödemeleri", route: "/divan_paneli/garanti-odemeleri" },
  { title: "Panel Güvenliği", route: "/divan_paneli/panel-guvenligi" },
  { title: "Görüşme Raporları", route: "/divan_paneli/call-reports" },
  { title: "Sözleşmeler", route: "/divan_paneli/contracts" },
  { title: "Danışan Takvimi", route: "/divan_paneli/client-calendar" },
  { title: "Uzman Başvuruları", route: "/divan_paneli/specialist-applications" },
  { title: "E-posta Logları", route: "/divan_paneli/email-logs" },
  { title: "Santral Hizmeti", route: "/divan_paneli/pbx-management" },
];

const FAVORITES = ["/divan_paneli/specialists", "/divan_paneli/appointments", "/divan_paneli/orders", "/divan_paneli/seo-content"];

const istanbulDate = (offsetDays = 0) => {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(d);
};
const last7 = () => Array.from({ length: 7 }, (_, i) => istanbulDate(i - 6));
const dayOf = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date(iso));
const series = (dates: string[]) => { const days = last7(); return days.map((d) => dates.filter((x) => x === d).length); };
const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `${m} dk`;
  if (m < 1440) return `${Math.round(m / 60)} sa`;
  return `${Math.round(m / 1440)} gün`;
};
const countOf = async (q: PromiseLike<{ count: number | null; error: unknown }>) => { const r = await q; return r.error ? null : r.count ?? 0; };

const Spark = ({ values }: { values: number[] }) => {
  const max = Math.max(1, ...values);
  return (
    <div className="adb-spark" aria-hidden>
      {values.map((v, i) => <span key={i} className={i === values.length - 1 ? "is-last" : ""} style={{ height: `${Math.max(12, (v / max) * 100)}%` }} />)}
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { userProfile, user, loading } = useUserRole();
  useAdminActivityTracker(userProfile);
  const [newApplicationCount, setNewApplicationCount] = useState(0);
  const [pendingAppointmentCount, setPendingAppointmentCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const query = params.get("q") ?? "";
  const view = params.get("gorunum") === "kart" ? "kart" : "liste";
  const setParam = (k: string, v: string) => setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true });

  useEffect(() => {
    if (!userProfile || !['admin', 'staff'].includes(userProfile.role)) return;
    let disposed = false;
    const refresh = async () => {
      const { count, error } = await supabase.from('appointments')
        .select('id', { count: 'exact', head: true })
        .eq('created_by_specialist', false).eq('status', 'pending').eq('admin_review_required', true).is('admin_released_at', null);
      if (!disposed && !error && count !== null) setPendingAppointmentCount(count);
    };
    void refresh();
    const channel = supabase.channel(`admin-appointment-count-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, () => { void refresh(); })
      .subscribe(() => { void refresh(); });
    const onFocus = () => { void refresh(); };
    window.addEventListener('focus', onFocus);
    return () => { disposed = true; window.removeEventListener('focus', onFocus); void supabase.removeChannel(channel); };
  }, [user?.id, userProfile?.role]);

  const openPanelPage = (route: string, openInNewTab = false) => {
    if (openInNewTab) { window.open(route, '_blank', 'noopener,noreferrer'); return; }
    navigate(route);
  };

  useEffect(() => {
    if (!userProfile || (userProfile.role !== 'admin' && userProfile.role !== 'staff')) return;
    const fetchNewApplications = async () => {
      const { count, error } = await supabase.from('specialist_applications').select('*', { count: 'exact', head: true }).eq('status', 'yeni');
      if (!error && count !== null) setNewApplicationCount(count);
    };
    fetchNewApplications();
    const channel = supabase.channel('admin-application-notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'specialist_applications' }, () => setNewApplicationCount((p) => p + 1))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'specialist_applications' }, () => fetchNewApplications())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [userProfile]);

  useEffect(() => {
    if (!userProfile || userProfile.role !== 'admin') return;
    const channel = supabase.channel('admin-order-notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        toast.success("Yeni Sipariş Alındı!", {
          description: `${payload.new.customer_name} tarafından ${payload.new.package_name} siparişi verildi.`,
          duration: 10000,
          action: { label: "Siparişleri Görüntüle", onClick: () => openPanelPage("/divan_paneli/orders") },
        });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [userProfile]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); searchRef.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isAdmin = userProfile?.role === 'admin';
  const isStaff = userProfile?.role === 'staff';
  const isLegal = userProfile?.role === 'legal';
  const isMuhasebe = userProfile?.role === 'muhasebe';

  // Live summaries: admin only (same data visibility as before — other roles never saw these counts).
  const kpis = useQuery({
    queryKey: ["adb-kpis", user?.id],
    enabled: isAdmin,
    refetchInterval: 60000,
    queryFn: async () => {
      const from = istanbulDate(-6);
      const fromIso = new Date(Date.now() - 7 * 86400000).toISOString();
      const [appt, apps, bank, tickets] = await Promise.all([
        supabase.from("appointments").select("appointment_date").gte("appointment_date", from).lte("appointment_date", istanbulDate()).limit(2000),
        supabase.from("specialist_applications").select("created_at").gte("created_at", fromIso).limit(2000),
        supabase.from("bank_transfer_notifications").select("created_at,status").gte("created_at", fromIso).limit(2000),
        supabase.from("support_tickets").select("created_at").gte("created_at", fromIso).limit(2000),
      ]);
      const [bankOpen, ticketsOpen] = await Promise.all([
        countOf(supabase.from("bank_transfer_notifications").select("id", { count: "exact", head: true }).eq("status", "unmatched")),
        countOf(supabase.from("support_tickets").select("id", { count: "exact", head: true }).eq("status", "open")),
      ]);
      const apptSeries = appt.error ? null : series((appt.data ?? []).map((r: any) => r.appointment_date));
      return {
        appt: apptSeries, apptToday: apptSeries ? apptSeries[6] : null,
        apps: apps.error ? null : series((apps.data ?? []).map((r: any) => dayOf(r.created_at))),
        bank: bank.error ? null : series((bank.data ?? []).filter((r: any) => r.status === "unmatched").map((r: any) => dayOf(r.created_at))),
        bankOpen,
        tickets: tickets.error ? null : series((tickets.data ?? []).map((r: any) => dayOf(r.created_at))),
        ticketsOpen,
      };
    },
  });

  const pending = useQuery({
    queryKey: ["adb-pending", user?.id],
    enabled: isAdmin,
    refetchInterval: 60000,
    queryFn: async () => {
      const [tests, bank, reviews, incomplete] = await Promise.all([
        countOf(supabase.from("tests").select("id", { count: "exact", head: true }).eq("status", "pending")),
        countOf(supabase.from("bank_transfer_notifications").select("id", { count: "exact", head: true }).eq("status", "unmatched")),
        countOf(supabase.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending")),
        supabase.rpc("get_incomplete_registrations" as any, { p_days: 30 }).then((r) => (r.error ? null : ((r.data as unknown[]) ?? []).length)),
      ]);
      return { tests, bank, reviews, incomplete };
    },
  });

  const activity = useQuery({
    queryKey: ["adb-activity", user?.id],
    enabled: isAdmin,
    refetchInterval: 60000,
    queryFn: async () => {
      const { data, error } = await supabase.from("admin_activity_logs")
        .select("id,action_type,user_name,user_email,page_title,details,created_at")
        .order("created_at", { ascending: false }).limit(5);
      if (error) throw error;
      return data ?? [];
    },
  });

  const system = useQuery({
    queryKey: ["adb-system", user?.id],
    enabled: isAdmin,
    refetchInterval: 300000,
    queryFn: async () => {
      const [backup, mail, gate, sitemap] = await Promise.all([
        supabase.from("database_backups").select("backup_timestamp,backup_status").order("backup_timestamp", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("brevo_email_logs").select("created_at").order("created_at", { ascending: false }).limit(1).maybeSingle(),
        supabase.functions.invoke("panel-gate-admin", { body: { action: "status" } }).catch(() => ({ data: null, error: true })),
        fetch("/sitemap.xml", { method: "HEAD", cache: "no-store" }).then((r) => r.ok).catch(() => false),
      ]);
      const b = (backup as any).data as { backup_timestamp: string; backup_status: string } | null;
      const m = (mail as any).data as { created_at: string } | null;
      const backupOk = !!b && Date.now() - new Date(b.backup_timestamp).getTime() < 36 * 3600000 && b.backup_status !== "failed";
      const mailOk = !!m && Date.now() - new Date(m.created_at).getTime() < 3 * 86400000;
      const gateOn = (gate as any)?.data?.enabled === true;
      return {
        items: [
          { label: "Veritabanı yedeği", value: b ? new Date(b.backup_timestamp).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "Kayıt yok", ok: backupOk },
          { label: "Sitemap", value: sitemap ? "Erişilebilir" : "Ulaşılamıyor", ok: !!sitemap },
          { label: "Brevo e-posta", value: mailOk ? "Aktif" : "Son 3 gün gönderim yok", ok: mailOk },
          { label: "Panel güvenliği", value: gateOn ? "2FA açık" : "2FA kapalı", ok: gateOn },
        ],
      };
    },
  });

  const adminCards = [
    {
      title: "Kurumsal İş Ortakları",
      description: "Referans kodu ile uzman getiren partner kurumlar, komisyonlar ve ödemeler",
      icon: Handshake,
      gradient: "from-blue-500 via-indigo-500 to-purple-600",
      bgGradient: "from-blue-50 to-indigo-50",
      shadowColor: "shadow-blue-500/30",
      route: "/divan_paneli/partners",
      buttonText: "İş Ortaklarını Yönet",
      adminOnly: true
    },
    {
      title: "Instagram Paylaşımları",
      description: "Aktif uzmanlar için otomatik üretilen 3 Instagram görselini görüntüle, indir, yeniden üret",
      icon: Sparkles,
      gradient: "from-pink-500 via-rose-500 to-fuchsia-600",
      bgGradient: "from-pink-50 to-fuchsia-50",
      shadowColor: "shadow-pink-500/30",
      route: "/divan_paneli/instagram-posts",
      buttonText: "Instagram Paylaşımlarını Aç",
      adminOnly: true
    },
    {
      title: "SEO Çalışmaları",
      description: "Branş bazlı anahtar kelime planla, AI ile 700+ kelimelik içerikleri otomatik üret ve blog'a yayınla",
      icon: Sparkles,
      gradient: "from-purple-500 via-pink-500 to-rose-600",
      bgGradient: "from-purple-50 to-pink-50",
      shadowColor: "shadow-purple-500/30",
      route: "/divan_paneli/seo-content",
      buttonText: "SEO Merkezini Aç",
      adminOnly: true
    },
    {
      title: "Kullanıcı Yönetimi",
      description: "",
      icon: Users,
      gradient: "from-blue-500 via-blue-600 to-indigo-600",
      bgGradient: "from-blue-50 to-indigo-50",
      shadowColor: "shadow-blue-500/20",
      route: "/divan_paneli/users",
      buttonText: "Kullanıcıları Görüntüle",
      adminOnly: true
    },
    {
      title: "Kullanıcı Oluştur",
      description: "Yeni kullanıcı hesabı oluştur",
      icon: UserPlus,
      gradient: "from-emerald-500 via-green-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-50",
      shadowColor: "shadow-emerald-500/20",
      route: "/divan_paneli/users/create",
      buttonText: "Yeni Kullanıcı",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Hızlı Kayıt (AI)",
      description: "Bilgileri yapıştır, AI hem kullanıcı hem uzman profili oluştursun",
      icon: Zap,
      gradient: "from-fuchsia-500 via-purple-500 to-indigo-600",
      bgGradient: "from-fuchsia-50 to-indigo-50",
      shadowColor: "shadow-fuchsia-500/30",
      route: "/divan_paneli/quick-register",
      buttonText: "Hızlı Kayıt Başlat",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Test Yönetimi",
      description: "Uzman testlerini onayla, düzenle veya sil",
      icon: ClipboardCheck,
      gradient: "from-cyan-500 via-blue-500 to-indigo-600",
      bgGradient: "from-cyan-50 to-indigo-50",
      shadowColor: "shadow-cyan-500/20",
      route: "/divan_paneli/tests",
      buttonText: "Testleri Yönet",
      adminOnly: true
    },
    {
      title: "Paket Yönetimi",
      description: "Paketlerin fiyatlarını ve özelliklerini yönet",
      icon: ShoppingCart,
      gradient: "from-purple-500 via-violet-500 to-indigo-600",
      bgGradient: "from-purple-50 to-indigo-50",
      shadowColor: "shadow-purple-500/20",
      route: "/divan_paneli/packages",
      buttonText: "Paketleri Yönet",
      adminOnly: true
    },
    {
      title: "Ön Bilgilendirme Formu",
      description: "Sözleşme ön bilgilendirme formunu düzenle",
      icon: FileText,
      gradient: "from-purple-500 via-pink-500 to-rose-600",
      bgGradient: "from-purple-50 to-rose-50",
      shadowColor: "shadow-purple-500/20",
      route: "/divan_paneli/pre-info-form",
      buttonText: "Formu Düzenle",
      adminOnly: true
    },
    {
      title: "Uzman Yönetimi",
      description: "Uzmanları görüntüle ve yönet",
      icon: Users,
      gradient: "from-purple-500 via-violet-500 to-purple-600",
      bgGradient: "from-purple-50 to-violet-50",
      shadowColor: "shadow-purple-500/20",
      route: "/divan_paneli/specialists",
      buttonText: "Uzmanları Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Uzman Ekle",
      description: "Sisteme yeni uzman ekle",
      icon: UserPlus,
      gradient: "from-indigo-500 via-blue-500 to-cyan-600",
      bgGradient: "from-indigo-50 to-cyan-50",
      shadowColor: "shadow-indigo-500/20",
      route: "/divan_paneli/specialists/add",
      buttonText: "Yeni Uzman Ekle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Danışan Yönlendirme Sistemi",
      description: "Meta reklamlarından gelen danışan başvuruları",
      icon: UserCheck,
      gradient: "from-rose-500 via-pink-500 to-fuchsia-600",
      bgGradient: "from-rose-50 to-fuchsia-50",
      shadowColor: "shadow-rose-500/20",
      route: "/divan_paneli/meta-leads",
      buttonText: "Başvuruları Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Uzman Başvuru Sistemi",
      description: "Meta reklamlarından gelen uzman başvuruları",
      icon: Briefcase,
      gradient: "from-indigo-500 via-violet-500 to-purple-600",
      bgGradient: "from-indigo-50 to-purple-50",
      shadowColor: "shadow-indigo-500/20",
      route: "/divan_paneli/uzman-basvurulari",
      buttonText: "Başvuruları Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Danışan Yönlendirme",
      description: "Aylık danışan yönlendirme takibi",
      icon: UserCheck,
      gradient: "from-orange-500 via-amber-500 to-yellow-600",
      bgGradient: "from-orange-50 to-yellow-50",
      shadowColor: "shadow-orange-500/20",
      route: "/divan_paneli/client-referrals",
      buttonText: "Yönlendirmeleri Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Danışan Takvimi",
      description: "Ödeme günlerine göre uzman takibi",
      icon: Calendar,
      gradient: "from-purple-500 via-indigo-500 to-blue-600",
      bgGradient: "from-purple-50 to-blue-50",
      shadowColor: "shadow-purple-500/20",
      route: "/divan_paneli/client-calendar",
      buttonText: "Takvimi Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "WhatsApp Bot Yönetimi",
      description: "Danışan yönlendirme botu ve test simülasyonu",
      icon: MessageCircle,
      gradient: "from-emerald-500 via-green-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-50",
      shadowColor: "shadow-emerald-500/20",
      route: "/divan_paneli/whatsapp-bot",
      buttonText: "Botu Yönet",
      adminOnly: true,
      staffOnly: false
    },
    {
      title: "Randevu Yönetimi",
      description: "Randevuları görüntüle ve yönet",
      icon: Calendar,
      gradient: "from-sky-500 via-cyan-500 to-blue-600",
      bgGradient: "from-sky-50 to-blue-50",
      shadowColor: "shadow-sky-500/20",
      route: "/divan_paneli/appointments",
      buttonText: "Randevuları Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Blog Yönetimi",
      description: "Blog yazılarını görüntüle ve yönet",
      icon: FileText,
      gradient: "from-amber-500 via-orange-500 to-red-600",
      bgGradient: "from-amber-50 to-red-50",
      shadowColor: "shadow-amber-500/20",
      route: "/divan_paneli/blog",
      buttonText: "Blog Yazıları",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Müşteri Yönetimi",
      description: "Müşteri bilgilerini görüntüle",
      icon: Users,
      gradient: "from-teal-500 via-cyan-500 to-blue-600",
      bgGradient: "from-teal-50 to-blue-50",
      shadowColor: "shadow-teal-500/20",
      route: "/divan_paneli/customers",
      buttonText: "Müşterileri Görüntüle",
      adminOnly: true
    },
    {
      title: "Yorum Yönetimi",
      description: "Kullanıcı yorumlarını yönet",
      icon: MessageSquare,
      gradient: "from-green-500 via-emerald-500 to-teal-600",
      bgGradient: "from-green-50 to-teal-50",
      shadowColor: "shadow-green-500/20",
      route: "/divan_paneli/reviews",
      buttonText: "Yorumları Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Hukuki İşlemler",
      description: "Hukuki süreçleri yönet",
      icon: Scale,
      gradient: "from-rose-500 via-pink-500 to-red-600",
      bgGradient: "from-rose-50 to-red-50",
      shadowColor: "shadow-rose-500/20",
      route: "/divan_paneli/legal-proceedings",
      buttonText: "Hukuki İşlemleri Görüntüle",
      adminOnly: true,
      legalAccess: true
    },
    {
      title: "Sipariş Yönetimi",
      description: "Siparişleri görüntüle ve yönet",
      icon: ShoppingCart,
      gradient: "from-pink-500 via-rose-500 to-red-600",
      bgGradient: "from-pink-50 to-red-50",
      shadowColor: "shadow-pink-500/20",
      route: "/divan_paneli/orders",
      buttonText: "Siparişleri Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Yeni Sipariş",
      description: "Manuel sipariş oluştur",
      icon: ShoppingCart,
      gradient: "from-teal-500 via-green-500 to-emerald-600",
      bgGradient: "from-teal-50 to-emerald-50",
      shadowColor: "shadow-teal-500/20",
      route: "/divan_paneli/orders/new",
      buttonText: "Sipariş Oluştur",
      adminOnly: true
    },
    {
      title: "Banka Havalesi Bildirimleri",
      description: "Akbank otomatik havale eşleştirme",
      icon: ShoppingCart,
      gradient: "from-red-500 via-rose-500 to-pink-600",
      bgGradient: "from-red-50 to-pink-50",
      shadowColor: "shadow-red-500/20",
      route: "/divan_paneli/banka-havalesi-bildirimleri",
      buttonText: "Bildirimleri Görüntüle",
      adminOnly: true
    },
    {
      title: "Başarı İstatistikleri",
      description: "Performans istatistiklerini görüntüle",
      icon: Trophy,
      gradient: "from-yellow-500 via-amber-500 to-orange-600",
      bgGradient: "from-yellow-50 to-orange-50",
      shadowColor: "shadow-yellow-500/20",
      route: "/divan_paneli/success-statistics",
      buttonText: "İstatistikleri Görüntüle",
      adminOnly: true
    },
    {
      title: "Çalışan Maaşları",
      description: "Çalışan maaş ödemelerini yönet",
      icon: DollarSign,
      gradient: "from-slate-500 via-gray-500 to-zinc-600",
      bgGradient: "from-slate-50 to-zinc-50",
      shadowColor: "shadow-slate-500/20",
      route: "/divan_paneli/employee-salaries",
      buttonText: "Maaşları Görüntüle",
      adminOnly: true
    },
    {
      title: "Destek Bölümü",
      description: "Uzman destek taleplerini görüntüle ve yönet",
      icon: MessageSquare,
      gradient: "from-purple-500 via-indigo-500 to-blue-600",
      bgGradient: "from-purple-50 to-blue-50",
      shadowColor: "shadow-purple-500/20",
      route: "/divan_paneli/support-tickets",
      buttonText: "Destek Taleplerini Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Sözleşmeler",
      description: "Müşteri ön bilgilendirme ve mesafeli satış sözleşmelerini görüntüle",
      icon: FileText,
      gradient: "from-emerald-500 via-teal-500 to-cyan-600",
      bgGradient: "from-emerald-50 to-cyan-50",
      shadowColor: "shadow-emerald-500/20",
      route: "/divan_paneli/contracts",
      buttonText: "Sözleşmeleri Görüntüle",
      adminOnly: true
    },
    {
      title: "Verimor SMS Hizmeti",
      description: "Uzmanlar için SMS gönderim sistemi",
      icon: MessageCircle,
      gradient: "from-violet-500 via-purple-500 to-indigo-600",
      bgGradient: "from-violet-50 to-indigo-50",
      shadowColor: "shadow-violet-500/20",
      route: "/divan_paneli/sms-management",
      buttonText: "SMS Hizmetini Yönet",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "WhatsApp Yönetimi",
      description: "Hat bağla, QR okut ve sohbetleri yönet",
      icon: MessageCircle,
      gradient: "from-green-500 via-emerald-500 to-teal-600",
      bgGradient: "from-green-50 to-emerald-50",
      shadowColor: "shadow-green-500/20",
      route: "/divan_paneli/whatsapp",
      buttonText: "WhatsApp Panelini Aç",
      adminOnly: true
    },
    {
      title: "WhatsApp Toplu Gönderim",
      description: "Numara listesine toplu WhatsApp mesajı gönder",
      icon: MessageSquare,
      gradient: "from-emerald-500 via-green-500 to-lime-600",
      bgGradient: "from-emerald-50 to-lime-50",
      shadowColor: "shadow-emerald-500/20",
      route: "/divan_paneli/whatsapp-bulk",
      buttonText: "Toplu Gönderime Git",
      adminOnly: true
    },
    {
      title: "Santral Hizmeti",
      description: "Bulut santral sistemi ve dahili numara yönetimi",
      icon: Phone,
      gradient: "from-orange-500 via-red-500 to-pink-600",
      bgGradient: "from-orange-50 to-pink-50",
      shadowColor: "shadow-orange-500/20",
      route: "/divan_paneli/pbx-management",
      buttonText: "Santral Sistemini Yönet",
      adminOnly: true
    },
    {
      title: "Log Kayıtları",
      description: "Site hataları, müşteri hareketleri ve IP takibi",
      icon: Database,
      gradient: "from-slate-500 via-gray-500 to-zinc-600",
      bgGradient: "from-slate-50 to-zinc-50",
      shadowColor: "shadow-slate-500/20",
      route: "/divan_paneli/log-management",
      buttonText: "Logları Görüntüle",
      adminOnly: true
    },
    {
      title: "Sitemap Yönetimi",
      description: "SEO sitemap haritasını oluştur ve güncelle",
      icon: Map,
      gradient: "from-emerald-500 via-green-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-50",
      shadowColor: "shadow-emerald-500/20",
      route: "/divan_paneli/sitemap",
      buttonText: "Sitemap'i Yönet",
      adminOnly: true
    },
    {
      title: "WebP Dönüştürücü",
      description: "Mevcut görselleri WebP formatına dönüştür",
      icon: Image,
      gradient: "from-violet-500 via-purple-500 to-fuchsia-600",
      bgGradient: "from-violet-50 to-fuchsia-50",
      shadowColor: "shadow-violet-500/20",
      route: "/divan_paneli/image-converter",
      buttonText: "Görselleri Dönüştür",
      adminOnly: true
    },
    {
      title: "Sosyal Medya Paylaşımları",
      description: "Blog yazılarını sosyal medya platformlarında otomatik paylaş",
      icon: Share2,
      gradient: "from-pink-500 via-rose-500 to-red-600",
      bgGradient: "from-pink-50 to-red-50",
      shadowColor: "shadow-pink-500/20",
      route: "/divan_paneli/social-media",
      buttonText: "Sosyal Medya Yönetimi",
      adminOnly: true
    },
    {
      title: "Muhasebe Birimi",
      description: "Gider faturalarını yönet ve arşivle",
      icon: DollarSign,
      gradient: "from-emerald-500 via-teal-500 to-cyan-600",
      bgGradient: "from-emerald-50 to-cyan-50",
      shadowColor: "shadow-emerald-500/20",
      route: "/divan_paneli/accounting",
      buttonText: "Muhasebe Birimini Aç",
      adminOnly: true,
      muhasebeOnly: true
    },
    {
      title: "Veritabanı Yedekleme",
      description: "Otomatik ve manuel yedekleme işlemleri",
      icon: HardDrive,
      gradient: "from-cyan-500 via-blue-500 to-indigo-600",
      bgGradient: "from-cyan-50 to-indigo-50",
      shadowColor: "shadow-cyan-500/20",
      route: "/divan_paneli/database-backup",
      buttonText: "Yedekleri Yönet",
      adminOnly: true
    },
    {
      title: "Görüşme Raporları",
      description: "Günlük arama raporlarını girin ve analiz edin",
      icon: Phone,
      gradient: "from-rose-500 via-pink-500 to-purple-600",
      bgGradient: "from-rose-50 to-purple-50",
      shadowColor: "shadow-rose-500/20",
      route: "/divan_paneli/call-reports",
      buttonText: "Raporları Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Hukuki Kanıtlar",
      description: "Silinen uzmanların hukuki delilleri",
      icon: Scale,
      gradient: "from-rose-500 via-red-500 to-orange-600",
      bgGradient: "from-rose-50 to-orange-50",
      shadowColor: "shadow-rose-500/20",
      route: "/divan_paneli/legal-evidence",
      buttonText: "Kanıtları Görüntüle",
      adminOnly: true
    },
    {
      title: "Hoppa Ödemeleri",
      description: "Kartlı abonelikleri ve başarısız çekimleri takip et",
      icon: CreditCard,
      gradient: "from-violet-500 via-purple-500 to-indigo-600",
      bgGradient: "from-violet-50 to-indigo-50",
      shadowColor: "shadow-violet-500/20",
      route: "/divan_paneli/kart-abonelikleri",
      buttonText: "Ödemeleri Görüntüle",
      adminOnly: true
    },
    {
      title: "Cayma Bedelleri",
      description: "Üyeliği silinen kişilerden cayma bedeli tahsil et",
      icon: CreditCard,
      gradient: "from-red-500 via-rose-500 to-pink-600",
      bgGradient: "from-red-50 to-pink-50",
      shadowColor: "shadow-red-500/20",
      route: "/divan_paneli/cancellation-fees",
      buttonText: "Cayma Bedellerini Görüntüle",
      adminOnly: true
    },
    {
      title: "Uzman Başvuruları",
      description: "Kayıt ve iletişim formundan gelen uzman başvurularını yönet",
      icon: UserPlus,
      gradient: "from-lime-500 via-green-500 to-emerald-600",
      bgGradient: "from-lime-50 to-emerald-50",
      shadowColor: "shadow-lime-500/20",
      route: "/divan_paneli/specialist-applications",
      buttonText: "Başvuruları Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Çalışma Saatleri",
      description: "Personel giriş-çıkış saatlerini takip et",
      icon: Clock,
      gradient: "from-sky-500 via-blue-500 to-indigo-600",
      bgGradient: "from-sky-50 to-indigo-50",
      shadowColor: "shadow-sky-500/20",
      route: "/divan_paneli/staff-attendance",
      buttonText: "Çalışma Saatlerini Görüntüle",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "Panel Aktivite Logları",
      description: "Admin ve Staff üyelerinin panel giriş-çıkış ve işlem kayıtları",
      icon: Activity,
      gradient: "from-amber-500 via-orange-500 to-red-600",
      bgGradient: "from-amber-50 to-red-50",
      shadowColor: "shadow-amber-500/20",
      route: "/divan_paneli/admin-activity-logs",
      buttonText: "Aktivite Loglarını Görüntüle",
      adminOnly: true
    },
    {
      title: "Mobil Uygulama Logları",
      description: "Mobil uygulamaya giriş yapan kullanıcıların hareketlerini ve sayfa ziyaretlerini takip et",
      icon: Smartphone,
      gradient: "from-purple-500 via-pink-500 to-rose-600",
      bgGradient: "from-purple-50 to-rose-50",
      shadowColor: "shadow-purple-500/20",
      route: "/divan_paneli/mobile-activity-logs",
      buttonText: "Mobil Logları Görüntüle",
      adminOnly: true
    },
    {
      title: "Kariyer Başvuruları",
      description: "/kariyer sayfasından gelen iş başvurularını yönet, durum güncelle ve CV'leri incele",
      icon: Briefcase,
      gradient: "from-blue-500 via-indigo-500 to-purple-600",
      bgGradient: "from-blue-50 to-indigo-50",
      shadowColor: "shadow-blue-500/20",
      route: "/divan_paneli/career-applications",
      buttonText: "Başvuruları Görüntüle",
      adminOnly: true
    },
    {
      title: "Rıza Logları",
      description: "Aydınlatma, açık rıza ve ticari ileti onaylarının hukuki delil kayıtları",
      icon: ShieldCheck,
      gradient: "from-emerald-500 via-teal-500 to-cyan-600",
      bgGradient: "from-emerald-50 to-cyan-50",
      shadowColor: "shadow-emerald-500/20",
      route: "/divan_paneli/consent-logs",
      buttonText: "Rıza Loglarını Görüntüle",
      adminOnly: true
    },
    {
      title: "Doki",
      description: "Kurumsal mesaj ve metin oluşturmak için yapay zeka asistanı",
      icon: Sparkles,
      gradient: "from-violet-500 via-purple-500 to-fuchsia-600",
      bgGradient: "from-violet-50 to-fuchsia-50",
      shadowColor: "shadow-violet-500/20",
      route: "/divan_paneli/ai-assistant",
      buttonText: "Doki'yi Aç",
      adminOnly: false,
      staffOnly: true
    },
    {
      title: "E-posta Logları",
      description: "Brevo üzerinden gönderilen tüm e-postaların kaydı",
      icon: Mail,
      gradient: "from-sky-500 via-cyan-500 to-teal-600",
      bgGradient: "from-sky-50 to-teal-50",
      shadowColor: "shadow-sky-500/20",
      route: "/divan_paneli/email-logs",
      buttonText: "E-posta Loglarını Görüntüle",
      adminOnly: true
    },
    {
      title: "Toplu E-posta Gönder",
      description: "Birden çok kişiye ayrı ayrı kişiselleştirilmiş e-posta gönder (spam korumalı)",
      icon: Mail,
      gradient: "from-rose-500 via-pink-500 to-fuchsia-600",
      bgGradient: "from-rose-50 to-fuchsia-50",
      shadowColor: "shadow-rose-500/20",
      route: "/divan_paneli/bulk-email",
      buttonText: "Toplu E-posta Gönder",
      adminOnly: true
    },
    {
      title: "Paket Analiz Sayfası",
      description: "Kayıt sayfası ziyaretçi davranışları ve reklam dönüşüm analizi",
      icon: BarChart3,
      gradient: "from-fuchsia-500 via-pink-500 to-rose-600",
      bgGradient: "from-fuchsia-50 to-rose-50",
      shadowColor: "shadow-fuchsia-500/20",
      route: "/divan_paneli/registration-analytics",
      buttonText: "Analizi Görüntüle",
      adminOnly: true
    },
    {
      title: "Kaydı Yarım Kalanlar",
      description: "Telefonunu bırakıp kaydını/ödemesini tamamlamayan uzmanlar — aranacaklar listesi",
      icon: Phone,
      gradient: "from-amber-500 via-orange-500 to-red-500",
      bgGradient: "from-amber-50 to-red-50",
      shadowColor: "shadow-orange-500/20",
      route: "/divan_paneli/incomplete-registrations",
      buttonText: "Listeyi Aç",
      adminOnly: true
    },
    {
      title: "AI Reklam Merkezi",
      description: "Reklamdan gelen uzmanların puanı, satış aşaması ve kampanya bazında gerçek ödeme sonuçları",
      icon: Phone,
      gradient: "from-sky-500 via-blue-500 to-indigo-500",
      bgGradient: "from-sky-50 to-indigo-50",
      shadowColor: "shadow-blue-500/20",
      route: "/divan_paneli/lead-intelligence",
      buttonText: "Merkezi Aç",
      adminOnly: true
    },
    {
      title: "Kelime Sıralayıcısı",
      description: "Google'daki anahtar kelime sıraları, tıklamalar, sayfa kalma süreleri ve tek tıkla uygulanan SEO düzeltmeleri",
      icon: TrendingUp,
      gradient: "from-emerald-500 via-teal-500 to-cyan-500",
      bgGradient: "from-emerald-50 to-cyan-50",
      shadowColor: "shadow-teal-500/20",
      route: "/divan_paneli/kelime-siralayici",
      buttonText: "Sıralamaları Aç",
      adminOnly: true
    },
    {
      title: "Garanti BBVA Ödemeleri",
      description: "Garanti sanal POS ödemeleri, sorgu ve iade işlemleri",
      icon: CreditCard,
      route: "/divan_paneli/garanti-odemeleri",
      buttonText: "Ödemeleri Görüntüle",
      adminOnly: true
    },
    {
      title: "Panel Güvenliği",
      description: "Panel girişindeki doğrulama kodu ve yedek kodlar",
      icon: Shield,
      route: "/divan_paneli/panel-guvenligi",
      buttonText: "Güvenliği Yönet",
      adminOnly: true
    },
  ];
  const visibleCards = adminCards.filter(card => {
    if (userProfile?.role === 'social_media') return false;
    if (isMuhasebe) return (card as any).muhasebeOnly;
    if (isLegal) return card.legalAccess;
    if (isAdmin) return true;
    if (isStaff) return !card.adminOnly;
    return false;
  });

  const roleName = isAdmin ? 'Admin' : isStaff ? 'Staff' : isLegal ? 'Hukuk Birimi' : isMuhasebe ? 'Muhasebe Birimi' : userProfile?.role === 'social_media' ? 'Sosyal Medya Ekibi' : 'Kullanıcı';
  const visibleRoutes = useMemo(() => new Set(visibleCards.map((c) => c.route)), [visibleCards]);

  const q = query.trim().toLocaleLowerCase("tr-TR");
  const filtered = q ? visibleCards.filter((c) => `${c.title} ${c.description ?? ""}`.toLocaleLowerCase("tr-TR").includes(q)) : visibleCards;
  const grouped = CATEGORIES.map((cat) => ({ cat, items: filtered.filter((c) => categoryOf(c.route) === cat.key) })).filter((g) => g.items.length > 0);
  const navCats = CATEGORIES.filter((cat) => visibleCards.some((c) => categoryOf(c.route) === cat.key));
  const favorites = FAVORITES.map((r) => visibleCards.find((c) => c.route === r)).filter(Boolean) as typeof visibleCards;

  const scrollToCat = (k: CategoryKey) => {
    setDrawerOpen(false);
    document.getElementById(`adb-cat-${k}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading) {
    return <div className="adb-page adb-center"><div className="adb-card adb-loading animate-pulse">Panel bilgileri alınıyor…</div></div>;
  }

  if (!userProfile || !['admin', 'staff', 'legal', 'muhasebe', 'social_media'].includes(userProfile.role)) {
    return (
      <div className="adb-page adb-center">
        <div className="adb-card adb-loading"><Scale className="mx-auto mb-3 h-8 w-8" style={{ color: "#d93d6a" }} /><h2>Erişim Reddedildi</h2><p>Bu sayfaya erişim yetkiniz bulunmamaktadır.</p></div>
      </div>
    );
  }

  const name = (userProfile.name || userProfile.email || "").split(/[\s@]/)[0] || "";
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", hour: "2-digit", hourCycle: "h23" }).format(new Date()));
  const greeting = hour >= 5 && hour < 12 ? "Günaydın" : hour >= 12 && hour < 18 ? "İyi günler" : "İyi akşamlar";
  const today = new Date().toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", weekday: "long" });
  const initials = (userProfile.name || userProfile.email || "?").split(" ").map((s) => s[0]).slice(0, 2).join("").toLocaleUpperCase("tr-TR");

  const k = kpis.data;
  const fmt = (v: number | null | undefined) => (v === null || v === undefined ? "—" : String(v));
  const kpiCards = [
    { label: "Bugünkü randevular", value: k?.apptToday, values: k?.appt, note: "Bugün planlanan", icon: Calendar, route: "/divan_paneli/appointments" },
    { label: "Yeni uzman başvurusu", value: newApplicationCount, values: k?.apps, note: "Yanıt bekliyor", icon: UserPlus, route: "/divan_paneli/specialist-applications" },
    { label: "Bekleyen havale", value: k?.bankOpen, values: k?.bank, note: "Eşleşme bekliyor", icon: Wallet, route: "/divan_paneli/banka-havalesi-bildirimleri" },
    { label: "Açık destek talebi", value: k?.ticketsOpen, values: k?.tickets, note: "Açık durumda", icon: MessageSquare, route: "/divan_paneli/support-tickets" },
  ];

  const p = pending.data;
  const pendingRows = [
    { label: "Onay bekleyen uzman testleri", module: "Test Yönetimi", value: p?.tests, route: "/divan_paneli/tests", color: "#1a3ee9" },
    { label: "Eşleşmeyen banka havalesi", module: "Banka Havalesi", value: p?.bank, route: "/divan_paneli/banka-havalesi-bildirimleri", color: "#178a46" },
    { label: "Kaydı yarım kalan uzman", module: "Kaydı Yarım Kalanlar", value: p?.incomplete, route: "/divan_paneli/incomplete-registrations", color: "#d4602a" },
    { label: "Yanıtlanmamış yorum", module: "Yorum Yönetimi", value: p?.reviews, route: "/divan_paneli/reviews", color: "#6d4ae0" },
  ];
  const pendingTotal = pendingRows.reduce((s, r) => s + (r.value ?? 0), 0) + pendingAppointmentCount;

  const tabs = [
    { label: "Panel", icon: Home, onClick: () => window.scrollTo({ top: 0, behavior: "smooth" }), active: true },
    { label: "Uzmanlar", icon: Users, route: "/divan_paneli/specialists" },
    { label: "Siparişler", icon: ShoppingCart, route: "/divan_paneli/orders" },
    { label: "Mesajlar", icon: MessageCircle, route: "/divan_paneli/whatsapp" },
  ].filter((t) => !t.route || visibleRoutes.has(t.route));

  const renderRow = (card: (typeof visibleCards)[number], i: number) => {
    const meta = catMeta(categoryOf(card.route));
    const Icon = card.icon;
    const alert = card.route === '/divan_paneli/appointments' && pendingAppointmentCount > 0;
    const badge = card.route === '/divan_paneli/specialist-applications' && newApplicationCount > 0 ? newApplicationCount : alert ? pendingAppointmentCount : 0;
    return (
      <button key={card.route} type="button" className={`adb-row ${i % 2 === 0 ? "is-alt" : ""} ${alert ? "appointment-review-alert" : ""}`}
        onClick={(e) => openPanelPage(card.route, e.ctrlKey || e.metaKey)}>
        <span className="adb-row-icon" style={{ background: meta.bg, color: meta.fg }}><Icon className="h-4 w-4" /></span>
        <span className="adb-row-text">
          <span className="adb-row-title">{card.title}</span>
          {card.description && <span className="adb-row-desc">{card.description}</span>}
        </span>
        {badge > 0 && <span className="adb-badge" aria-label={`${badge} bekleyen`}>+{badge}</span>}
        <ChevronRight className="adb-row-arrow h-4 w-4" />
      </button>
    );
  };

  return (
    <>
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="googlebot" content="noindex, nofollow" />
        <title>Divan Paneli - Doktorum Ol</title>
      </Helmet>

      <div className="adb-page">
        <header className="adb-hero">
          <span className="adb-orb adb-orb-1" /><span className="adb-orb adb-orb-2" />
          <img src="/doktorumol-3d-icon.webp" alt="" className="adb-hero-mark" aria-hidden />
          <div className="adb-wrap">
            <div className="adb-topbar">
              <a href="/" className="adb-logo" aria-label="Doktorum Ol"><img src="/logo.webp" alt="Doktorum Ol" /></a>
              <nav className="adb-capsule" aria-label="Kategoriler">
                <button type="button" className="is-active" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Genel Bakış</button>
                {navCats.map((c) => <button type="button" key={c.key} onClick={() => scrollToCat(c.key)}>{c.nav}</button>)}
              </nav>
              <div className="adb-top-actions">
                <button type="button" className="adb-bell" aria-label="Bildirimler" onClick={() => document.getElementById("adb-pending")?.scrollIntoView({ behavior: "smooth" })}>
                  <Bell className="h-5 w-5" />{(pendingTotal > 0 || newApplicationCount > 0) && <span className="adb-dot" />}
                </button>
                <div className="adb-user">
                  <button type="button" className="adb-user-btn" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen}>
                    <span className="adb-avatar">{initials}</span>
                    <span className="adb-user-meta"><b>{userProfile.name || userProfile.email}</b><small>{roleName}</small></span>
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  {menuOpen && (
                    <div className="adb-user-menu">
                      <a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /> Siteyi görüntüle</a>
                      <button type="button" onClick={async () => { await supabase.auth.signOut(); navigate("/divan_paneli"); }}><LogOut className="h-4 w-4" /> Çıkış yap</button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="adb-hero-center">
              <span className="adb-pill"><i /> Panel aktif · {today}</span>
              <h1>{greeting}{name ? ` ${name}` : ""}, bugün <em>ne yapmak</em> istersiniz?</h1>
              <form className="adb-search" onSubmit={(e) => { e.preventDefault(); document.getElementById("adb-modules")?.scrollIntoView({ behavior: "smooth" }); }}>
                <Search className="h-5 w-5 adb-search-icon" />
                <input ref={searchRef} value={query} onChange={(e) => setParam("q", e.target.value)} placeholder="Modül, uzman, sipariş veya danışan ara..." aria-label="Modül ara" />
                {query && <button type="button" className="adb-clear" aria-label="Aramayı temizle" onClick={() => setParam("q", "")}><X className="h-4 w-4" /></button>}
                <kbd>⌘K</kbd>
                <button type="submit" className="adb-search-btn">Ara</button>
              </form>
              {isAdmin && (
                <div className="adb-quick">
                  {QUICK.map((item) => {
                    const badge = item.route === "/divan_paneli/specialist-applications" ? newApplicationCount : 0;
                    return (
                      <button type="button" key={item.route} onClick={(e) => openPanelPage(item.route, e.ctrlKey || e.metaKey)} className={badge > 0 ? "animate-[shake_0.8s_ease-in-out_infinite]" : ""}>
                        {item.title}{badge > 0 && <span className="adb-badge">+{badge}</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </header>

        {isAdmin && (
          <section className="adb-wrap adb-kpis" aria-label="Özet">
            {kpiCards.map((c, i) => {
              const Icon = c.icon;
              return (
                <button type="button" key={c.label} className={`adb-kpi ${i === 0 ? "is-featured" : ""}`} onClick={() => navigate(c.route)}>
                  <span className="adb-kpi-head"><span className="adb-kpi-icon"><Icon className="h-4 w-4" /></span>{c.label}</span>
                  <span className="adb-kpi-body"><b>{kpis.isLoading ? "…" : fmt(c.value)}</b><Spark values={c.values ?? [0, 0, 0, 0, 0, 0, 0]} /></span>
                  <small>{c.note} · son 7 gün</small>
                </button>
              );
            })}
          </section>
        )}

        <main className={`adb-wrap adb-content ${isAdmin ? "" : "no-side"}`}>
          <div id="adb-modules" className="adb-main">
            <div className="adb-section-head">
              <div><h2>Modüller</h2><p>{filtered.length} modül · {grouped.length} kategori</p></div>
              <div className="adb-toggle" role="group" aria-label="Görünüm">
                <button type="button" className={view === "kart" ? "is-on" : ""} onClick={() => setParam("gorunum", "kart")}><LayoutGrid className="h-4 w-4" /> Kart</button>
                <button type="button" className={view === "liste" ? "is-on" : ""} onClick={() => setParam("gorunum", "")}><List className="h-4 w-4" /> Liste</button>
              </div>
            </div>

            {!q && favorites.length > 0 && (
              <div className="adb-card adb-fav">
                <h3><Star className="h-4 w-4" style={{ color: "#f5b301", fill: "#f5b301" }} /> Sık kullanılanlar</h3>
                <div className="adb-fav-grid">
                  {favorites.map((c) => {
                    const meta = catMeta(categoryOf(c.route));
                    const Icon = c.icon;
                    return (
                      <button type="button" key={c.route} className="adb-fav-item" style={{ background: meta.bg }} onClick={(e) => openPanelPage(c.route, e.ctrlKey || e.metaKey)}>
                        <span className="adb-fav-icon" style={{ color: meta.fg }}><Icon className="h-5 w-5" /></span>
                        <b>{c.title}</b><small style={{ color: meta.fg }}>{c.buttonText}</small>
                        <ArrowUpRight className="adb-fav-arrow h-4 w-4" style={{ color: meta.fg }} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {grouped.length === 0 && <div className="adb-card adb-empty">“{query}” ile eşleşen modül bulunamadı.</div>}

            <div className={view === "kart" ? "adb-cards-grid" : "adb-masonry"}>
              {grouped.map(({ cat, items }) => {
                const CatIcon = cat.icon;
                return (
                  <section key={cat.key} id={`adb-cat-${cat.key}`} className="adb-card adb-cat">
                    <div className="adb-cat-head">
                      <span className="adb-cat-icon" style={{ background: cat.bg, color: cat.fg }}><CatIcon className="h-5 w-5" /></span>
                      <div><h3>{cat.name}</h3><small>{items.length} modül</small></div>
                      <button type="button" className="adb-all" style={{ background: cat.bg, color: cat.fg }} onClick={() => scrollToCat(cat.key)}>Tümü <ChevronRight className="h-3.5 w-3.5" /></button>
                    </div>
                    <div className={view === "kart" ? "adb-tiles" : "adb-rows"}>{items.map(renderRow)}</div>
                  </section>
                );
              })}
            </div>
          </div>

          {isAdmin && (
            <aside className="adb-side">
              <div id="adb-pending" className="adb-card adb-side-box">
                <div className="adb-side-head"><h3>Bekleyen işler</h3><span className="adb-total">{pending.isLoading ? "…" : pendingTotal}</span></div>
                {pendingAppointmentCount > 0 && (
                  <button type="button" className="adb-pend" onClick={() => navigate("/divan_paneli/appointments")}>
                    <span className="adb-pend-num" style={{ background: "#e6f5ff", color: "#0b84c6" }}>{pendingAppointmentCount}</span>
                    <span><b>Ön onay bekleyen randevu</b><small>Randevu Yönetimi</small></span><ChevronRight className="h-4 w-4" />
                  </button>
                )}
                {pendingRows.map((r) => (
                  <button type="button" key={r.route} className="adb-pend" onClick={() => navigate(r.route)}>
                    <span className="adb-pend-num" style={{ background: `${r.color}14`, color: r.color }}>{pending.isLoading ? "…" : fmt(r.value)}</span>
                    <span><b>{r.label}</b><small>{r.module}</small></span><ChevronRight className="h-4 w-4" />
                  </button>
                ))}
              </div>

              <div className="adb-card adb-side-box">
                <div className="adb-side-head"><h3>Son aktiviteler</h3><button type="button" className="adb-link" onClick={() => navigate("/divan_paneli/admin-activity-logs")}>Loglar</button></div>
                {activity.isLoading && <p className="adb-muted animate-pulse">Yükleniyor…</p>}
                {activity.isError && <p className="adb-muted">Aktiviteler alınamadı.</p>}
                {activity.data?.length === 0 && <p className="adb-muted">Henüz kayıt yok.</p>}
                <ol className="adb-timeline">
                  {activity.data?.map((a: any) => (
                    <li key={a.id}>
                      <span className="adb-tl-icon"><Activity className="h-3.5 w-3.5" /></span>
                      <span className="adb-tl-text"><b>{a.page_title || a.action_type}</b><small>{a.user_name || a.user_email || "Kullanıcı"}{a.details ? ` · ${a.details}` : ""}</small></span>
                      <time>{ago(a.created_at)}</time>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="adb-card adb-side-box">
                {(() => {
                  const items = system.data?.items ?? [];
                  const allOk = items.length > 0 && items.every((i) => i.ok);
                  return (
                    <>
                      <div className="adb-side-head"><h3>Sistem durumu</h3>
                        {system.isLoading ? <span className="adb-muted">Kontrol ediliyor…</span> : <span className={allOk ? "adb-ok" : "adb-warn"}>{allOk ? "Tümü çalışıyor" : "Kontrol gerekli"}</span>}
                      </div>
                      <div className="adb-sys">
                        {items.map((i) => <div key={i.label} className={`adb-sys-item ${i.ok ? "" : "is-bad"}`}><small>{i.label}</small><b>{i.value}</b></div>)}
                      </div>
                    </>
                  );
                })()}
              </div>

              <a href="/" target="_blank" rel="noopener noreferrer" className="adb-site-btn"><Globe className="h-4 w-4" /> Siteyi görüntüle</a>
            </aside>
          )}
        </main>

        <nav className="adb-tabbar" aria-label="Alt menü">
          {tabs.map((t) => {
            const Icon = t.icon;
            return <button type="button" key={t.label} className={t.active ? "is-on" : ""} onClick={() => (t.route ? navigate(t.route) : t.onClick?.())}><Icon className="h-5 w-5" />{t.label}</button>;
          })}
          <button type="button" onClick={() => setDrawerOpen(true)}><Menu className="h-5 w-5" />Menü</button>
        </nav>

        {drawerOpen && (
          <div className="adb-drawer-bg" onClick={() => setDrawerOpen(false)}>
            <div className="adb-drawer" role="dialog" aria-label="Kategoriler" onClick={(e) => e.stopPropagation()}>
              <div className="adb-side-head"><h3>Kategoriler</h3><button type="button" aria-label="Kapat" onClick={() => setDrawerOpen(false)}><X className="h-5 w-5" /></button></div>
              {navCats.map((c) => {
                const Icon = c.icon;
                return <button type="button" key={c.key} className="adb-pend" onClick={() => scrollToCat(c.key)}><span className="adb-pend-num" style={{ background: c.bg, color: c.fg }}><Icon className="h-4 w-4" /></span><span><b>{c.name}</b></span><ChevronRight className="h-4 w-4" /></button>;
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminDashboard;
