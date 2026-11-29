import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet-async";
import { AdminTopBar } from "@/components/AdminTopBar";
import { Link } from "react-router-dom";
import { exportPanelCsv } from "@/lib/panelPresentation";
import { orderPackageDisplayName } from "@/lib/newSaleCatalog";
import { contractStatus, matchesContractDate, matchesContractSearch, matchesContractTab, type ContractDateRange, type ContractTab } from "@/lib/contractListFilters";
import "@/components/home/home.css";
import "../panel-refresh.css";
import "./contract-management.css";
import { useUserRole } from "@/hooks/useUserRole";
import ContractDialog from "@/components/ContractDialog";
import { 
  FileText, 
  Download, 
  Search, 
  Filter,
  Eye,
  Calendar,
  User,
  Package,
  CreditCard,
  Building,
  Loader2,
  RefreshCw,
  Clock as ClockIcon, Trash2, Phone, ChevronLeft, ChevronRight
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { withCommitmentDisclosure } from '@/lib/contractDisclosure';
import { sanitizeRichHtml } from '@/utils/sanitize';

interface ContractOrder {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_tc_no: string;
  customer_address: string;
  customer_city: string;
  package_name: string;
  amount: number;
  payment_method: string;
  customer_type: string;
  status: string;
  created_at: string;
  pre_info_pdf_content: string | null;
  distance_sales_pdf_content: string | null;
  contract_ip_address: string | null;
  package_features?: string[];
}

const ContractManagement = () => {
  const { toast } = useToast();
  const { userProfile, loading: userLoading } = useUserRole();
  const [orders, setOrders] = useState<ContractOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "individual" | "company">("all");
  
  const [statusTab, setStatusTab] = useState<ContractTab>("all");
  const [dateRange, setDateRange] = useState<ContractDateRange>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [emailing, setEmailing] = useState(false);
  const emailLock = useRef(false);
  useEffect(() => setPage(1), [searchTerm, filterType, statusTab, dateRange, dateFrom, dateTo]);
  // Dialog states
  const [contractDialogOpen, setContractDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<ContractOrder | null>(null);
  const [contractType, setContractType] = useState<"preInfo" | "distanceSales">("preInfo");

  const isAdmin = userProfile?.role === 'admin';

  useEffect(() => {
    if (!userLoading && isAdmin) {
      fetchOrders();
    }
  }, [userLoading, isAdmin]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      
      // Önce orders ve packages verilerini al
      const [ordersResponse, packagesResponse] = await Promise.all([
        supabase
          .from('orders')
          .select(`
            id,
            customer_name,
            customer_email,
            customer_phone,
            customer_tc_no,
            customer_address,
            customer_city,
            package_name,
            amount,
            payment_method,
            customer_type,
            status,
            created_at,
            pre_info_pdf_content,
            distance_sales_pdf_content,
            contract_ip_address,
            subscription_month,
            is_first_order
          `)
          .eq('subscription_month', 1)
          .order('created_at', { ascending: false }),
        
        supabase
          .from('packages')
          .select('name, features')
      ]);

      if (ordersResponse.error) {
        throw ordersResponse.error;
      }

      if (packagesResponse.error) {
        console.error('Paket verileri alınırken hata:', packagesResponse.error);
      }

      // Paket özelliklerini orders ile birleştir
      const ordersWithPackageFeatures = (ordersResponse.data || []).map(order => {
        const packageData = (packagesResponse.data || []).find(pkg => pkg.name === order.package_name);
        return {
          ...order,
          package_features: packageData?.features || []
        };
      });

      setOrders(ordersWithPackageFeatures);
    } catch (error) {
      console.error('Sözleşmeler yüklenirken hata:', error);
      toast({
        title: "Hata",
        description: "Sözleşmeler yüklenirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Contract dialog functions
  const openContractDialog = (order: ContractOrder, type: "preInfo" | "distanceSales") => {
    setSelectedOrder(order);
    setContractType(type);
    setContractDialogOpen(true);
  };

  const downloadContractAsPDF = async (order: ContractOrder, type: "preInfo" | "distanceSales") => {
    const savedContent = type === "preInfo" ? order.pre_info_pdf_content : order.distance_sales_pdf_content;
    const htmlContent = type === "preInfo" && savedContent
      ? withCommitmentDisclosure(savedContent, order.amount)
      : savedContent;
    
    if (!htmlContent) {
      toast({
        title: "Hata",
        description: "Bu sipariş için kayıtlı sözleşme içeriği bulunamadı.",
        variant: "destructive",
      });
      return;
    }

    const typeLabel = type === "preInfo" ? "Ön Bilgilendirme Formu" : "Mesafeli Satış Sözleşmesi";
    const filePrefix = type === "preInfo" ? "OnBilgilendirme" : "MesafeliSatis";
    const currentDate = new Date().toLocaleDateString('tr-TR').replace(/\./g, '-');
    const firstName = order.customer_name.split(' ')[0] || 'Müşteri';
    const lastName = order.customer_name.split(' ').slice(1).join(' ') || '';
    const fileName = `${firstName}_${lastName}_${filePrefix}_${currentDate}.pdf`;

    toast({ title: "PDF Hazırlanıyor", description: "Lütfen bekleyin..." });

    try {
      // Create a hidden container for rendering
      const container = document.createElement('div');
      container.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;background:#fff;padding:40px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;font-size:13px;line-height:1.6;color:#1a1a1a;';
      container.innerHTML = `<h1 style="text-align:center;color:#0369a1;font-size:18px;margin-bottom:20px;">${typeLabel}</h1>${sanitizeRichHtml(htmlContent)}`;
      document.body.appendChild(container);

      // Wait for rendering
      await new Promise(resolve => setTimeout(resolve, 500));

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const contentWidth = pdfWidth - margin * 2;
      const contentHeight = pdfHeight - margin * 2;

      const containerWidth = 794;
      const scale = 1.5;
      const pixelsPerMm = (containerWidth * scale) / contentWidth;
      const pageHeightPx = Math.floor(contentHeight * pixelsPerMm);

      // Approximate line height in pixels (at scale 2, 13px font * 1.6 line-height * 2 scale = ~42px)
      const lineHeightPx = Math.round(13 * 1.6 * scale);

      const fullCanvas = await html2canvas(container, {
        scale: scale,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: containerWidth,
        windowWidth: containerWidth,
      });

      document.body.removeChild(container);

      const totalHeight = fullCanvas.height;
      
      // Find safe cut points that don't slice through text lines
      // by scanning for rows of mostly-white pixels near the target cut point
      const findSafeCutPoint = (targetY: number): number => {
        const ctx = fullCanvas.getContext('2d');
        if (!ctx) return targetY;
        
        // Search within ±lineHeightPx*2 range around target
        const searchRange = lineHeightPx * 2;
        const startY = Math.max(0, targetY - searchRange);
        const endY = Math.min(totalHeight - 1, targetY + searchRange);
        
        let bestY = targetY;
        let bestWhiteCount = 0;
        
        for (let y = startY; y <= endY; y++) {
          const rowData = ctx.getImageData(0, y, fullCanvas.width, 1).data;
          let whitePixels = 0;
          for (let x = 0; x < fullCanvas.width * 4; x += 4) {
            // Check if pixel is close to white
            if (rowData[x] > 240 && rowData[x + 1] > 240 && rowData[x + 2] > 240) {
              whitePixels++;
            }
          }
          if (whitePixels > bestWhiteCount) {
            bestWhiteCount = whitePixels;
            bestY = y;
          }
        }
        
        return bestY;
      };

      // Calculate page cut points
      const cutPoints: number[] = [0];
      let currentY = 0;
      while (currentY + pageHeightPx < totalHeight) {
        const targetCut = currentY + pageHeightPx;
        const safeCut = findSafeCutPoint(targetCut);
        cutPoints.push(safeCut);
        currentY = safeCut;
      }
      cutPoints.push(totalHeight);

      for (let i = 0; i < cutPoints.length - 1; i++) {
        if (i > 0) pdf.addPage();

        const startY = cutPoints[i];
        const endY = cutPoints[i + 1];
        const sliceHeight = endY - startY;

        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = fullCanvas.width;
        pageCanvas.height = sliceHeight;
        const ctx = pageCanvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
          ctx.drawImage(
            fullCanvas,
            0, startY,
            fullCanvas.width, sliceHeight,
            0, 0,
            fullCanvas.width, sliceHeight
          );
        }

        const pageImgData = pageCanvas.toDataURL('image/jpeg', 0.75);
        const imgH = (sliceHeight * contentWidth) / fullCanvas.width;
        pdf.addImage(pageImgData, 'JPEG', margin, margin, contentWidth, imgH);
      }

      pdf.save(fileName);
      toast({ title: "Başarılı", description: "PDF başarıyla indirildi." });
    } catch (error) {
      console.error('PDF oluşturma hatası:', error);
      toast({ title: "Hata", description: "PDF oluşturulurken bir hata oluştu.", variant: "destructive" });
    }
  };

  const deleteContract = async (order: ContractOrder) => {
    if (!confirm(`${order.customer_name} müşterisinin sözleşmesini silmek istediğinizden emin misiniz?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', order.id);

      if (error) throw error;

      toast({
        title: "Başarılı",
        description: "Sözleşme başarıyla silindi.",
      });

      // Listeyi yenile
      fetchOrders();
    } catch (error) {
      console.error('Sözleşme silme hatası:', error);
      toast({
        title: "Hata",
        description: "Sözleşme silinirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const baseOrders = orders.filter(order => matchesContractSearch(order, searchTerm) && (filterType === "all" || order.customer_type === filterType) && matchesContractDate(order.created_at, dateRange, dateFrom, dateTo));
  const filteredOrders = baseOrders.filter(order => matchesContractTab(order, statusTab));
  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / 7));
  const currentPage = Math.min(page, pageCount);
  const visibleOrders = filteredOrders.slice((currentPage - 1) * 7, currentPage * 7);
  const counts = { all: baseOrders.length, approved: baseOrders.filter(o => matchesContractTab(o, "approved")).length, pending: baseOrders.filter(o => o.status === "pending").length, company: baseOrders.filter(o => o.customer_type === "company").length };
  const money = (amount: number) => Number(amount).toLocaleString("tr-TR") + " ₺";
  const dateLabel = (value: string) => format(new Date(value), 'd MMM yyyy', { locale: tr });
  const resendDocuments = async () => {
    if (!selectedOrder || emailLock.current) return;
    if (!confirm(`${selectedOrder.customer_name} için kayıtlı belgeler e-posta ile gönderilsin mi?`)) return;
    emailLock.current = true; setEmailing(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-order-documents-email', { body: { orderId: selectedOrder.id, documentsOnly: true, message: 'Siparişinize ilişkin kayıtlı belgeler.' } });
      if (error || data?.error) throw new Error(data?.error || error?.message || 'Gönderim tamamlanamadı');
      toast({ title: 'Belge gönderimi', description: data?.alreadySent ? 'Bu belge nüshası daha önce gönderilmiş.' : 'Belgeler kayıtlı e-posta adresine gönderildi.' });
    } catch { toast({ title: 'Gönderim doğrulanamadı', description: 'Tekrar göndermeden önce e-posta kayıtlarını kontrol edin.', variant: 'destructive' }); }
    finally { emailLock.current = false; setEmailing(false); }
  };
  const exportList = () => exportPanelCsv('sozlesmeler.csv', [['Müşteri', 'E-posta', 'Telefon', 'Paket', 'Tip', 'Tutar', 'Tarih', 'Durum'], ...filteredOrders.map(o => [o.customer_name, o.customer_email, o.customer_phone, orderPackageDisplayName(o.package_name, o.amount), o.customer_type === 'company' ? 'Kurumsal' : 'Bireysel', o.amount, dateLabel(o.created_at), contractStatus(o.status)])]);
  const documentPills = (order: ContractOrder) => <div className="cm-documents">{(["preInfo", "distanceSales"] as const).map(type => <div className={`cm-doc-pill ${contractDialogOpen && selectedOrder?.id === order.id && contractType === type ? 'is-open' : ''}`} key={type}><FileText className="h-3 w-3" /><span>{type === "preInfo" ? "Ön Bilgi" : "Mesafeli Satış"}</span><Button variant="ghost" size="icon" title={`${type === "preInfo" ? "Ön Bilgi" : "Mesafeli Satış"} görüntüle`} aria-label={`${order.customer_name} ${type === "preInfo" ? "Ön Bilgi" : "Mesafeli Satış"} görüntüle`} onClick={e => { e.stopPropagation(); openContractDialog(order, type); }}><Eye className="h-3 w-3" /></Button><Button variant="ghost" size="icon" title="PDF indir" aria-label={`${order.customer_name} ${type === "preInfo" ? "Ön Bilgi" : "Mesafeli Satış"} PDF indir`} onClick={e => { e.stopPropagation(); downloadContractAsPDF(order, type); }}><Download className="h-3 w-3" /></Button></div>)}</div>;

  if (userLoading) return <div className="pr-page"><div className="pr-inner"><div className="h-48 animate-pulse rounded bg-muted" /></div></div>;
  if (!isAdmin) return <div className="pr-page"><div className="pr-empty"><h2>Erişim Reddedildi</h2><p>Bu sayfaya erişim yetkiniz bulunmamaktadır.</p></div></div>;
  return <div className="pr-page cm-page">
    <Helmet><meta name="robots" content="noindex, nofollow" /><title>Sözleşmeler - Divan Paneli</title></Helmet>
    <AdminTopBar userRole={userProfile?.role || 'user'} />
    <div className="pr-inner">
      <div className="pr-crumb"><Link to="/divan_paneli">Hukuk & Sözleşmeler</Link><span>/</span>Sözleşmeler</div>
      <div className="pr-heading"><div><h1>Sözleşmeler</h1><p>Müşteri ön bilgilendirme ve mesafeli satış sözleşmeleri</p></div><Button variant="outline" onClick={exportList} disabled={loading}><Download className="h-4 w-4" />Dışa aktar</Button></div>
      <div className="pr-kpis cm-kpis">{[
        { label: 'Toplam sözleşme', value: orders.length, hint: `Bu ay +${orders.filter(o => matchesContractDate(o.created_at, 'month')).length}`, icon: FileText, cls: 'cm-total' },
        { label: 'Bireysel', value: orders.filter(o => o.customer_type === 'individual').length, hint: orders.length ? '%' + (100 * orders.filter(o => o.customer_type === 'individual').length / orders.length).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) : '%0', icon: User, cls: '' },
        { label: 'Kurumsal', value: orders.filter(o => o.customer_type === 'company').length, hint: orders.length ? '%' + (100 * orders.filter(o => o.customer_type === 'company').length / orders.length).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) : '%0', icon: Building, cls: 'cm-company' },
        { label: 'Onay bekleyen', value: orders.filter(o => o.status === 'pending').length, hint: 'İşlem bekliyor', icon: ClockIcon, cls: 'cm-pending' }
      ].map(({ label, value, hint, icon: Icon, cls }) => <div key={label} className={`cm-kpi ${cls}`}><div className="pr-icon"><Icon className="h-5 w-5" /></div><div><p>{label}</p><strong>{loading ? '—' : value}</strong><small>{hint}</small></div></div>)}</div>
      <div className="pr-toolbar cm-toolbar"><div className="pr-search"><Search /><Input aria-label="Sözleşme ara" placeholder="Müşteri, e-posta, telefon veya paket ara..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div><select aria-label="Müşteri tipi" value={filterType} onChange={e => setFilterType(e.target.value as typeof filterType)}><option value="all">Tüm müşteri tipleri</option><option value="individual">Bireysel</option><option value="company">Kurumsal</option></select><select aria-label="Tarih aralığı" value={dateRange} onChange={e => setDateRange(e.target.value as ContractDateRange)}><option value="all">Tüm tarihler</option><option value="7">Son 7 gün</option><option value="30">Son 30 gün</option><option value="month">Bu ay</option><option value="custom">Özel aralık</option></select><Button variant="outline" size="icon" title="Yenile" aria-label="Yenile" disabled={loading} onClick={fetchOrders}><RefreshCw className={loading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} /></Button>{dateRange === 'custom' && <div className="cm-custom-dates"><label>Başlangıç<Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} /></label><label>Bitiş<Input type="date" value={dateTo} min={dateFrom} onChange={e => setDateTo(e.target.value)} /></label></div>}</div>
      <div className="cm-status-tabs" aria-label="Sözleşme durumu">{([{ key: 'all', label: 'Tümü' }, { key: 'approved', label: 'Onaylandı / Tamamlandı' }, { key: 'pending', label: 'Onay bekliyor' }, { key: 'company', label: 'Kurumsal' }] as const).map(tab => <Button variant="ghost" key={tab.key} aria-pressed={statusTab === tab.key} onClick={() => setStatusTab(tab.key)}>{tab.label}<span>{counts[tab.key]}</span></Button>)}</div>
      <div className="cm-list"><div className="cm-table-head"><span>Müşteri</span><span>Paket</span><span>Tutar • Tarih</span><span>Durum</span><span>Belgeler</span></div>
        {loading ? <div className="pr-empty animate-pulse">Sözleşmeler yükleniyor…</div> : visibleOrders.length === 0 ? <div className="pr-empty"><FileText /><h2>Sözleşme bulunamadı</h2></div> : visibleOrders.map(order => <article key={order.id} className={`cm-row ${selectedOrder?.id === order.id && contractDialogOpen ? 'is-selected' : ''}`}>
          <div className="cm-customer"><div className={`pr-avatar ${order.customer_type === 'company' ? 'pr-lavender' : ''}`}>{order.customer_type === 'company' ? <Building className="h-4 w-4" /> : order.customer_name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0]).join('')}</div><div><Button variant="link" className="cm-name" title={order.customer_name} onClick={() => openContractDialog(order, 'preInfo')}>{order.customer_name}</Button><p title={order.customer_email}>{order.customer_email}</p><small><Phone className="h-3 w-3" />{order.customer_phone}</small></div></div>
          <div className="cm-package"><small className="cm-mobile-label">Paket</small><strong>{orderPackageDisplayName(order.package_name, order.amount)}</strong><span className={`pr-badge ${order.customer_type === 'company' ? 'pr-lavender' : 'pr-soft'}`}>{order.customer_type === 'company' ? 'Kurumsal' : 'Bireysel'}</span></div>
          <div className="cm-amount"><small className="cm-mobile-label">Tutar • Tarih</small><strong>{money(order.amount)}</strong><p>{dateLabel(order.created_at)}</p></div>
          <div className="cm-status"><span className={`pr-badge ${['approved', 'completed'].includes(order.status) ? 'pr-mint' : order.status === 'pending' ? 'pr-peach' : 'pr-soft'}`}>● {contractStatus(order.status)}</span></div>
          {documentPills(order)}
        </article>)}
        <div className="pr-pagination"><span>{filteredOrders.length ? `${(currentPage - 1) * 7 + 1}–${Math.min(currentPage * 7, filteredOrders.length)}` : '0'} / {filteredOrders.length} sözleşme</span><div><Button size="icon" variant="ghost" aria-label="Önceki sayfa" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft className="h-4 w-4" /></Button><span className="cm-current-page">{currentPage}</span><span>/ {pageCount}</span><Button size="icon" variant="ghost" aria-label="Sonraki sayfa" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}><ChevronRight className="h-4 w-4" /></Button></div></div>
      </div>
    </div>
    {selectedOrder && <ContractDialog open={contractDialogOpen} onClose={() => setContractDialogOpen(false)} contractType={contractType} formData={{ name: selectedOrder.customer_name.split(' ')[0] || '', surname: selectedOrder.customer_name.split(' ').slice(1).join(' ') || '', email: selectedOrder.customer_email, phone: selectedOrder.customer_phone, tcNo: selectedOrder.customer_tc_no, address: selectedOrder.customer_address, city: selectedOrder.customer_city }} selectedPackage={{ name: selectedOrder.package_name, price: selectedOrder.amount, features: selectedOrder.package_features || [] }} paymentMethod={selectedOrder.payment_method} customerType={selectedOrder.customer_type} clientIP={selectedOrder.contract_ip_address || ''} orderCreatedAt={selectedOrder.created_at} savedPreInfoHtml={selectedOrder.pre_info_pdf_content || undefined} savedDistanceSalesHtml={selectedOrder.distance_sales_pdf_content || undefined} adminPreview={{ id: selectedOrder.id, onTypeChange: setContractType, onDownload: () => downloadContractAsPDF(selectedOrder, contractType), onEmail: resendDocuments, emailing }} />}
  </div>;
};
export default ContractManagement;
