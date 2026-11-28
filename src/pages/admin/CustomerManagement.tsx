import "./panel-pages.css";
import "../panel-refresh.css";
import PanelKpi from "@/components/admin/PanelKpi";
import { exportPanelCsv, paymentMethodLabel } from "@/lib/panelPresentation";
import { orderPackageDisplayName } from "@/lib/newSaleCatalog";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useUserRole } from "@/hooks/useUserRole";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import AdminBackButton from "@/components/AdminBackButton";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Search, Eye, Edit, Calendar, User, Mail, Phone, MapPin, CreditCard, Check, X, TrendingUp, Users, Award, Clock, Flame, DollarSign, Trash2, ChevronLeft, ChevronRight, PhoneCall, Download, RefreshCw } from "lucide-react";
import { getMonthName } from "@/utils/monthUtils";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths } from "date-fns";
import { tr } from "date-fns/locale";

interface Customer {
  id: string;
  customer_email: string;
  customer_name: string;
  customer_phone: string | null;
  customer_tc_no: string | null;
  customer_address: string | null;
  customer_city: string | null;
  package_name: string;
  amount: number;
  payment_method: string;
  registration_date: string;
  monthly_payment_day: number;
  total_months: number;
  paid_months: number[];
  current_month: number;
  is_active: boolean;
  created_at: string;
}

interface Specialist {
  id: string;
  name: string;
  specialty: string;
  city: string;
  phone?: string;
  email?: string;
  payment_day?: number;
  package_price?: number;
  is_active: boolean;
  created_at: string;
}

const CustomerManagement = () => {
  const { userProfile } = useUserRole();
  const isStaff = userProfile?.role === 'staff';
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [loading, setLoading] = useState(true);
  const [specialistsLoading, setSpecialistsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [searchTerm, statusFilter]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [editingTotalMonths, setEditingTotalMonths] = useState<string | null>(null);
  const [newTotalMonths, setNewTotalMonths] = useState<number>(12);
  const [editingAmount, setEditingAmount] = useState<string | null>(null);
  const [newAmount, setNewAmount] = useState<number>(3000);
  const [editingPaymentDay, setEditingPaymentDay] = useState<string | null>(null);
  const [newPaymentDay, setNewPaymentDay] = useState<number>(1);
  const [editingPackagePrice, setEditingPackagePrice] = useState<string | null>(null);
  const [newPackagePrice, setNewPackagePrice] = useState<number>(2998);
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  const [autoCallLoading, setAutoCallLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchCustomers();
    fetchSpecialists();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('automatic_orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setCustomers(data || []);
      setSelectedCustomer(previous => previous ? (data || []).find(c => c.id === previous.id) || null : null);
      
      toast({
        title: "Başarılı",
        description: "Müşteri verileri yüklendi"
      });
    } catch (error) {
      console.error('Müşteri verileri yüklenirken hata:', error);
      toast({
        title: "Hata",
        description: "Müşteri verileri yüklenirken bir hata oluştu",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecialists = async () => {
    try {
      setSpecialistsLoading(true);
      const { data, error } = await supabase
        .from('specialists')
        .select('id, name, specialty, city, phone, email, payment_day, package_price, is_active, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      // Sort specialists: payment due today first, then others
      const today = new Date().getDate();
      const sortedData = (data || []).sort((a, b) => {
        const aHasPaymentToday = (a.payment_day || 1) === today;
        const bHasPaymentToday = (b.payment_day || 1) === today;
        
        if (aHasPaymentToday && !bHasPaymentToday) return -1;
        if (!aHasPaymentToday && bHasPaymentToday) return 1;
        return 0;
      });

      setSpecialists(sortedData);
    } catch (error) {
      console.error('Uzman verileri yüklenirken hata:', error);
      toast({
        title: "Hata",
        description: "Uzman verileri yüklenirken bir hata oluştu",
        variant: "destructive"
      });
    } finally {
      setSpecialistsLoading(false);
    }
  };

  const triggerAutoCall = async () => {
    try {
      setAutoCallLoading(true);
      const { data, error } = await supabase.functions.invoke('verimor-auto-call', {
        body: {}
      });
      
      if (error) throw error;
      
      if (data?.success) {
        toast({
          title: "Otomatik Arama Başlatıldı",
          description: `${data.called_count} kişiye otomatik arama kampanyası oluşturuldu`,
        });
      } else {
        toast({
          title: "Bilgi",
          description: data?.message || "Aranacak ödeme yapmamış kişi bulunamadı",
        });
      }
    } catch (error: any) {
      console.error('Auto call error:', error);
      toast({
        title: "Hata",
        description: "Otomatik arama başlatılırken bir hata oluştu: " + (error.message || ''),
        variant: "destructive"
      });
    } finally {
      setAutoCallLoading(false);
    }
  };

  const updateSpecialistPaymentDay = async (specialistId: string, paymentDay: number) => {
    try {
      const { error } = await supabase
        .from('specialists')
        .update({ payment_day: paymentDay })
        .eq('id', specialistId);

      if (error) {
        throw error;
      }

      await fetchSpecialists();
      setEditingPaymentDay(null);
      
      toast({
        title: "Başarılı",
        description: `Ödeme günü ${paymentDay}. gün olarak güncellendi`
      });
    } catch (error) {
      console.error('Ödeme günü güncellenirken hata:', error);
      toast({
        title: "Hata",
        description: "Ödeme günü güncellenirken bir hata oluştu",
        variant: "destructive"
      });
    }
  };

  const updateSpecialistPackagePrice = async (specialistId: string, packagePrice: number) => {
    try {
      const { error } = await supabase
        .from('specialists')
        .update({ package_price: packagePrice })
        .eq('id', specialistId);

      if (error) {
        throw error;
      }

      await fetchSpecialists();
      setEditingPackagePrice(null);
      
      toast({
        title: "Başarılı",
        description: `Paket fiyatı ₺${packagePrice.toLocaleString('tr-TR')} olarak güncellendi`
      });
    } catch (error) {
      console.error('Paket fiyatı güncellenirken hata:', error);
      toast({
        title: "Hata",
        description: "Paket fiyatı güncellenirken bir hata oluştu",
        variant: "destructive"
      });
    }
  };

  const updateTotalMonths = async (customerId: string, totalMonths: number) => {
    try {
      const { error } = await supabase
        .from('automatic_orders')
        .update({ total_months: totalMonths })
        .eq('id', customerId);

      if (error) {
        throw error;
      }

      await fetchCustomers();
      setEditingTotalMonths(null);
      
      toast({
        title: "Başarılı",
        description: `Toplam ay sayısı ${totalMonths} olarak güncellendi`
      });
    } catch (error) {
      console.error('Toplam ay sayısı güncellenirken hata:', error);
      toast({
        title: "Hata",
        description: "Toplam ay sayısı güncellenirken bir hata oluştu",
        variant: "destructive"
      });
    }
  };

  const updateAmount = async (customerId: string, amount: number) => {
    try {
      const { error } = await supabase
        .from('automatic_orders')
        .update({ amount: amount })
        .eq('id', customerId);

      if (error) {
        throw error;
      }

      await fetchCustomers();
      setEditingAmount(null);
      
      toast({
        title: "Başarılı",
        description: `Paket fiyatı ₺${amount.toLocaleString('tr-TR')} olarak güncellendi`
      });
    } catch (error) {
      console.error('Paket fiyatı güncellenirken hata:', error);
      toast({
        title: "Hata",
        description: "Paket fiyatı güncellenirken bir hata oluştu",
        variant: "destructive"
      });
    }
  };

  const deleteCustomer = async (customerId: string, customerName: string) => {
    try {
      const { error } = await supabase
        .from('automatic_orders')
        .delete()
        .eq('id', customerId);

      if (error) {
        throw error;
      }

      await fetchCustomers();
      
      toast({
        title: "Başarılı",
        description: `${customerName} müşterisi başarıyla silindi`
      });
    } catch (error) {
      console.error('Müşteri silinirken hata:', error);
      toast({
        title: "Hata",
        description: "Müşteri silinirken bir hata oluştu",
        variant: "destructive"
      });
    }
  };

  const togglePaymentStatus = async (customerId: string, month: number) => {
    try {
      const customer = customers.find(c => c.id === customerId);
      if (!customer) return;

      const currentPaidMonths = customer.paid_months || [];
      const isCurrentlyPaid = currentPaidMonths.includes(month);
      
      let updatedPaidMonths;
      if (isCurrentlyPaid) {
        updatedPaidMonths = currentPaidMonths.filter(m => m !== month);
      } else {
        updatedPaidMonths = [...currentPaidMonths, month].sort((a, b) => a - b);
      }

      const { error } = await supabase
        .from('automatic_orders')
        .update({ paid_months: updatedPaidMonths })
        .eq('id', customerId);

      if (error) {
        throw error;
      }

      await fetchCustomers();
      
      toast({
        title: "Başarılı",
        description: isCurrentlyPaid 
          ? `${month}. ay ödemesi iptal edildi` 
          : `${month}. ay ödemesi işaretlendi`
      });
    } catch (error) {
      console.error('Ödeme durumu güncellenirken hata:', error);
      toast({
        title: "Hata",
        description: "Ödeme durumu güncellenirken bir hata oluştu",
        variant: "destructive"
      });
    }
  };

  const getPaymentStatus = (customer: Customer) => {
    const paidMonthsCount = customer.paid_months?.length || 0;
    const totalMonths = customer.total_months;
    
    if (paidMonthsCount >= totalMonths) {
      return { text: "Tamamlandı", color: "pr-mint" };
    } else if (paidMonthsCount > 0) {
      return { text: "Devam Ediyor", color: "pr-soft" };
    } else {
      return { text: "Başlamamış", color: "bg-muted text-muted-foreground border-border" };
    }
  };

  const renderPaymentMonths = (customer: Customer, interactive = false) => {
    const paid = customer.paid_months || [];
    const next = Array.from({length:customer.total_months}, (_,i)=>i+1).find(month=>!paid.includes(month));
    return <div className="pr-months"><div className="pr-month-grid">{Array.from({length:customer.total_months}, (_, i) => {
      const month=i+1, isPaid=paid.includes(month);
      return interactive ? <Button key={month} variant="ghost" aria-label={`${month}. ay: ${isPaid ? "ödendi, iptal et" : "ödenmedi, işaretle"}`} title={`${month}. ay — ${isPaid ? "Ödemeyi iptal et" : "Ödeme olarak işaretle"}`} className={isPaid ? "is-paid" : next === month ? "is-next" : ""} onClick={()=>togglePaymentStatus(customer.id, month)}>{isPaid ? <Check size={11}/> : month}</Button> : <span key={month} className={isPaid ? "is-paid" : next === month ? "is-next" : ""}>{isPaid ? <Check size={11}/> : month}</span>;
    })}</div><div className="pr-month-footer"><progress className="pr-payment-progress" max={customer.total_months || 1} value={paid.length}/><span>{paid.length} / {customer.total_months} ay</span></div></div>;
  };

  const filteredCustomers = customers.filter(customer => {
    const searchLower = searchTerm.toLowerCase();
    return (
      customer.customer_name.toLowerCase().includes(searchLower) ||
      customer.customer_email.toLowerCase().includes(searchLower) ||
      orderPackageDisplayName(customer.package_name, customer.amount).toLowerCase().includes(searchLower)
    ) && (statusFilter === "all" || getPaymentStatus(customer).text === statusFilter);
  });

  const getCustomerStats = () => {
    const totalCustomers = customers.length;
    const activeCustomers = customers.filter(c => c.is_active).length;
    const completedCustomers = customers.filter(c => 
      (c.paid_months?.length || 0) >= c.total_months
    ).length;
    
    // Calculate monthly revenue from all active customers
    const monthlyRevenue = customers
      .filter(c => c.is_active)
      .reduce((total, customer) => {
        const monthlyAmount = Number(customer.amount) || 0;
        return total + monthlyAmount;
      }, 0);

    return { totalCustomers, activeCustomers, completedCustomers, monthlyRevenue };
  };

  const stats = getCustomerStats();
  
  // Get today's payment due specialists
  const today = new Date().getDate();
  const todayPaymentDue = specialists.filter(specialist => 
    (specialist.payment_day || 1) === today && specialist.is_active
  );

  // Calendar related functions
  const getPaymentDatesForMonth = (date: Date) => {
    const paymentDates: { [key: string]: { customers: Customer[], specialists: Specialist[] } } = {};
    
    // Add customer payment dates
    customers.forEach(customer => {
      if (customer.is_active) {
        const paymentDay = customer.monthly_payment_day;
        const paymentDate = new Date(date.getFullYear(), date.getMonth(), paymentDay);
        const dateKey = format(paymentDate, 'yyyy-MM-dd');
        
        if (!paymentDates[dateKey]) {
          paymentDates[dateKey] = { customers: [], specialists: [] };
        }
        paymentDates[dateKey].customers.push(customer);
      }
    });

    // Add specialist payment dates
    specialists.forEach(specialist => {
      if (specialist.is_active && specialist.payment_day) {
        const paymentDate = new Date(date.getFullYear(), date.getMonth(), specialist.payment_day);
        const dateKey = format(paymentDate, 'yyyy-MM-dd');
        
        if (!paymentDates[dateKey]) {
          paymentDates[dateKey] = { customers: [], specialists: [] };
        }
        paymentDates[dateKey].specialists.push(specialist);
      }
    });

    return paymentDates;
  };

  const renderCalendarView = () => {
    const paymentDates=getPaymentDatesForMonth(currentCalendarDate);
    const monthStart=startOfMonth(currentCalendarDate), monthEnd=endOfMonth(currentCalendarDate);
    const days=eachDayOfInterval({start:monthStart,end:monthEnd});
    const totals=Object.values(paymentDates).reduce((acc, day)=>({customers:acc.customers+day.customers.length,specialists:acc.specialists+day.specialists.length}),{customers:0,specialists:0});
    return <div><div className="pr-calendar-head"><Button variant="outline" onClick={()=>setCurrentCalendarDate(subMonths(currentCalendarDate,1))}><ChevronLeft size={16}/>Önceki ay</Button><div><h3>{format(currentCalendarDate,"MMMM yyyy",{locale:tr})}</h3><p>Toplam {totals.customers} müşteri ödemesi · {totals.specialists} uzman takibi</p></div><Button variant="outline" onClick={()=>setCurrentCalendarDate(addMonths(currentCalendarDate,1))}>Sonraki ay<ChevronRight size={16}/></Button></div>
      <div className="pr-actions mb-4"><span className="pr-badge pr-mint">Müşteri ödemesi</span><span className="pr-badge pr-peach">Uzman takibi</span><span className="pr-badge pr-soft">Bugün</span></div>
      <div className="pr-calendar-grid">{["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"].map(d=><span key={d} className="text-center text-xs text-muted-foreground py-2">{d}</span>)}{Array.from({length:(monthStart.getDay()+6)%7},(_,i)=><div key={`empty-${i}`} className="pr-calendar-day is-empty"/>)}{days.map(day=>{const payments=paymentDates[format(day,"yyyy-MM-dd")];return <div key={day.toISOString()} className={`pr-calendar-day ${isSameDay(day,new Date()) ? "is-today" : ""}`}><span>{format(day,"d")}</span>{payments?.customers.length > 0 && <div className="pr-calendar-pill pr-mint" title={payments.customers.map(c=>c.customer_name).join(", ")}><CreditCard/><span>{payments.customers.length}</span><em>Müşteri</em></div>}{payments?.specialists.length > 0 && <TooltipProvider><Tooltip><TooltipTrigger asChild><div className="pr-calendar-pill pr-peach"><User/><span>{payments.specialists.length}</span><em>Uzman</em></div></TooltipTrigger><TooltipContent>{payments.specialists.map(s=><p key={s.id}>{s.name}</p>)}</TooltipContent></Tooltip></TooltipProvider>}</div>})}</div></div>;
  };

  const pageCount=Math.max(1,Math.ceil(filteredCustomers.length/6));
  const currentPage=Math.min(page,pageCount);
  const visibleCustomers=filteredCustomers.slice((currentPage-1)*6,currentPage*6);
  return (
    <div className="pr-page pr-customers">
      <div className="pr-inner">
        <div className="pr-crumb"><AdminBackButton/>Danışanlar & Randevu / Müşteri Yönetimi</div>
        <header className="pr-heading"><div><h1>Müşteri yönetimi</h1><p>Müşteri bilgilerini yönetin ve ödeme durumlarını takip edin</p></div><div className="pr-actions"><Button variant="outline" onClick={()=>exportPanelCsv("musteriler.csv", [["Müşteri","E-posta","Telefon","Paket","Aylık fiyat","Durum","Ödenen ay","Toplam ay"],...filteredCustomers.map(c=>[c.customer_name,c.customer_email,c.customer_phone,orderPackageDisplayName(c.package_name,c.amount),c.amount,getPaymentStatus(c).text,c.paid_months?.length || 0,c.total_months])])}><Download size={16}/>Dışa aktar</Button></div></header>
        {!isStaff && <div className="pr-kpis"><PanelKpi label="Toplam müşteri" value={stats.totalCustomers} detail="Tüm müşteriler" icon={Users}/><PanelKpi label="Aktif müşteri" value={stats.activeCustomers} detail={`%${stats.totalCustomers ? Math.round(stats.activeCustomers/stats.totalCustomers*100) : 0} aktif`} icon={TrendingUp} tone="mint"/><PanelKpi label="Tamamlanan" value={stats.completedCustomers} detail="Ödeme süresi tamamlanan" icon={Award} tone="peach"/><PanelKpi label="Aylık gelir" value={`₺${stats.monthlyRevenue.toLocaleString('tr-TR')}`} detail="Aktif paketlerin aylık toplamı" icon={DollarSign} tone="lavender"/></div>}
        {todayPaymentDue.length > 0 ? <section className="pr-due"><div className="pr-card-head"><div className="flex items-center gap-3"><span className="pr-icon pr-rose"><Clock size={20}/></span><div><h3>Bugün ödemesi olan uzmanlar</h3><p>Her ayın {today}. günü ödeme takibi olan aktif müşteriler</p></div></div><span className="pr-badge pr-rose">{todayPaymentDue.length} uzman</span></div><div className="pr-due-grid">{todayPaymentDue.map(specialist=><div key={specialist.id} className="pr-due-item"><div className="flex items-center gap-2"><span className="pr-avatar">{specialist.name.split(/\s+/).slice(0,2).map(w=>w[0]).join("")}</span><div><h3>{specialist.name}</h3><p className="text-xs text-muted-foreground">{specialist.specialty} · {specialist.city}</p></div></div><dl><div><dt>Ödeme günü</dt><dd className="pr-value-peach">Her ayın {specialist.payment_day || 1}. günü</dd></div><div><dt>Paket fiyatı</dt><dd className={specialist.package_price ? "pr-value-mint" : "text-muted-foreground"}>{specialist.package_price ? `₺${specialist.package_price.toLocaleString("tr-TR")}` : "Fiyat girilmemiş"}</dd></div></dl><div className="pr-due-contact">{specialist.phone && <p>{specialist.phone}</p>}{specialist.email && <p>{specialist.email}</p>}</div>{specialist.phone && <Button variant="ghost" className="pr-soft" asChild><a href={`tel:${specialist.phone}`}><Phone size={14}/>Ara</a></Button>}</div>)}</div><div className="pr-due-foot"><span className="flex items-center gap-2"><Calendar size={15}/>Bugün: {new Date().toLocaleDateString('tr-TR',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</span><div className="pr-actions"><span>Toplam beklenen <strong>₺{todayPaymentDue.reduce((sum,s)=>sum+(s.package_price || 0),0).toLocaleString('tr-TR')}</strong></span>{!isStaff && <Button onClick={triggerAutoCall} disabled={autoCallLoading} className="pr-primary"><PhoneCall size={16}/>{autoCallLoading ? "Aranıyor..." : "Otomatik Ara"}</Button>}</div></div></section> : <div className="pr-card pr-empty mb-6"><Check/><p>Bugün ödemesi olan uzman bulunmuyor</p></div>}

        {/* Tabs for different views */}
        <Tabs defaultValue="list" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
            <TabsTrigger value="list" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Müşteri Listesi <span className="pr-badge pr-soft">{customers.length}</span>
            </TabsTrigger>
            <TabsTrigger value="calendar" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Ödeme Takvimi
            </TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="space-y-6">
            {/* Search and Actions */}
            <Card className="pr-card">
              <CardContent className="pr-toolbar !m-0">
                <div className="flex flex-wrap w-full gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <Input
                      placeholder="Müşteri adı, e-posta veya paket adı ile ara..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-12 h-12 border-border focus:border-blue-400 focus:ring-blue-400"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger className="w-44"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">Tüm durumlar</SelectItem>{["Başlamamış","Devam Ediyor","Tamamlandı"].map(status=><SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent></Select>
                  <Button 
                    variant="outline" onClick={fetchCustomers}
                    className="h-11 px-5"
                  >
                    <RefreshCw size={16} className="mr-2"/>Yenile
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Customers Table */}
            <Card className="pr-table-wrap">
              <CardHeader className="bg-muted border-b border-border">
                <CardTitle className="text-xl text-foreground">Müşteri Listesi</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table className="pr-table">
                <TableHeader>
                  <TableRow className="bg-muted hover:bg-muted">
                    <TableHead className="font-semibold text-muted-foreground">Müşteri Bilgileri</TableHead>
                    <TableHead className="font-semibold text-muted-foreground">Paket & Fiyat</TableHead>
                    <TableHead className="font-semibold text-muted-foreground">Durum</TableHead>
                    <TableHead className="font-semibold text-muted-foreground">Ödeme Takibi</TableHead>
                    <TableHead className="font-semibold text-muted-foreground">Toplam Ay</TableHead>
                    <TableHead className="font-semibold text-muted-foreground">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-muted-foreground">Yükleniyor...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filteredCustomers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12">
                        <div className="text-muted-foreground">
                          <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                          <p className="text-lg font-medium">Müşteri bulunamadı</p>
                          <p className="text-sm">Arama kriterlerinizi değiştirmeyi deneyin</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    visibleCustomers.map((customer) => {
                      const paymentStatus = getPaymentStatus(customer);
                      return (
                        <TableRow key={customer.id} className="hover:bg-muted transition-colors">
                          <TableCell className="py-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2"><span className="pr-avatar">{customer.customer_name.split(/\s+/).slice(0,2).map(w=>w[0]).join("")}</span><strong>{customer.customer_name}</strong></div>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Mail className="w-3 h-3" />
                                {customer.customer_email}
                              </div>
                              {customer.customer_phone && (
                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                  <Phone className="w-3 h-3" />
                                  {customer.customer_phone}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="space-y-2">
                              <div className="font-medium text-foreground">{orderPackageDisplayName(customer.package_name, customer.amount)}</div>
                              {editingAmount === customer.id ? (
                                <div className="flex items-center gap-2">
                                  <Input
                                    type="number"
                                    value={newAmount}
                                    onChange={(e) => setNewAmount(Number(e.target.value))}
                                    className="w-24 text-sm h-8"
                                    min="0"
                                    step="100"
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => updateAmount(customer.id, newAmount)}
                                    className="h-8 px-3 bg-emerald-600 hover:bg-emerald-700"
                                  >
                                    <Check className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setEditingAmount(null)}
                                    className="h-8 px-3"
                                  >
                                    <X className="w-3 h-3" />
                                  </Button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-emerald-600">
                                    ₺{Number(customer.amount).toLocaleString('tr-TR')} / ay
                                  </span>
                                  {!isStaff && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => {
                                      setEditingAmount(customer.id);
                                      setNewAmount(Number(customer.amount));
                                    }}
                                    className="h-6 w-6 p-0 hover:bg-muted"
                                  >
                                    <Edit className="w-3 h-3" />
                                  </Button>
                                  )}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <Badge className={`${paymentStatus.color} border font-medium px-3 py-1`}>
                              {paymentStatus.text}
                            </Badge>
                          </TableCell>
                          <TableCell className="py-6">
                            {renderPaymentMonths(customer, true)}
                          </TableCell>
                          <TableCell className="py-4">
                            {editingTotalMonths === customer.id ? (
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  value={newTotalMonths}
                                  onChange={(e) => setNewTotalMonths(Number(e.target.value))}
                                  className="w-20 h-8"
                                  min="1"
                                  max="60"
                                />
                                <Button
                                  size="sm"
                                  onClick={() => updateTotalMonths(customer.id, newTotalMonths)}
                                  className="h-8 px-3 bg-emerald-600 hover:bg-emerald-700"
                                >
                                  <Check className="w-3 h-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setEditingTotalMonths(null)}
                                  className="h-8 px-3"
                                >
                                  <X className="w-3 h-3" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-foreground">{customer.total_months} ay</span>
                                {!isStaff && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setEditingTotalMonths(customer.id);
                                    setNewTotalMonths(customer.total_months);
                                  }}
                                  className="h-6 w-6 p-0 hover:bg-muted"
                                >
                                  <Edit className="w-3 h-3" />
                                </Button>
                                )}
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="flex items-center gap-2">
                              <Dialog>
                                <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setSelectedCustomer(customer)}
                                className="h-8 px-4 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors"
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                Detay
                                  </Button>
                                </DialogTrigger>
                              <DialogContent className="pr-modal pr-drawer">
                                <DialogHeader>
                                  <DialogTitle className="text-xl flex items-center gap-2">
                                    <User className="w-5 h-5" />
                                    Müşteri Detayları
                                  </DialogTitle>
                                  <DialogDescription>
                                    {selectedCustomer?.customer_name} müşterisinin detaylı bilgileri
                                  </DialogDescription>
                                </DialogHeader>
                                {selectedCustomer && (
                                  <div className="space-y-6">
                                    {/* Personal Information */}
                                    <div className="bg-muted rounded-lg p-4">
                                      <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                                        <User className="w-4 h-4" />
                                        Kişisel Bilgiler
                                      </h3>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <Label className="text-sm font-medium text-muted-foreground">Ad Soyad</Label>
                                          <p className="font-medium text-foreground">{selectedCustomer.customer_name}</p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-muted-foreground">E-posta</Label>
                                          <p className="font-medium text-foreground">{selectedCustomer.customer_email}</p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-muted-foreground">Telefon</Label>
                                          <p className="font-medium text-foreground">{selectedCustomer.customer_phone || 'Belirtilmemiş'}</p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-muted-foreground">TC Kimlik No</Label>
                                          <p className="font-medium text-foreground">{selectedCustomer.customer_tc_no || 'Belirtilmemiş'}</p>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Address Information */}
                                    <div className="bg-muted rounded-lg p-4">
                                      <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                                        <MapPin className="w-4 h-4" />
                                        Adres Bilgileri
                                      </h3>
                                      <p className="font-medium text-foreground">
                                        {selectedCustomer.customer_address || 'Belirtilmemiş'}
                                        {selectedCustomer.customer_city && `, ${selectedCustomer.customer_city}`}
                                      </p>
                                    </div>

                                    {/* Package Information */}
                                    <div className="bg-muted rounded-lg p-4">
                                      <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                                        <CreditCard className="w-4 h-4" />
                                        Paket Bilgileri
                                      </h3>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <Label className="text-sm font-medium text-muted-foreground">Paket</Label>
                                          <p className="font-medium text-foreground">{orderPackageDisplayName(selectedCustomer.package_name, selectedCustomer.amount)}</p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-muted-foreground">Aylık Ücret</Label>
                                          <p className="font-medium text-emerald-600">₺{Number(selectedCustomer.amount).toLocaleString('tr-TR')}</p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-muted-foreground">Kayıt Tarihi</Label>
                                          <p className="font-medium text-foreground">
                                            {new Date(selectedCustomer.registration_date).toLocaleDateString('tr-TR')}
                                          </p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-muted-foreground">Aylık Ödeme Günü</Label>
                                          <p className="font-medium text-foreground">{selectedCustomer.monthly_payment_day}. gün</p>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Payment Status */}
                                    <div className="bg-muted rounded-lg p-4">
                                      <h3 className="font-semibold text-foreground mb-4">
                                        Ödeme Durumu ({selectedCustomer.paid_months?.length || 0}/{selectedCustomer.total_months} ay)
                                      </h3>
                                      {renderPaymentMonths(selectedCustomer, true)}
                                      <div className="pr-info-grid mt-5"><div><Label>Toplam tutar</Label><strong>₺{(Number(selectedCustomer.amount)*selectedCustomer.total_months).toLocaleString("tr-TR")}</strong></div><div><Label>İşaretlenen ayların toplamı</Label><strong>₺{(Number(selectedCustomer.amount)*(selectedCustomer.paid_months?.length || 0)).toLocaleString("tr-TR")}</strong></div><div><Label>Ödeme yöntemi</Label>{paymentMethodLabel(selectedCustomer.payment_method)}</div></div>
                                    </div>
                                  </div>
                                )}
                              </DialogContent>
                              </Dialog>
                              
                              {!isStaff && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  if (window.confirm(`${customer.customer_name} müşterisini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`)) {
                                    deleteCustomer(customer.id, customer.customer_name);
                                  }
                                }}
                                className="h-8 px-4 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-colors"
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                Sil
                              </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
          <div className="pr-pagination"><span>{filteredCustomers.length ? (currentPage-1)*6+1 : 0}–{Math.min(currentPage*6,filteredCustomers.length)} / {filteredCustomers.length} müşteri</span><div className="flex items-center gap-2"><Button size="icon" variant="outline" title="Önceki sayfa" aria-label="Önceki sayfa" disabled={currentPage===1} onClick={()=>setPage(currentPage-1)}><ChevronLeft size={15}/></Button><span>{currentPage} / {pageCount}</span><Button size="icon" variant="outline" title="Sonraki sayfa" aria-label="Sonraki sayfa" disabled={currentPage===pageCount} onClick={()=>setPage(currentPage+1)}><ChevronRight size={15}/></Button></div></div>
        </Card>

        {/* Specialists Section */}
        <Card className="border-0 shadow-lg overflow-hidden mt-8">
          <CardHeader className="bg-muted border-b border-border">
            <CardTitle className="text-xl text-foreground">Uzman Ödeme Günleri</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table className="pr-table">
                <TableHeader>
                  <TableRow className="bg-muted hover:bg-muted">
                    <TableHead className="font-semibold text-muted-foreground">Uzman Bilgileri</TableHead>
                    <TableHead className="font-semibold text-muted-foreground">Uzmanlık</TableHead>
                    <TableHead className="font-semibold text-muted-foreground">Şehir</TableHead>
                    <TableHead className="font-semibold text-muted-foreground">Ödeme Günü</TableHead>
                    <TableHead className="font-semibold text-muted-foreground">Paket Fiyatı</TableHead>
                    <TableHead className="font-semibold text-muted-foreground">Durum</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {specialistsLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-muted-foreground">Uzmanlar yükleniyor...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : specialists.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12">
                        <div className="text-muted-foreground">
                          <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                          <p className="text-lg font-medium">Uzman bulunamadı</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    specialists.map((specialist) => (
                      <TableRow key={specialist.id} className="hover:bg-muted transition-colors">
                        <TableCell className="py-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <div className="font-semibold text-foreground">{specialist.name}</div>
                              {new Date().getDate() === (specialist.payment_day || 1) && (
                                <div className="relative">
                                  <Clock size={14} className="text-primary"/>
                                </div>
                              )}
                            </div>
                            {specialist.email && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Mail className="w-3 h-3" />
                                {specialist.email}
                              </div>
                            )}
                            {specialist.phone && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Phone className="w-3 h-3" />
                                {specialist.phone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <span className="font-medium text-muted-foreground">{specialist.specialty}</span>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            {specialist.city}
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          {editingPaymentDay === specialist.id ? (
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                value={newPaymentDay}
                                onChange={(e) => setNewPaymentDay(Number(e.target.value))}
                                className="w-20 h-8"
                                min="1"
                                max="31"
                              />
                              <Button
                                size="sm"
                                onClick={() => updateSpecialistPaymentDay(specialist.id, newPaymentDay)}
                                className="h-8 px-3 bg-emerald-600 hover:bg-emerald-700"
                              >
                                <Check className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingPaymentDay(null)}
                                className="h-8 px-3"
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-foreground">
                                Her ayın {specialist.payment_day || 1}'i
                              </span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setEditingPaymentDay(specialist.id);
                                  setNewPaymentDay(specialist.payment_day || 1);
                                }}
                                className="h-6 w-6 p-0 hover:bg-muted"
                              >
                                <Edit className="w-3 h-3" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="py-4">
                          {editingPackagePrice === specialist.id ? (
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                value={newPackagePrice}
                                onChange={(e) => setNewPackagePrice(Number(e.target.value))}
                                className="w-24 h-8"
                                min="0"
                                step="50"
                              />
                              <Button
                                size="sm"
                                onClick={() => updateSpecialistPackagePrice(specialist.id, newPackagePrice)}
                                className="h-8 px-3 bg-emerald-600 hover:bg-emerald-700"
                              >
                                <Check className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingPackagePrice(null)}
                                className="h-8 px-3"
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-emerald-600">
                                {specialist.package_price ? `₺${specialist.package_price.toLocaleString('tr-TR')}` : 'Fiyat girilmemiş'}
                              </span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setEditingPackagePrice(specialist.id);
                                  setNewPackagePrice(specialist.package_price || 2998);
                                }}
                                className="h-6 w-6 p-0 hover:bg-muted"
                              >
                                <Edit className="w-3 h-3" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge variant={specialist.is_active ? "default" : "secondary"}>
                            {specialist.is_active ? "Aktif" : "Pasif"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="calendar">
            {renderCalendarView()}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CustomerManagement;
