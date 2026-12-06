import SpecialistQuestionsPanel from "@/components/questions/SpecialistQuestionsPanel";
import QuestionNotificationList from "@/components/questions/QuestionNotificationList";
import { useQuestionNotifications } from "@/hooks/useQuestionNotifications";
import "../admin/panel-pages.css";
import "../panel-refresh.css";
import "./doctor-panel.css";
import { profileSections, paymentMethodLabel } from "@/lib/panelPresentation";
import { orderPackageDisplayName } from "@/lib/newSaleCatalog";
import PaymentDueBanner from "@/components/PaymentDueBanner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import PanelKpi from "@/components/admin/PanelKpi";
import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import DoctorProfileEditor from "@/components/DoctorProfileEditor";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import DoctorBlogManagement from "@/components/DoctorBlogManagement";
import { TimeSlotManager } from "@/components/TimeSlotManager";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { LogOut, Calendar, FileText, User, BarChart3, MessageSquare, Send, Plus, Clock, CheckCircle, FileSignature, Users, Bell, ChevronRight, TrendingUp, Activity, CreditCard, Package, Sparkles, Eye, PenLine, ClipboardList, Phone, UserPlus, Menu, ExternalLink, Check, Search, Gift } from "lucide-react";
import ContractDialog from "@/components/ContractDialog";
import { PaymentMethodChangeDialog } from "@/components/PaymentMethodChangeDialog";
import { ClientPortfolio } from "@/components/ClientPortfolio";
import SpecialistReferralsPanel from "@/components/SpecialistReferralsPanel";
import { useProfileVideoCount } from "@/hooks/useProfileVideoCount";
import { createDoctorSlug, createSpecialtySlug } from "@/utils/doctorUtils";
import { doctorPanelLoginPath } from "@/lib/loginDestination";

// Appointment Form Component
const AppointmentFormComponent = ({ doctorId, onSuccess }: { doctorId: string; onSuccess: () => void }) => {
  const [formData, setFormData] = useState({
    patient_name: '',
    patient_email: '',
    patient_phone: '',
    appointment_date: '',
    appointment_time: '',
    appointment_type: 'online',
    consultation_topic: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.patient_name || !formData.patient_email || !formData.patient_phone || 
        !formData.appointment_date || !formData.appointment_time || !formData.appointment_type) {
      toast({
        title: "Hata",
        description: "Lütfen tüm zorunlu alanları doldurun.",
        variant: "destructive",
      });
      return;
    }
    
    setLoading(true);

    try {
      // Normalize date and time for Postgres
      const timeValue = formData.appointment_time?.length === 5 ? `${formData.appointment_time}:00` : formData.appointment_time;
      const appointmentId = crypto.randomUUID();
      const payload = {
        id: appointmentId,
        patient_name: formData.patient_name.trim(),
        patient_email: formData.patient_email.trim(),
        patient_phone: formData.patient_phone.trim(),
        appointment_date: formData.appointment_date, // yyyy-mm-dd from <input type="date" />
        appointment_time: timeValue,                 // HH:MM:SS
        appointment_type: formData.appointment_type,
        consultation_topic: "Genel görüşme",
        notes: null,
        specialist_id: doctorId,
        created_by_specialist: true,
      };

      const { error } = await supabase
        .from('appointments')
        .insert(payload);

      if (error) {
        if (error.message?.includes('appointments_specialist_datetime_key')) {
          throw new Error(`Bu tarih ve saatte (${formData.appointment_date} ${formData.appointment_time}) zaten bir randevunuz mevcut. Lütfen farklı bir saat seçin.`);
        }
        throw error;
      }

      toast({
        title: "Başarılı",
        description: "Randevu başarıyla eklendi.",
      });

      // Send patient confirmation email
      try {
          const { error: emailError } = await supabase.functions.invoke('send-patient-appointment-confirmation', {
            body: { appointmentId }
          });

          if (emailError) {
            console.error('Patient confirmation email error (non-critical):', emailError);
          } else {
            console.log('✅ Patient confirmation email sent successfully');
          }
      } catch (emailError) {
        console.error('Error sending patient confirmation:', emailError);
      }

      // Reset form
      setFormData({
        patient_name: '',
        patient_email: '',
        patient_phone: '',
        appointment_date: '',
        appointment_time: '',
        appointment_type: 'online',
        consultation_topic: '',
        notes: ''
      });

      onSuccess();
    } catch (error: any) {
      console.error('Randevu eklenirken hata:', error);
      toast({
        title: "Hata",
        description: error?.message ? `Randevu eklenemedi: ${error.message}` : "Randevu eklenirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="patient_name">Hasta Adı *</Label>
          <Input
            id="patient_name"
            value={formData.patient_name}
            onChange={(e) => setFormData(prev => ({ ...prev, patient_name: e.target.value }))}
            placeholder="Hasta adı ve soyadı"
            required
          />
        </div>
        <div>
          <Label htmlFor="patient_email">E-posta *</Label>
          <Input
            id="patient_email"
            type="email"
            value={formData.patient_email}
            onChange={(e) => setFormData(prev => ({ ...prev, patient_email: e.target.value }))}
            placeholder="hasta@email.com"
            required
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="patient_phone">Telefon *</Label>
          <Input
            id="patient_phone"
            value={formData.patient_phone}
            onChange={(e) => setFormData(prev => ({ ...prev, patient_phone: e.target.value }))}
            placeholder="0555 123 45 67"
            required
          />
        </div>
        <div>
          <Label htmlFor="appointment_type">Randevu Türü *</Label>
          <Select value={formData.appointment_type} onValueChange={(value) => setFormData(prev => ({ ...prev, appointment_type: value }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="online">Online Danışmanlık</SelectItem>
              <SelectItem value="face-to-face">Yüz Yüze Danışmanlık</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="appointment_date">Tarih *</Label>
          <Input
            id="appointment_date"
            type="date"
            value={formData.appointment_date}
            onChange={(e) => setFormData(prev => ({ ...prev, appointment_date: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="appointment_time">Saat *</Label>
          <Select
            value={formData.appointment_time}
            onValueChange={(value) => setFormData(prev => ({ ...prev, appointment_time: value }))}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Saat seçin" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              {[
                "09:30", "10:00", "10:30", "11:00", "11:30", "12:00",
                "12:30", "13:00", "13:30", "14:00", "14:30", "15:00",
                "15:30", "16:00", "16:30", "17:00", "17:30", "18:00",
                "18:30", "19:00", "19:30", "20:00", "20:30", "21:00",
                "21:30", "22:00", "22:30", "23:00", "23:30", "00:00"
              ].map((time) => (
                <SelectItem key={time} value={time}>
                  {time}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">Bu randevu kaydında sağlık açıklaması alınmaz. Yalnız iletişim ve randevu bilgilerini girin.</p>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="submit" disabled={loading}>
          {loading ? "Ekleniyor..." : "Randevu Ekle"}
        </Button>
      </div>
    </form>
  );
};

// Test Results Panel Component
const TestResultsPanel = ({ specialistId, onViewTests }: { specialistId: string; onViewTests: () => void }) => {
  const [search, setSearch] = useState("");
  const [testResults, setTestResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchTestResults();
  }, [specialistId]);

  const fetchTestResults = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('test_results')
        .select(`
          *,
          tests (
            title,
            category
          )
        `)
        .eq('specialist_id', specialistId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTestResults(data || []);
    } catch (error) {
      console.error('Test sonuçları yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatAnswers = (answers: any, questions?: any) => {
    if (!answers || typeof answers !== 'object') return [];
    return Object.entries(answers).map(([key, value]) => ({
      question: `Soru ${key}`,
      answer: String(value)
    }));
  };

  return (
    <div className="bg-background rounded-2xl border">
      <div className="p-5 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Test Cevapları</h2>
            <p className="text-xs text-muted-foreground">Danışanlarınızın gönderdiği test sonuçları</p>
          </div>
        </div>
      </div>

      <div className="pr-toolbar"><div className="pr-search"><Search/><Input placeholder="Danışan veya test ara..." value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
      {loading ? (
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-3"></div>
          <p className="text-sm text-muted-foreground">Yükleniyor...</p>
        </div>
      ) : testResults.length === 0 ? (
        <div className="text-center py-12 px-4">
          <ClipboardList className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Henüz test cevabı bulunmamaktadır.</p>
          <Button variant="outline" className="mt-4" onClick={onViewTests}>Testlerimi Gör</Button>
        </div>
      ) : (
        <div className="divide-y">
          {testResults.filter(result => `${result.patient_name} ${result.tests?.title || ""}`.toLocaleLowerCase("tr-TR").includes(search.toLocaleLowerCase("tr-TR"))).map((result) => (
            <div key={result.id} className="hover:bg-muted/20 transition-colors">
              <Button variant="ghost"
                onClick={() => setExpandedId(expandedId === result.id ? null : result.id)}
                className="w-full h-auto whitespace-normal p-4 flex items-center gap-3 text-left !rounded-none"
              >
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-foreground truncate">{result.patient_name}</h4>
                    <Badge className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary border-0">
                      {result.tests?.category || 'Test'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                    <span>{result.tests?.title || 'Bilinmeyen Test'}</span>
                    <span>·</span>
                    <span>{new Date(result.created_at).toLocaleDateString('tr-TR')} {new Date(result.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {result.patient_email && !result.patient_email.includes('@test.com') && (
                    <span className="text-xs text-muted-foreground hidden sm:inline">{result.patient_email}</span>
                  )}
                  <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${expandedId === result.id ? 'rotate-90' : ''}`} />
                </div>
              </Button>

              {expandedId === result.id && (
                <div className="px-4 pb-4 ml-12">
                  {/* Contact Info */}
                  <div className="flex flex-wrap gap-3 mb-3 text-xs text-muted-foreground">
                    {result.patient_email && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {result.patient_email.includes('@test.com') 
                          ? result.patient_email.replace('@test.com', '') 
                          : result.patient_email}
                      </span>
                    )}
                  </div>
                  
                  {/* Answers */}
                  <div className="bg-muted/30 rounded-xl p-4 space-y-2">
                    <h5 className="text-xs font-semibold text-foreground mb-2">Cevaplar</h5>
                    {formatAnswers(result.answers).map((item, idx) => (
                      <div key={idx} className="flex gap-2 text-xs">
                        <span className="font-medium text-muted-foreground min-w-[60px]">{item.question}:</span>
                        <span className="text-foreground">{item.answer}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const MEMBERSHIP_FEATURES = [
  "Profiliniz uzman listesinde ve aramalarda yayına alınır",
  "Danışanlar profilinizden online randevu talebi oluşturabilir",
  "Online ve yüz yüze danışmanlık için iletişim ve adres bilgileriniz görünür",
  "Danışan yönlendirmeleri ve danışan takibi",
  "Yapay zekâ destekli blog yazıları ve testler",
  "SMS hatırlatıcı ve dahili hat tanımlama",
  "Anlık teknik destek",
];

const MembershipRequiredBanner = () => {
  const navigate = useNavigate();
  return (
    <div className="mb-6 rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 lg:p-6">
      <div className="flex flex-col lg:flex-row lg:items-start gap-5">
        <div className="flex-1 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Profiliniz henüz yayında değil</p>
          <h2 className="text-xl font-bold text-foreground">Üyeliğinizi kullanmak için paketi satın almanız gerekiyor</h2>
          <p className="text-sm text-muted-foreground">
            Profiliniz oluşturuldu; aşağıdan bilgilerinizi kontrol edip düzenleyebilirsiniz. Danışanların sizi görebilmesi
            ve randevu alabilmesi için Expert OS Paket satın alınmalıdır. Kartla ödemeniz onaylandığı anda profiliniz
            beklemeden otomatik olarak aktif hale gelir.
          </p>
          <ul className="grid sm:grid-cols-2 gap-2 pt-1">
            {MEMBERSHIP_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-foreground/80">
                <CheckCircle className="w-4 h-4 mt-0.5 text-primary shrink-0" />{f}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:w-72 rounded-2xl bg-background border p-5 space-y-3">
          <p className="text-sm font-semibold text-foreground">Expert OS Paket · 12 Aylık</p>
          <div className="flex items-baseline gap-2">
            <span className="text-sm line-through text-muted-foreground">8.500 ₺</span>
            <span className="text-3xl font-bold text-foreground">5.000 ₺</span>
            <span className="text-sm text-muted-foreground">/ aylık</span>
          </div>
          <p className="text-xs text-muted-foreground">12 ay taahhüt ile 8.500 ₺ yerine 5.000 ₺. Koşullar ödeme sayfasındaki sözleşmelerde yer alır.</p>
          <Button
            className="w-full h-12 rounded-xl font-semibold"
            onClick={() => navigate('/odeme/kayit-linki', {
              state: { packageData: { id: 'kayit-linki', name: 'Expert OS Paket - Özel Fırsat', price: 5000, originalPrice: 8500, features: MEMBERSHIP_FEATURES } },
            })}
          >
            Paketi Satın Al
          </Button>
        </div>
      </div>
    </div>
  );
};

const DoctorDashboard = () => {
  const [doctor, setDoctor] = useState<any>(null);
  const questionNotifications = useQuestionNotifications(doctor?.id);
  const videoCount = useProfileVideoCount(doctor?.id);
  const [blogPosts, setBlogPosts] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [supportTickets, setSupportTickets] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [blogNotifications, setBlogNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);
  const [appointmentSearch, setAppointmentSearch] = useState("");
  const [appointmentFilter, setAppointmentFilter] = useState("all");
  const [supportFilter, setSupportFilter] = useState("all");
  const [profileTab, setProfileTab] = useState("about");
  const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false);
  const [isContractDialogOpen, setIsContractDialogOpen] = useState(false);
  const [isPaymentChangeOpen, setIsPaymentChangeOpen] = useState(false);
  // Direct link /doktor-paneli?odeme=kart opens the card switch/update dialog after sign-in.
  useEffect(() => {
    if (!doctor) return;
    const fromUrl = new URLSearchParams(window.location.search).get("odeme") === "kart";
    if (!fromUrl) return;
    setActiveTab("subscription");
    setIsPaymentChangeOpen(true);
  }, [doctor?.id]);
  const [selectedContract, setSelectedContract] = useState<any>(null);
  const [contractType, setContractType] = useState<'preInfo' | 'distanceSales'>('preInfo');
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    category: 'general',
    priority: 'medium'
  });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    let mounted = true;
    
    const initializeAuth = async () => {
      try {
        console.log('Doctor dashboard auth check...');
        setIsLoading(true);

        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Session error:', error);
          setIsLoading(false);
          return;
        }

        if (!session?.user) {
          console.log('No session found');
          setIsLoading(false);
          return;
        }

        console.log('Session found, checking specialist profile...');

        const specialistFilters = [`user_id.eq.${session.user.id}`];
        if (session.user.email) {
          specialistFilters.push(`email.eq.${session.user.email}`);
        }

        const { data: specialists, error: specialistError } = await supabase
          .from('specialists')
          .select('*')
          .or(specialistFilters.join(','))
          .order('is_active', { ascending: false })
          .limit(1);

        if (specialistError) {
          console.error('Specialist lookup error:', specialistError);
          setDoctor(null);
          setIsLoading(false);
          return;
        }

        const foundSpecialist = specialists && specialists.length > 0 ? specialists[0] : null;

        if (!mounted) return;

        if (!foundSpecialist) {
          console.log('No specialist profile found');
          setDoctor(null);
          setIsLoading(false);
          return;
        }

        // Set basic state immediately so UI renders, then load extras concurrently
        setDoctor(foundSpecialist);
        if (!foundSpecialist.is_active) setActiveTab('profile');
        setIsLoading(false);

        Promise.allSettled([
          fetchAppointments(foundSpecialist.id),
          fetchSupportTickets(foundSpecialist.id),
          fetchContracts(foundSpecialist.email, foundSpecialist.name),
          fetchBlogNotifications(foundSpecialist.id),
          fetchBlogPosts(foundSpecialist.id)
        ]);
      } catch (error) {
        console.error('Auth check error:', error);
        if (mounted) {
          setDoctor(null);
          setIsLoading(false);
        }
      }
    };

    // Listen for auth changes first
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Doctor dashboard auth state change:', event);
        
        if (!mounted) return;
        
        if (event === 'SIGNED_OUT') {
          setDoctor(null);
          setAppointments([]);
          setSupportTickets([]);
          setContracts([]);
          setBlogNotifications([]);
          setIsLoading(false);
        } else if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session) {
          // Re-initialize when signed in or when initial session is loaded
          void initializeAuth();
        } else if (event === 'TOKEN_REFRESHED' && session) {
          console.log('Token refreshed, maintaining current state');
        }
      }
    );

    // Initialize auth
    initializeAuth();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const fetchAppointments = async (specialistId: string) => {
    try {
      const { data: appointmentsData, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('specialist_id', specialistId)
        .order('appointment_date', { ascending: true });

      if (error) {
        console.error('Randevular yüklenirken hata:', error);
        return;
      }

      setAppointments(appointmentsData || []);
    } catch (error) {
      console.error('Randevular yüklenirken beklenmeyen hata:', error);
    }
  };

  const fetchSupportTickets = async (specialistId: string) => {
    try {
      const { data: ticketsData, error } = await supabase
        .from('support_tickets')
        .select('*')
        .eq('specialist_id', specialistId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Destek talepleri yüklenirken hata:', error);
        return;
      }

      setSupportTickets(ticketsData || []);
    } catch (error) {
      console.error('Destek talepleri yüklenirken beklenmeyen hata:', error);
    }
  };

  const fetchBlogNotifications = async (specialistId: string) => {
    try {
      const { data, error } = await supabase
        .from('blog_notifications')
        .select('*')
        .eq('specialist_id', specialistId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Blog bildirimleri yüklenirken hata:', error);
        return;
      }

      setBlogNotifications(data || []);
    } catch (error) {
      console.error('Blog bildirimleri yüklenirken beklenmeyen hata:', error);
    }
  };

  const fetchBlogPosts = async (specialistId: string) => {
    try {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('specialist_id', specialistId)
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Blog yazıları yüklenirken hata:', error);
        return;
      }
      setBlogPosts(data || []);
    } catch (error) {
      console.error('Blog yazıları yüklenirken beklenmeyen hata:', error);
    }
  };

  const markBlogNotificationAsRead = async (notificationId: string) => {
    try {
      await supabase
        .from('blog_notifications')
        .update({ read: true })
        .eq('id', notificationId);

      setBlogNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId ? { ...notif, read: true } : notif
        )
      );
    } catch (error) {
      console.error('Bildirim okundu işaretlenirken hata:', error);
    }
  };

  const fetchContracts = async (specialistEmail?: string, specialistName?: string) => {
    try {
      console.log('fetchContracts start', { specialistEmail, specialistName });

      // Eksikse oturumdan e-posta al
      if (!specialistEmail) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user?.email) {
          specialistEmail = session.user.email;
          console.log('Session email used for contracts:', specialistEmail);
        }
      }

      // 0) Cache'ten anında göster — kullanıcı bekletilmesin
      const cacheKey = `doctor_contracts_${specialistEmail || specialistName || 'anon'}`;
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setContracts(parsed);
            console.log('Sözleşmeler (cache) yüklendi:', parsed.length);
          }
        }
      } catch (_) {}

      // Önce RLS ile erişilebilen siparişleri getir (email filtresi ile)
      // Not: deleted_at filtresi kaldırıldı — uzman kendi onaylı sözleşmesini her durumda görebilmeli
      const ordersQuery = supabase
        .from('orders')
        .select('*')
        .in('status', ['pending', 'approved', 'completed'])
        .order('created_at', { ascending: false });

      // Email varsa filtre ekle
      if (specialistEmail) {
        ordersQuery.ilike('customer_email', specialistEmail);
      }

      // RLS, packages ve edge function'ı PARALEL başlat (cold start beklenmesin)
      const edgePromise = (specialistEmail || specialistName)
        ? supabase.functions.invoke('get-specialist-contracts', {
            body: {
              email: specialistEmail || null,
              name: specialistName || null,
            },
          })
        : Promise.resolve({ data: null, error: null } as any);

      const [ordersResponse, packagesResponse] = await Promise.all([
        ordersQuery,
        supabase
          .from('packages')
          .select('name, features')
      ]);

      if (ordersResponse.error) {
        console.error('Sözleşmeler yüklenirken hata:', ordersResponse.error);
      }

      if (packagesResponse.error) {
        console.warn('Paket verileri alınamadı:', packagesResponse.error);
      }

      let orders = ordersResponse.data || [];
      console.log('RLS orders count:', orders?.length || 0);

      const packagesData = packagesResponse.data || [];
      const buildWithFeatures = (list: any[]) =>
        list.map((order: any) => {
          const pkg = packagesData.find((p: any) => p.name === order.package_name);
          return { ...order, package_features: pkg?.features || [] };
        });

      // 1) RLS doluysa hemen göster ve cache'le
      if (orders.length > 0) {
        const built = buildWithFeatures(orders);
        setContracts(built);
        try { sessionStorage.setItem(cacheKey, JSON.stringify(built)); } catch (_) {}
        console.log('Sözleşmeler (RLS) yüklendi:', orders.length);
      }

      // 2) Edge function (paralel başlatıldı) — sonucu birleştir
      edgePromise.then(({ data: edgeData, error: edgeError }: any) => {
        if (edgeError) {
          console.warn('Edge function sözleşme sorgusu hatası:', edgeError);
          return;
        }
        if (!Array.isArray(edgeData) || edgeData.length === 0) return;

        const merged = Array.from(
          new Map([...(orders as any[]), ...(edgeData as any[])].map((o: any) => [o.id, o])).values()
        ).sort(
          (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );

        if (merged.length !== orders.length) {
          const built = buildWithFeatures(merged);
          setContracts(built);
          try { sessionStorage.setItem(cacheKey, JSON.stringify(built)); } catch (_) {}
          console.log('Sözleşmeler (edge merge) güncellendi:', merged.length);
        }
      }).catch((edgeEx: any) => {
        console.warn('Edge function çağrısı başarısız:', edgeEx);
      });
    } catch (error) {
      console.error('Sözleşmeler yüklenirken beklenmeyen hata:', error);
    }
  };

  const handleCreateTicket = async () => {
    if (!newTicket.title.trim() || !newTicket.description.trim()) {
      toast({
        title: "Hata",
        description: "Lütfen başlık ve açıklama alanlarını doldurun.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const ticketId = crypto.randomUUID();
      const { error } = await supabase
        .from('support_tickets')
        .insert({
          id: ticketId,
          specialist_id: doctor.id,
          specialist_name: doctor.name,
          specialist_email: doctor.email || doctor.user_id,
          title: newTicket.title,
          description: newTicket.description,
          category: newTicket.category,
          priority: newTicket.priority,
          status: 'open'
        });

      if (error) throw error;

      // Admin ekibine bilgilendirme maili gönder
      const { error: emailError } = await supabase.functions.invoke('new-ticket-notification', {
        body: {
          ticketId
        }
      });

      if (emailError) {
        console.error('Bildirim maili gönderimi hatası:', emailError);
        // Email hatası olsa bile talep oluşturulduğu için sadece uyarı
        toast({
          title: "Talep Oluşturuldu",
          description: "Destek talebiniz oluşturuldu ancak bildirim maili gönderilemedi.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Başarılı",
          description: "Destek talebiniz oluşturuldu. En kısa sürede yanıtlanacaktır.",
        });
      }

      setNewTicket({
        title: '',
        description: '',
        category: 'general',
        priority: 'medium'
      });
      setIsCreateTicketOpen(false);
      await fetchSupportTickets(doctor.id);
    } catch (error) {
      console.error('Destek talebi oluşturulurken hata:', error);
      toast({
        title: "Hata",
        description: "Destek talebi oluşturulurken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getTicketStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-muted text-muted-foreground';
      case 'resolved': return 'bg-muted text-primary';
      case 'closed': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getTicketStatusText = (status: string) => {
    switch (status) {
      case 'open': return 'Açık';
      case 'in_progress': return 'İşlemde';
      case 'resolved': return 'Çözüldü';
      case 'closed': return 'Kapalı';
      default: return status;
    }
  };

  const getTicketPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-muted text-muted-foreground';
      case 'high': return 'bg-muted text-muted-foreground';
      case 'medium': return 'bg-muted text-muted-foreground';
      case 'low': return 'bg-muted text-primary';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getTicketPriorityText = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'Acil';
      case 'high': return 'Yüksek';
      case 'medium': return 'Orta';
      case 'low': return 'Düşük';
      default: return priority;
    }
  };

  const updateAppointmentStatus = async (appointmentId: string, newStatus: string) => {
    try {
      // Get appointment details before updating
      const appointment = appointments.find(a => a.id === appointmentId);
      
      const { error } = await supabase
        .from('appointments')
        .update({ status: newStatus })
        .eq('id', appointmentId);

      if (error) throw error;

      setAppointments(prev => 
        prev.map(appointment => 
          appointment.id === appointmentId 
            ? { ...appointment, status: newStatus }
            : appointment
        )
      );

      // Send SMS to patient when appointment is confirmed
      if (newStatus === 'confirmed' && appointment && doctor) {
        try {
          // Use proper slug functions that remove titles and dots
          const specialtySlug = createSpecialtySlug(doctor.specialty);
          
          // Fetch stored slug from DB for consistency
          const { data: slugData } = await supabase
            .from('specialists')
            .select('slug')
            .eq('id', doctor.id)
            .maybeSingle();
          
          const doctorSlug = slugData?.slug || createDoctorSlug(doctor.name);
          const profileLink = `https://doktorumol.com.tr/${specialtySlug}/${doctorSlug}`;
          const message = `Merhaba ${appointment.patient_name}, ${doctor.name} ile randevunuz tamamlandı. Uzmanı değerlendirmek için: ${profileLink}`;
          
          const { error: smsError } = await supabase.functions.invoke('send-sms-via-static-proxy', {
            body: {
              phone: appointment.patient_phone,
              message: message
            }
          });

          if (smsError) {
            console.error('SMS sending error:', smsError);
          } else {
            console.log('SMS gönderim işlemi tamamlandı');
          }
        } catch (smsError) {
          console.error('SMS error:', smsError);
          // Don't throw error, just log it - appointment is already confirmed
        }
      }

      toast({
        title: "Başarılı",
        description: newStatus === 'confirmed' 
          ? "Randevu onaylandı ve danışana SMS gönderildi."
          : "Randevu durumu güncellendi.",
      });
    } catch (error) {
      console.error('Randevu güncellenirken hata:', error);
      toast({
        title: "Hata",
        description: "Randevu durumu güncellenirken bir hata oluştu.",
        variant: "destructive"
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setDoctor(null);
    navigate('/');
  };

  const openContractDialog = (contract: any, type: 'preInfo' | 'distanceSales') => {
    setSelectedContract(contract);
    setContractType(type);
    setIsContractDialogOpen(true);
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Onaylandı';
      case 'cancelled': return 'İptal Edildi';
      case 'completed': return 'Tamamlandı';
      default: return 'Beklemede';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-muted text-primary';
      case 'cancelled': return 'bg-muted text-muted-foreground';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const pendingAppointments = appointments.filter(app => app.status === 'pending').length;
  const confirmedAppointments = appointments.filter(app => app.status === 'confirmed').length;
  const completedAppointments = appointments.filter(app => app.status === 'completed').length;
  const unreadNotifications = blogNotifications.filter(n => !n.read).length;

  const sidebarItems = [
    { id: 'dashboard', label: 'Gösterge Paneli', icon: BarChart3 },
    { id: 'appointments', label: 'Randevular', icon: Calendar, badge: pendingAppointments },
    { id: 'contracts', label: 'Sözleşmeler', icon: FileSignature },
    { id: 'referrals', label: 'Davetlerim', icon: UserPlus },
    { id: 'questions', label: 'Gelen Sorular', icon: MessageSquare, badge: questionNotifications.unread },
    { id: 'support', label: 'Destek Talebi', icon: MessageSquare },
    { id: 'blog', label: 'Blog Yönetimi', icon: FileText, badge: unreadNotifications },
    { id: 'subscription', label: 'Aboneliğim', icon: CreditCard },
    { id: 'portfolio', label: 'Danışan Portföyü', icon: Users },
    { id: 'profile', label: 'Profil Düzenle', icon: User },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center animate-pulse">
            <Activity className="w-8 h-8 text-primary" />
          </div>
          <p className="text-muted-foreground text-sm">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return <Navigate to={doctorPanelLoginPath(window.location.search)} replace />;
  }

  const sections=profileSections({...doctor,video_count:videoCount});
  const strength=Math.round(sections.filter(section=>section.complete).length/sections.length*100);
  const profileHref=`/${createSpecialtySlug(doctor.specialty)}/${doctor.slug || createDoctorSlug(doctor.name)}`;
  const selectTab=(tab: string)=>{setActiveTab(tab);setMenuOpen(false);window.scrollTo({top:0});};
  const openProfile=(tab: string)=>{setProfileTab(tab);selectTab('profile');};
  const todayDate=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Istanbul'});
  const upcoming=appointments.filter(a=>(a.status==='pending' || a.status==='confirmed') && a.appointment_date>=todayDate);
  const filteredAppointments=appointments.filter(a=>(appointmentFilter==='all' || a.status===appointmentFilter) && `${a.patient_name} ${a.patient_phone} ${a.patient_email}`.toLocaleLowerCase('tr-TR').includes(appointmentSearch.toLocaleLowerCase('tr-TR')));
  const sidebarNav=<nav className="dp-nav">{sidebarItems.map(item=><Button key={item.id} variant="ghost" className={activeTab===item.id ? 'is-active' : ''} aria-current={activeTab===item.id ? 'page' : undefined} onClick={()=>selectTab(item.id)}><item.icon size={17}/><span>{item.label}</span>{Boolean(item.badge && item.badge>0) && <span className="pr-badge">{item.badge}</span>}</Button>)}</nav>;

  return (
    <div className="pr-page dp-page">
      <div className="dp-layout">
        <aside className="dp-sidebar"><a href="/"><img src="/logo.webp" alt="Doktorum Ol" className="dp-logo"/></a><div className="dp-user"><span className="pr-avatar">{doctor.profile_picture ? <img src={doctor.profile_picture} alt={doctor.name}/> : doctor.name?.split(/\s+/).slice(0,2).map((w:string)=>w[0]).join('')}</span><div><h3>{doctor.name}</h3><p>{doctor.specialty}</p></div></div><div className="dp-strength"><div><span>Profil gücü</span><strong>%{strength}</strong></div><progress className="pr-payment-progress" max={100} value={strength}/></div>{sidebarNav}<div className="dp-sidebar-bottom"><Button variant="ghost" asChild><a href={profileHref} target="_blank" rel="noopener noreferrer"><ExternalLink size={16}/>Profilimi görüntüle</a></Button><Button variant="ghost" className="text-destructive" onClick={handleLogout}><LogOut size={16}/>Çıkış Yap</Button></div></aside>
        <main className="dp-main">
          <header className="dp-topbar"><Button variant="ghost" size="icon" className="dp-hamburger" title="Menü" aria-label="Menü" onClick={()=>setMenuOpen(true)}><Menu size={20}/></Button><img src="/logo.webp" alt="Doktorum Ol" className="dp-mobile-logo"/><div className="dp-greeting"><h2>Hoş geldiniz, {doctor.name?.split(' ')[0]}</h2><p>{doctor.specialty} · Uzman Paneli</p></div><nav className="dp-site-nav">{[['/','Anasayfa'],['/uzmanlar','Uzmanlar'],['/kayit-linki','Fiyatlandırma'],['/blog','Blog'],['/iletisim','İletişim']].map(([href,label])=><a key={href} href={href}>{label}</a>)}</nav><div className="pr-actions"><DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" size="icon" title="Bildirimler" aria-label="Bildirimler" className="relative h-9 w-9"><Bell size={17}/>{unreadNotifications+questionNotifications.unread>0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-destructive"/>}</Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="max-w-[calc(100vw-2rem)] w-80">{questionNotifications.notices.slice(0,5).map(n=><DropdownMenuItem key={n.id} className="whitespace-normal" onSelect={()=>{questionNotifications.markRead(n.id);selectTab('questions');}}><MessageSquare size={16} className="mr-2 shrink-0"/><span>Yönetim tarafından onaylanan yeni bir sorunuz var.{!n.read_at && <span className="ml-1 text-primary">•</span>}</span></DropdownMenuItem>)}{questionNotifications.notices.length===0 && <DropdownMenuItem disabled>Soru bildirimi yok</DropdownMenuItem>}<DropdownMenuItem onSelect={()=>selectTab('blog')}><FileText size={16} className="mr-2"/>Blog bildirimleri ({unreadNotifications})</DropdownMenuItem></DropdownMenuContent></DropdownMenu><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="dp-avatar-menu"><span className="pr-avatar">{doctor.profile_picture ? <img src={doctor.profile_picture} alt=""/> : doctor.name?.[0]}</span><span>{doctor.name}</span></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={()=>selectTab('profile')}>Profil Düzenle</DropdownMenuItem><DropdownMenuItem onSelect={()=>selectTab('subscription')}>Aboneliğim</DropdownMenuItem><DropdownMenuItem onSelect={handleLogout}>Çıkış Yap</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></header>
          <div className="dp-content">
            {!doctor.is_active && <MembershipRequiredBanner/>}
            <PaymentDueBanner orders={contracts} onChangeCard={()=>{selectTab('subscription');setIsPaymentChangeOpen(true);}}/>
            <Tabs value={activeTab} onValueChange={selectTab}>
              <TabsContent value="dashboard" className="mt-0">
                <div className="dp-page-title"><div><h1>Gösterge Paneli</h1><p>Bugün {appointments.filter(a=>a.appointment_date===todayDate && a.status!=='cancelled').length} randevunuz var, profiliniz %{strength} tamamlandı.</p></div><div className="pr-actions"><Button variant="outline" onClick={()=>selectTab('blog')}><PenLine size={16}/>Blog Yaz</Button><Button className="pr-primary" onClick={()=>setIsAppointmentOpen(true)}><Plus size={16}/>Randevu Ekle</Button></div></div>
                <div className="pr-kpis"><PanelKpi label="Toplam Randevu" value={appointments.length} detail="Tüm randevular" icon={Calendar}/><PanelKpi label="Bekleyen" value={pendingAppointments} detail="Onay bekliyor" icon={Clock} tone="peach"/><PanelKpi label="Onaylanan" value={confirmedAppointments} detail="Onaylanan randevular" icon={CheckCircle} tone="mint"/><PanelKpi label="Tamamlanan" value={completedAppointments} detail="Tüm zamanlar" icon={Activity} tone="lavender"/></div>
                <div className="dp-dashboard-top"><section className="pr-card"><div className="pr-card-head"><div className="flex items-center gap-10"><span className="pr-icon"><Calendar size={18}/></span><div><h3>Yaklaşan Randevular</h3><p>{new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long',timeZone:'Europe/Istanbul'})}</p></div></div><Button variant="link" size="sm" onClick={()=>selectTab('appointments')}>Tümü<ChevronRight size={14}/></Button></div><div className="dp-card-body">{upcoming.length===0 ? <div className="pr-empty"><Calendar/><p>Yaklaşan randevunuz yok</p></div> : upcoming.slice(0,3).map(a=><div key={a.id} className="dp-appointment-row"><span className="dp-appointment-time">{a.appointment_time?.slice(0,5)}</span><span className="pr-avatar">{a.patient_name?.split(' ').map((w:string)=>w[0]).slice(0,2).join('')}</span><div className="flex-1"><h4>{a.patient_name}</h4><p>{new Date(a.appointment_date).toLocaleDateString('tr-TR')} · {a.appointment_type==='online' ? 'Online' : 'Yüz yüze'}</p></div><span className={`pr-badge ${a.status==='confirmed' ? 'pr-mint' : 'pr-peach'}`}>{getStatusText(a.status)}</span></div>)}</div></section><section className="pr-card"><div className="pr-card-head"><div><h3>Profil Gücü</h3><p>Profilinizdeki bilgilerin tamamlanma durumu</p></div><User size={18}/></div><div className="dp-card-body"><svg viewBox="0 0 120 120" className="dp-ring" aria-label={`Profil gücü yüzde ${strength}`}><circle cx="60" cy="60" r="48"/><circle cx="60" cy="60" r="48" strokeDasharray={`${strength*3.016} 301.6`}/><text x="60" y="67" textAnchor="middle">%{strength}</text></svg><div className="dp-checklist">{sections.map(section=><Button key={section.label} variant="ghost" className={section.complete ? 'is-complete' : ''} onClick={()=>openProfile(section.tab)}>{section.complete ? <Check/> : <Plus/>}{section.label}</Button>)}</div></div></section></div>
                <div className="dp-dashboard-three"><section className="pr-card"><div className="pr-card-head"><div className="flex items-center gap-3"><span className="pr-icon"><PenLine size={18}/></span><div><h3>Blog Yazıları</h3><p>Yayınlarınızı yönetin</p></div></div><Button variant="ghost" size="icon" onClick={()=>selectTab('blog')} aria-label="Blog Yönetimi"><ChevronRight size={16}/></Button></div><div className="dp-card-body"><div className="dp-mini-stats"><div><strong>{blogPosts.length}</strong><small>Toplam</small></div><div><strong className="pr-value-mint">{blogPosts.filter(b=>b.status==='published').length}</strong><small>Yayında</small></div><div><strong className="pr-value-peach">{blogPosts.filter(b=>b.status==='pending' || b.status==='draft').length}</strong><small>Bekleyen</small></div></div><Button className="pr-ai w-full text-xs" onClick={()=>selectTab('blog')}><Sparkles size={15}/>Yapay Zeka ile Blog Oluştur</Button></div></section>
                <section className="pr-card"><div className="pr-card-head"><div className="flex items-center gap-3"><span className="pr-icon pr-mint"><Users size={18}/></span><div><h3>Danışan Portföyü</h3><p>{new Date().getFullYear()} yönlendirmeleri</p></div></div><Button variant="ghost" size="icon" onClick={()=>selectTab('portfolio')} aria-label="Danışan Portföyü"><ChevronRight size={16}/></Button></div><div className="dp-card-body"><ClientPortfolio specialistId={doctor.id} compact/></div></section>
                <section className="pr-card"><div className="pr-card-head"><div className="flex items-center gap-3"><span className="pr-icon pr-peach"><CreditCard size={18}/></span><div><h3>Aboneliğim</h3><p>Ödeme durumunuz</p></div></div><Button variant="ghost" size="icon" onClick={()=>selectTab('subscription')} aria-label="Aboneliğim"><ChevronRight size={16}/></Button></div><div className="dp-card-body">{contracts[0] && <div className="pr-soft rounded-xl p-3 mb-3 text-xs font-semibold">{orderPackageDisplayName(contracts[0].package_name,contracts[0].amount)}<p className="mt-1 text-muted-foreground">₺{contracts[0].amount?.toLocaleString('tr-TR')}</p></div>}<div className="dp-mini-stats"><div><strong>{contracts.length}</strong><small>Toplam</small></div><div><strong className="pr-value-peach">{contracts.filter(c=>c.status==='pending').length}</strong><small>Bekleyen</small></div><div><strong className="pr-value-mint">{contracts.filter(c=>c.status==='approved' || c.status==='completed').length}</strong><small>Onaylı</small></div></div>{contracts.length===0 && <p className="text-xs text-muted-foreground">Aktif aboneliğiniz yok</p>}</div></section></div>
                <section className="pr-card"><div className="pr-card-head"><h3>Hızlı Erişim</h3></div><div className="dp-quick">{[{label:'Randevu Ekle',icon:Calendar,action:()=>setIsAppointmentOpen(true)},{label:'AI ile Blog',icon:Sparkles,action:()=>selectTab('blog')},{label:'Destek Talebi',icon:MessageSquare,action:()=>{selectTab('support');setIsCreateTicketOpen(true);}},{label:'Profil Düzenle',icon:User,action:()=>selectTab('profile')},{label:'Uzman Davet Et',icon:Gift,action:()=>selectTab('referrals')}].map(item=><Button key={item.label} variant="outline" onClick={item.action}><item.icon size={18}/><span>{item.label}</span><ChevronRight size={14} className="ml-auto"/></Button>)}</div></section>
                <QuestionNotificationList notices={questionNotifications.notices} onOpen={n=>{questionNotifications.markRead(n.id);selectTab('questions');}} />
                {blogNotifications.length>0 && <section className="pr-card mt-5"><div className="pr-card-head"><h3>Bildirimler</h3><span className="pr-badge pr-soft">{unreadNotifications} yeni</span></div><div className="dp-card-body">{blogNotifications.slice(0,3).map(notification=><Button key={notification.id} variant="ghost" className="w-full justify-start h-auto whitespace-normal py-3" onClick={()=>{window.open(`/blog/${notification.slug}`,'_blank');if(!notification.read)markBlogNotificationAsRead(notification.id);}}><Bell size={15}/>{notification.title}</Button>)}</div></section>}
              </TabsContent>

              {/* Appointments */}
              <TabsContent value="appointments" className="mt-0 dp-section">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="bg-background rounded-2xl border p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-foreground">Randevu Yönetimi</h2>
                      <p className="text-xs text-muted-foreground mt-0.5">Randevularınızı görüntüleyin ve yönetin</p>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" className="rounded-xl pr-primary">
                          <Plus className="w-4 h-4 mr-1.5" />
                          Randevu Ekle
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="pr-modal max-w-[600px]">
                        <DialogHeader>
                          <DialogTitle>Yeni Randevu Ekle</DialogTitle>
                          <DialogDescription>Profilinize yeni bir randevu ekleyin.</DialogDescription>
                        </DialogHeader>
                        <AppointmentFormComponent doctorId={doctor.id} onSuccess={() => fetchAppointments(doctor.id)} />
                      </DialogContent>
                    </Dialog>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Bekleyen', count: appointments.filter(a => a.status === 'pending').length, color: 'bg-muted0/10 text-muted-foreground' },
                      { label: 'Onaylı', count: appointments.filter(a => a.status === 'confirmed').length, color: 'bg-muted0/10 text-primary' },
                      { label: 'Tamamlanan', count: appointments.filter(a => a.status === 'completed').length, color: 'bg-primary/10 text-primary' },
                    ].map((stat) => (
                      <div key={stat.label} className="bg-background rounded-xl border p-3 text-center">
                        <p className={`text-2xl font-bold ${stat.color}`}>{stat.count}</p>
                        <p className="text-xs text-muted-foreground">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Calendar - Collapsible */}
                  <details className="bg-background rounded-2xl border group">
                    <summary className="p-4 cursor-pointer flex items-center gap-2 hover:bg-muted/30 transition-colors rounded-2xl select-none">
                      <Clock className="w-4 h-4 text-primary" />
                      <span className="text-sm font-semibold text-foreground">Müsaitlik Takvimi</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto transition-transform group-open:rotate-90" />
                    </summary>
                    <div className="px-4 pb-4">
                      <TimeSlotManager 
                        doctorId={doctor.id} 
                        onUpdate={async () => {
                          const { data: updatedDoctor } = await supabase
                            .from('specialists')
                            .select('*')
                            .eq('id', doctor.id)
                            .maybeSingle();
                          if (updatedDoctor) setDoctor(updatedDoctor);
                        }}
                      />
                    </div>
                  </details>

                  {/* Appointment List */}
                  <div className="bg-background rounded-2xl border">
                    <div className="p-4 border-b">
                      <h3 className="text-sm font-semibold text-foreground">Randevular</h3>
                    </div>
                    <div className="dp-appointment-filters"><Input placeholder="Danışan ara..." value={appointmentSearch} onChange={e=>setAppointmentSearch(e.target.value)}/><Select value={appointmentFilter} onValueChange={setAppointmentFilter}><SelectTrigger className="w-44"><SelectValue/></SelectTrigger><SelectContent>{[["all","Tümü"],["pending","Bekleyen"],["confirmed","Onaylı"],["completed","Tamamlanan"],["cancelled","İptal"]].map(([value,label])=><SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></div>
                    {filteredAppointments.length === 0 ? (
                      <div className="text-center py-10 px-4">
                        <Calendar className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">Henüz randevunuz bulunmamaktadır.</p>
                      </div>
                    ) : (
                      <div className="divide-y dp-appointments-list">
                        {filteredAppointments.map((appointment) => (
                          <div key={appointment.id} className="p-4 hover:bg-muted/20 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                <User className="w-4 h-4 text-primary" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <h4 className="text-sm font-semibold text-foreground truncate">{appointment.patient_name}</h4>
                                  <Badge className={`text-[10px] px-1.5 py-0 ${getStatusColor(appointment.status)}`}>
                                    {getStatusText(appointment.status)}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                  <span>{new Date(appointment.appointment_date).toLocaleDateString('tr-TR')} · {appointment.appointment_time}</span>
                                  <span className="hidden sm:inline">·</span>
                                  <span className="hidden sm:inline">{appointment.appointment_type === 'online' ? 'Online' : 'Yüz Yüze'}</span>
                                  <span className="hidden md:inline">· {appointment.patient_phone}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 flex-shrink-0">
                                {appointment.status === 'pending' && (
                                  <>
                                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-primary hover:bg-muted hover:text-primary" onClick={() => updateAppointmentStatus(appointment.id, 'confirmed')}>
                                      <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                      Onayla
                                    </Button>
                                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-destructive hover:bg-destructive/10" onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}>
                                      İptal
                                    </Button>
                                  </>
                                )}
                                {appointment.status === 'confirmed' && (
                                  <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-primary hover:bg-primary/10" onClick={() => updateAppointmentStatus(appointment.id, 'completed')}>
                                    <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                    Tamamla
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Contracts */}
              <TabsContent value="contracts" className="mt-0 dp-section">
                <div className="bg-background rounded-2xl border">
                  <div className="p-6 border-b">
                    <h2 className="text-xl font-bold text-foreground">Sözleşmeler</h2>
                    <p className="text-sm text-muted-foreground mt-1">Müşteri ön bilgilendirme ve mesafeli satış sözleşmeleri</p>
                  </div>
                  <div className="p-6">
                    {(() => {
                      // Önce ilk onaylı (approved/completed) sözleşmeyi tercih et;
                      // yoksa is_first_order işaretli olanı; o da yoksa en eski kaydı göster.
                      const sortedAsc = [...contracts].sort(
                        (a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
                      );
                      const firstApproved = sortedAsc.find(
                        (c: any) => c.status === 'approved' || c.status === 'completed'
                      );
                      const firstFlagged = sortedAsc.find(
                        (c: any) => c.is_first_order === true || c.subscription_month === 1
                      );
                      const firstContract = firstApproved || firstFlagged || sortedAsc[0];
                      
                      if (!firstContract) {
                        return (
                          <div className="text-center py-12">
                            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                              <FileSignature className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <p className="text-muted-foreground">Henüz sözleşmeniz bulunmamaktadır.</p>
                          </div>
                        );
                      }

                      return (
                        <div className="rounded-xl border p-5 hover:shadow-md transition-all">
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-full bg-muted0/10 flex items-center justify-center flex-shrink-0">
                              <FileSignature className="w-5 h-5 text-primary" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="font-semibold text-foreground">{firstContract.customer_name}</h3>
                                <Badge className="bg-muted text-primary text-xs">Geçerli Sözleşme</Badge>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                                <p>{orderPackageDisplayName(firstContract.package_name,firstContract.amount)} · ₺{firstContract.amount}</p>
                                <p>{paymentMethodLabel(firstContract.payment_method)}</p>
                                <p>{firstContract.customer_email}</p>
                                <p>Sözleşme Tarihi: {new Date(firstContract.created_at).toLocaleDateString('tr-TR')}</p>
                              </div>
                              <div className="flex gap-2 mt-4">
                                <Button size="sm" variant="outline" className="rounded-lg" onClick={() => openContractDialog(firstContract, 'preInfo')}>
                                  <FileText className="w-4 h-4 mr-1.5" />
                                  Ön Bilgilendirme Formu
                                </Button>
                                <Button size="sm" variant="outline" className="rounded-lg" onClick={() => openContractDialog(firstContract, 'distanceSales')}>
                                  <FileSignature className="w-4 h-4 mr-1.5" />
                                  Mesafeli Satış Sözleşmesi
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </TabsContent>

              {/* Referrals */}
              <TabsContent value="referrals" className="mt-0 dp-section">
                <div className="bg-background rounded-2xl border">
                  <div className="p-6 border-b">
                    <h2 className="text-xl font-bold text-foreground">Davetlerim</h2>
                    <p className="text-sm text-muted-foreground mt-1">Davet ettiğiniz uzmanlar ve referans kodunuz</p>
                  </div>
                  <div className="p-6">
                    <SpecialistReferralsPanel variant="web" />
                  </div>
                </div>
              </TabsContent>

              {/* Support */}
              <TabsContent value="questions" className="mt-0 dp-section">
                <SpecialistQuestionsPanel specialistId={doctor.id} />
              </TabsContent>

              <TabsContent value="support" className="mt-0 dp-section">
                <div className="bg-background rounded-2xl border">
                  <div className="p-6 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Destek Talepleri</h2>
                      <p className="text-sm text-muted-foreground mt-1">Destek taleplerinizi görüntüleyin ve yeni talep oluşturun</p>
                    </div>
                    <Dialog open={isCreateTicketOpen} onOpenChange={setIsCreateTicketOpen}>
                      <DialogTrigger asChild>
                        <Button className="rounded-xl pr-primary">
                          <Plus className="w-4 h-4 mr-2" />
                          Yeni Talep
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="pr-modal max-w-[600px]">
                        <DialogHeader>
                          <DialogTitle>Yeni Destek Talebi</DialogTitle>
                          <DialogDescription>Destek ekibimize ulaşın. En kısa sürede yanıtlanacaktır.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="title">Konu</Label>
                            <Input id="title" value={newTicket.title} onChange={(e) => setNewTicket(prev => ({ ...prev, title: e.target.value }))} placeholder="Destek talebinizin konusunu yazın" />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="category">Kategori</Label>
                              <Select value={newTicket.category} onValueChange={(value) => setNewTicket(prev => ({ ...prev, category: value }))}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="general">Genel</SelectItem>
                                  <SelectItem value="technical">Teknik</SelectItem>
                                  <SelectItem value="payment">Ödeme</SelectItem>
                                  <SelectItem value="account">Hesap</SelectItem>
                                  <SelectItem value="other">Diğer</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor="priority">Öncelik</Label>
                              <Select value={newTicket.priority} onValueChange={(value) => setNewTicket(prev => ({ ...prev, priority: value }))}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="low">Düşük</SelectItem>
                                  <SelectItem value="medium">Orta</SelectItem>
                                  <SelectItem value="high">Yüksek</SelectItem>
                                  <SelectItem value="urgent">Acil</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="description">Açıklama</Label>
                            <Textarea id="description" value={newTicket.description} onChange={(e) => setNewTicket(prev => ({ ...prev, description: e.target.value }))} placeholder="Sorununuzu detaylı olarak açıklayın" rows={5} />
                          </div>
                          <div className="flex justify-end gap-3">
                            <Button variant="outline" onClick={() => setIsCreateTicketOpen(false)}>İptal</Button>
                            <Button onClick={handleCreateTicket} disabled={submitting}>
                              {submitting ? "Oluşturuluyor..." : "Talep Oluştur"}
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <div className="p-6">
                    <div className="pr-actions mb-5">{[["all","Tümü"],["open","Açık"],["in_progress","İşlemde"],["resolved","Çözüldü"],["closed","Kapalı"]].map(([value,label])=><Button key={value} variant={supportFilter===value ? "default" : "outline"} size="sm" onClick={()=>setSupportFilter(value)}>{label}</Button>)}</div>
                    {supportTickets.filter(ticket=>supportFilter==="all" || ticket.status===supportFilter).length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                          <MessageSquare className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <p className="text-muted-foreground">Henüz destek talebiniz bulunmamaktadır.</p>
                        <p className="text-xs text-muted-foreground mt-2">Yeni talep oluşturmak için yukarıdaki butonu kullanın.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {supportTickets.filter(ticket=>supportFilter==="all" || ticket.status===supportFilter).map((ticket) => (
                          <div key={ticket.id} className="rounded-xl border p-5 hover:shadow-md transition-all">
                            <div className="flex items-center gap-3 mb-3">
                              <h3 className="font-semibold text-foreground">{ticket.title}</h3>
                              <Badge className={`text-xs ${getTicketPriorityColor(ticket.priority)}`}>{getTicketPriorityText(ticket.priority)}</Badge>
                              <Badge className={`text-xs ${getTicketStatusColor(ticket.status)}`}>{getTicketStatusText(ticket.status)}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{ticket.description}</p>
                            <p className="text-xs text-muted-foreground">Oluşturulma: {new Date(ticket.created_at).toLocaleDateString('tr-TR')}</p>
                            {ticket.admin_response && (
                              <div className="bg-primary/5 rounded-xl p-4 mt-4 border border-primary/10">
                                <h4 className="font-medium text-foreground mb-1 text-sm">Destek Ekibi Cevabı:</h4>
                                <p className="text-sm text-muted-foreground">{ticket.admin_response}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Blog */}
              <TabsContent value="blog" className="mt-0 dp-section">
                <div className="bg-background rounded-2xl border">
                  <DoctorBlogManagement doctorId={doctor.id} doctorName={doctor.name} doctorSpecialty={doctor.specialty} />
                </div>
              </TabsContent>

              {/* Subscription / Aboneliğim */}
              <TabsContent value="subscription" className="mt-0 dp-section">
                <div className="bg-background rounded-2xl border">
                  <div className="p-6 border-b">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-foreground">Aboneliğim</h2>
                          <p className="text-sm text-muted-foreground mt-0.5">Aylık abonelik siparişlerinizi görüntüleyin</p>
                        </div>
                      </div>
                      {contracts.length > 0 && (
                        <Button
                          onClick={() => setIsPaymentChangeOpen(true)}
                          className="gap-2"
                        >
                          <CreditCard className="w-4 h-4" />
                          {(() => {
                            const latest = contracts[0];
                            const isBank = latest?.payment_method === "bank_transfer" || latest?.payment_method === "banka_havalesi";
                            return isBank ? "Kredi Kartına Geç" : "Ödeme Yöntemimi Değiştir";
                          })()}
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="p-6">
                    {contracts[0] && <div className="dp-subscription-hero"><div><span className="pr-badge">{contracts[0].status === "pending" ? "Bekleyen" : "Onaylandı"}</span><h3>{orderPackageDisplayName(contracts[0].package_name,contracts[0].amount)}</h3><strong>₺{contracts[0].amount?.toLocaleString("tr-TR")}</strong><p>{paymentMethodLabel(contracts[0].payment_method)} · {new Date(contracts[0].created_at).toLocaleDateString("tr-TR")}</p></div>{contracts[0].package_features?.length > 0 && <ul>{contracts[0].package_features.map((feature:string)=><li key={feature} className="flex gap-2"><Check size={14}/>{feature}</li>)}</ul>}</div>}
                    {contracts.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                          <Package className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <p className="text-muted-foreground">Henüz abonelik siparişiniz bulunmamaktadır.</p>
                      </div>
                    ) : (
                      <div className="dp-subscription-history">
                        {(() => {
                          // Aynı ay için onaylı/tamamlanmış sipariş varsa, o ayın bekleyen siparişlerini gizle
                          const paidMonths = new Set(
                            contracts
                              .filter((o: any) => (o.status === 'approved' || o.status === 'completed') && o.subscription_month)
                              .map((o: any) => o.subscription_month)
                          );
                          return contracts.filter((o: any) => {
                            if (o.status === 'pending' && o.subscription_month && paidMonths.has(o.subscription_month)) {
                              return false;
                            }
                            return true;
                          });
                        })().map((order: any) => {
                          const statusConfig: Record<string, { label: string; className: string }> = {
                            pending: { label: 'Bekleyen', className: 'bg-muted text-muted-foreground border-amber-200' },
                            approved: { label: 'Onaylandı', className: 'bg-muted text-primary border-emerald-200' },
                            completed: { label: 'Tamamlandı', className: 'bg-muted text-muted-foreground border-sky-200' },
                            cancelled: { label: 'İptal', className: 'bg-muted text-muted-foreground border-red-200' },
                          };
                          const status = statusConfig[order.status] || statusConfig.pending;

                          return (
                            <div key={order.id} className="rounded-2xl border p-5 hover:shadow-md transition-all">
                              {/* Header */}
                              <div className="flex items-center justify-between mb-4">
                                <Badge className={`text-xs ${status.className}`}>
                                  {status.label}
                                </Badge>
                                {order.subscription_month && (
                                  <span className="text-xs font-medium text-muted-foreground">{order.subscription_month}. Ay</span>
                                )}
                              </div>

                              {/* Package Info */}
                              <h3 className="font-semibold text-foreground mb-1">{orderPackageDisplayName(order.package_name,order.amount)}</h3>
                              <p className="text-xs text-muted-foreground mb-3">{order.package_type}</p>

                              {/* Price */}
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-lg font-bold text-primary">{order.amount?.toLocaleString('tr-TR')} ₺</span>
                                <span className="text-xs text-muted-foreground">
                                  {order.payment_method === 'credit_card' ? 'Kredi Kartı' : 'Banka Havalesi'}
                                </span>
                              </div>

                              {/* Date */}
                              <div className="pt-3 border-t">
                                <p className="text-xs text-muted-foreground">
                                  {new Date(order.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </p>
                                {/^[A-Z0-9]{16}$/.test(order.invoice_number || '') && order.invoice_date && (order.status === 'approved' || order.status === 'completed') && (
                                  <button type="button" onClick={() => openInvoicePdf(order.id)}
                                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                                    <FileText className="h-3.5 w-3.5" /> Faturayı görüntüle
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Test Results */}

              {/* Portfolio */}
              <TabsContent value="portfolio" className="mt-0 dp-section">
                <div className="bg-background rounded-2xl border p-6">
                  <ClientPortfolio specialistId={doctor.id} />
                </div>
              </TabsContent>

              {/* Profile */}
              <TabsContent value="profile" className="mt-0 dp-section">
                <div className="bg-background rounded-2xl border">
                  <ErrorBoundary
                    fallback={
                      <div className="p-8 text-center space-y-3">
                        <p className="text-sm text-muted-foreground">
                          Profil düzenleyici yüklenirken bir sorun oluştu. Lütfen sayfayı yenileyin.
                        </p>
                        <Button variant="ghost"
                          className="inline-flex items-center rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow hover:opacity-90"
                          onClick={() => window.location.reload()}
                        >
                          Sayfayı Yenile
                        </Button>
                      </div>
                    }
                  >
                    <DoctorProfileEditor initialTab={profileTab} onNavigate={selectTab} />
                  </ErrorBoundary>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>

      <nav className="dp-bottom-nav">{[{id:"dashboard",label:"Panel",icon:BarChart3},{id:"appointments",label:"Randevular",icon:Calendar},{id:"blog",label:"Blog",icon:PenLine},{id:"profile",label:"Profil",icon:User},{id:"menu",label:"Menü",icon:Menu}].map(item=><Button key={item.id} variant="ghost" className={activeTab===item.id ? "is-active" : ""} onClick={()=>item.id==="menu" ? setMenuOpen(true) : selectTab(item.id)}><item.icon size={18}/>{item.label}</Button>)}</nav>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}><SheetContent side="left" className="dp-mobile-drawer"><SheetHeader><SheetTitle>Uzman Paneli</SheetTitle></SheetHeader>{sidebarNav}<div className="dp-sidebar-bottom"><Button variant="ghost" asChild><a href={profileHref} target="_blank" rel="noopener noreferrer"><ExternalLink size={16}/>Profilimi görüntüle</a></Button><Button variant="ghost" onClick={handleLogout}><LogOut size={16}/>Çıkış Yap</Button></div></SheetContent></Sheet>
      <Dialog open={isAppointmentOpen} onOpenChange={setIsAppointmentOpen}><DialogContent className="pr-modal max-w-[600px]"><DialogHeader><DialogTitle>Yeni Randevu Ekle</DialogTitle><DialogDescription>Profilinize yeni bir randevu ekleyin.</DialogDescription></DialogHeader><AppointmentFormComponent doctorId={doctor.id} onSuccess={()=>{setIsAppointmentOpen(false);fetchAppointments(doctor.id);}}/></DialogContent></Dialog>
      <PaymentMethodChangeDialog
        open={isPaymentChangeOpen}
        onClose={() => setIsPaymentChangeOpen(false)}
        currentPaymentMethod={contracts[0]?.payment_method}
      />

      {selectedContract && (
        <ContractDialog
          open={isContractDialogOpen}
          onClose={() => setIsContractDialogOpen(false)}
          contractType={contractType}
          formData={{
            name: (selectedContract.customer_name || '').split(' ')[0] || selectedContract.customer_name,
            surname: (selectedContract.customer_name || '').split(' ').slice(1).join(' '),
            email: selectedContract.customer_email,
            phone: selectedContract.customer_phone || '',
            tcNo: selectedContract.customer_tc_no || '',
            address: selectedContract.customer_address || '',
            city: selectedContract.customer_city || '',
            companyName: selectedContract.company_name || '',
            taxNumber: selectedContract.company_tax_no || '',
            taxOffice: selectedContract.company_tax_office || ''
          }}
          selectedPackage={{
            name: selectedContract.packages?.name || selectedContract.package_name,
            price: selectedContract.amount,
            features: selectedContract.package_features || []
          }}
          paymentMethod={selectedContract.payment_method}
          customerType={selectedContract.customer_type}
          clientIP={selectedContract.contract_ip_address || ''}
          orderCreatedAt={selectedContract.created_at}
          savedPreInfoHtml={selectedContract.pre_info_pdf_content}
          savedDistanceSalesHtml={selectedContract.distance_sales_pdf_content}
        />
      )}
    </div>
  );
};

async function openInvoicePdf(orderId: string) {
  const win = window.open('', '_blank');
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/specialist-invoice-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${session?.access_token ?? ''}` },
      body: JSON.stringify({ orderId }),
    });
    if (!res.ok || !(res.headers.get('content-type') || '').includes('application/pdf')) {
      const body = await res.json().catch(() => ({}));
      win?.close();
      window.alert(body.message || body.error || 'Fatura şu anda açılamadı, lütfen daha sonra tekrar deneyin.');
      return;
    }
    const url = URL.createObjectURL(await res.blob());
    if (win) win.location.href = url; else window.location.href = url;
  } catch {
    win?.close();
    window.alert('Fatura şu anda açılamadı, lütfen daha sonra tekrar deneyin.');
  }
}

export default DoctorDashboard;
