import "./panel-pages.css";
import "../panel-refresh.css";
import { exportPanelCsv, legalStage } from "@/lib/panelPresentation";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { sendSms } from "@/services/smsService";
import { useUserRole } from "@/hooks/useUserRole";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import AdminBackButton from "@/components/AdminBackButton";
import { Plus, Gavel, Edit, Trash2, Check, FileText, Download, Search, X, TrendingUp, TrendingDown, Scale, CircleDollarSign, ShieldCheck, AlertTriangle, Handshake } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import FileUpload from "@/components/FileUpload";
import { privateFileUrl } from '@/lib/privateStorage';

interface LegalProceeding {
  id: string;
  customer_name: string;
  proceeding_amount: number;
  status: string;
  is_paid: boolean;
  created_at: string;
  notes?: string;
  contract_pdf_url?: string;
  invoice_pdf_url?: string;
}

const LegalProceedings = () => {
  const { userProfile, loading: roleLoading } = useUserRole();
  const { toast } = useToast();
  const [proceedings, setProceedings] = useState<LegalProceeding[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProceeding, setEditingProceeding] = useState<LegalProceeding | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [formData, setFormData] = useState({
    customer_name: "",
    proceeding_amount: "",
    status: "YENİ_İCRA_TALEBİ",
    notes: "",
    contract_pdf_url: "",
    invoice_pdf_url: ""
  });

  const statusOptions = [
    { value: "YENİ_İCRA_TALEBİ", label: "Yeni İcra Talebi", color: "bg-slate-100 text-slate-700 border-slate-200" },
    { value: "İCRA_AÇILDI", label: "İcra Açıldı", color: "bg-red-50 text-red-700 border-red-200" },
    { value: "İTİRAZ_ETTİ", label: "İtiraz Etti", color: "bg-amber-50 text-amber-700 border-amber-200" },
    { value: "İTİRAZ_DAVASI_AÇILDI", label: "İtiraz Davası Açıldı", color: "bg-orange-50 text-orange-700 border-orange-200" },
    { value: "DAVA_AÇILDI", label: "Dava Açıldı", color: "bg-blue-50 text-blue-700 border-blue-200" },
    { value: "ARABULUCULUK_SÜRECİNDE", label: "Arabuluculuk Sürecinde", color: "bg-yellow-50 text-yellow-700 border-yellow-200" },
    { value: "HACİZ_YAPILDI", label: "Haciz Yapıldı", color: "bg-purple-50 text-purple-700 border-purple-200" },
    { value: "ÖDEME_BEKLENİYOR", label: "Ödeme Bekleniyor", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
    { value: "TAHSİLAT", label: "Tahsilat", color: "bg-cyan-50 text-cyan-700 border-cyan-200" },
    { value: "KESİNLEŞTİ", label: "Kesinleşti", color: "bg-teal-50 text-teal-700 border-teal-200" },
    { value: "İCRA_TAMAMLANDI", label: "İcra Tamamlandı", color: "bg-emerald-50 text-emerald-700 border-emerald-200" }
  ];

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const parseCurrency = (value: string) => {
    if (!value) return 0;
    const cleaned = value.replace(/\./g, '').replace(',', '.');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  };

  const handleAmountChange = (value: string) => {
    const filtered = value.replace(/[^\d.,]/g, '');
    setFormData({ ...formData, proceeding_amount: filtered });
  };

  useEffect(() => { fetchProceedings(); }, []);

  const fetchProceedings = async () => {
    try {
      const { data, error } = await supabase
        .from("legal_proceedings")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setProceedings(data || []);
    } catch (error) {
      console.error("İcralıklar yüklenirken hata:", error);
      toast({ title: "Hata", description: "İcralıklar yüklenirken bir hata oluştu.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const proceedingAmount = parseCurrency(formData.proceeding_amount);
      if (proceedingAmount <= 0) {
        toast({ title: "Hata", description: "Geçerli bir tutar giriniz.", variant: "destructive" });
        return;
      }
      const commonData = {
        customer_name: formData.customer_name.trim(),
        proceeding_amount: proceedingAmount,
        status: formData.status,
        notes: formData.notes.trim() || null,
        contract_pdf_url: formData.contract_pdf_url || null,
        invoice_pdf_url: formData.invoice_pdf_url || null,
      } as const;

      if (editingProceeding) {
        const oldStatus = editingProceeding.status;
        const { error } = await supabase.from("legal_proceedings").update(commonData).eq("id", editingProceeding.id);
        if (error) throw error;
        if (oldStatus !== formData.status) {
          const newLabel = statusOptions.find(opt => opt.value === formData.status)?.label || formData.status;
          const oldLabel = statusOptions.find(opt => opt.value === oldStatus)?.label || oldStatus;
          const smsMsg = `ICRA DURUM DEGISIKLIGI: ${formData.customer_name.trim()} - ${oldLabel} > ${newLabel} - Tutar: ${formatCurrency(proceedingAmount)} TL`;
          try { await sendSms("905316852275", smsMsg); } catch (e) { console.error("SMS hatası:", e); }
        }
        toast({ title: "Başarılı", description: "İcralık güncellendi." });
      } else {
        const { error } = await supabase.from("legal_proceedings").insert([{ ...commonData, unpaid_months: 1, total_months: 1 }]).select().maybeSingle();
        if (error) throw error;
        toast({ title: "Başarılı", description: "İcralık başarıyla eklendi." });
      }
      setDialogOpen(false);
      setEditingProceeding(null);
      setFormData({ customer_name: "", proceeding_amount: "", status: "YENİ_İCRA_TALEBİ", notes: "", contract_pdf_url: "", invoice_pdf_url: "" });
      fetchProceedings();
    } catch (error) {
      console.error("İcralık kaydedilirken hata:", error);
      toast({ title: "Hata", description: (error as any)?.message || "İcralık kaydedilirken bir hata oluştu.", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu icralığı silmek istediğinizden emin misiniz?")) return;
    try {
      const { error } = await supabase.from("legal_proceedings").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "Başarılı", description: "İcralık silindi." });
      fetchProceedings();
    } catch (error) {
      toast({ title: "Hata", description: "İcralık silinirken bir hata oluştu.", variant: "destructive" });
    }
  };

  const openEditDialog = (proceeding: LegalProceeding) => {
    setEditingProceeding(proceeding);
    setFormData({
      customer_name: proceeding.customer_name,
      proceeding_amount: formatCurrency(proceeding.proceeding_amount),
      status: proceeding.status,
      notes: proceeding.notes || "",
      contract_pdf_url: proceeding.contract_pdf_url || "",
      invoice_pdf_url: proceeding.invoice_pdf_url || ""
    });
    setDialogOpen(true);
  };

  const downloadPDF = async (url: string, filename: string) => {
    try {
      const signedUrl = await privateFileUrl(url, 'legal-documents');
      const response = await fetch(signedUrl);
      if (!response.ok) throw new Error('Belge indirilemedi.');
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      toast({ title: "Hata", description: "PDF indirilemedi.", variant: "destructive" });
    }
  };

  const getTotalAmount = () => proceedings.reduce((sum, p) => sum + p.proceeding_amount, 0);
  const getPaidAmount = () => proceedings.filter(p => p.status === "İCRA_TAMAMLANDI").reduce((sum, p) => sum + p.proceeding_amount, 0);
  const getUnpaidAmount = () => proceedings.filter(p => p.status !== "İCRA_TAMAMLANDI").reduce((sum, p) => sum + p.proceeding_amount, 0);
  const getActiveCount = () => proceedings.filter(p => p.status !== "İCRA_TAMAMLANDI").length;
  const FINALIZED_STATUSES = ["KESİNLEŞTİ", "ÖDEME_BEKLENİYOR", "HACİZ_YAPILDI"];
  const OBJECTION_STATUSES = ["İTİRAZ_ETTİ", "İTİRAZ_DAVASI_AÇILDI"];
  const getFinalizedAmount = () => proceedings.filter(p => FINALIZED_STATUSES.includes(p.status)).reduce((sum, p) => sum + p.proceeding_amount, 0);
  const getFinalizedCount = () => proceedings.filter(p => FINALIZED_STATUSES.includes(p.status)).length;
  const getObjectionAmount = () => proceedings.filter(p => OBJECTION_STATUSES.includes(p.status)).reduce((sum, p) => sum + p.proceeding_amount, 0);
  const getObjectionCount = () => proceedings.filter(p => OBJECTION_STATUSES.includes(p.status)).length;
  const getMediationAmount = () => proceedings.filter(p => p.status === "ARABULUCULUK_SÜRECİNDE").reduce((sum, p) => sum + p.proceeding_amount, 0);
  const getMediationCount = () => proceedings.filter(p => p.status === "ARABULUCULUK_SÜRECİNDE").length;

  const getStatusBadgeColor = (status: string) => {
    return statusOptions.find(opt => opt.value === status)?.color || "bg-gray-100 text-gray-800";
  };

  const filteredProceedings = useMemo(() => {
    let result = proceedings;
    if (statusFilter !== "all") result = result.filter(p => p.status === statusFilter);
    if (paymentFilter === "paid") result = result.filter(p => p.status === "İCRA_TAMAMLANDI");
    if (paymentFilter === "unpaid") result = result.filter(p => p.status !== "İCRA_TAMAMLANDI");
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      result = result.filter(p =>
        p.customer_name.toLowerCase().includes(term) ||
        (p.notes && p.notes.toLowerCase().includes(term))
      );
    }
    return result;
  }, [proceedings, statusFilter, searchTerm, paymentFilter]);

  if (loading || roleLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (userProfile?.role !== "admin" && userProfile?.role !== "legal") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Yetkisiz Erişim</h2>
          <p className="text-gray-600">Bu sayfaya erişim yetkiniz bulunmamaktadır.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pr-page">
      <HorizontalNavigation />
      <div className="pr-inner">
        <div className="pr-crumb"><AdminBackButton/>Hukuk & Sözleşmeler / Hukuki İşlemler</div>
        <header className="pr-heading"><div><h1>İcralıklar</h1><p>Hukuki süreçleri ve tahsilat durumunu yönetin</p></div><div className="pr-actions">
          <Button variant="outline" onClick={()=>exportPanelCsv("icraliklar.csv", [["Müşteri","Tutar","Durum","Ödeme durumu","Tarih","Not"],...filteredProceedings.map(p=>[p.customer_name,p.proceeding_amount,statusOptions.find(o=>o.value===p.status)?.label || p.status,p.status === "İCRA_TAMAMLANDI" ? "Ödendi" : "Ödenmemiş",p.created_at,p.notes])])}><Download size={16}/>Dışa aktar</Button>
            <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) setEditingProceeding(null); }}>
              <DialogTrigger asChild>
                <Button className="pr-primary">
                  <Plus className="w-4 h-4 mr-2" />
                  Yeni İcralık
                </Button>
              </DialogTrigger>
              <DialogContent className="pr-modal max-w-[640px]">
                <DialogHeader>
                  <DialogTitle>{editingProceeding ? "İcralık Düzenle" : "Yeni icralık"}</DialogTitle>
                  <DialogDescription>Hukuki süreç kaydı oluşturun</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="pr-form-grid">
                  <div className="pr-full">
                    <Label htmlFor="customer_name">Müşteri Adı</Label>
                    <Input id="customer_name" value={formData.customer_name} onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="proceeding_amount">İcra Tutarı (₺)</Label>
                    <Input id="proceeding_amount" type="text" value={formData.proceeding_amount} onChange={(e) => handleAmountChange(e.target.value)} placeholder="22.491,00" required />
                    <p className="text-xs text-gray-500 mt-1">Örnek: 22.491,00</p>
                  </div>
                  <div>
                    <Label htmlFor="status">Durum</Label>
                    <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="pr-full">
                    <Label htmlFor="notes">Açıklama</Label>
                    <Textarea id="notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="İcralık hakkında notlar..." rows={3} />
                  </div>
                  <div>
                    <Label>Sözleşme PDF</Label>
                    <FileUpload onUpload={(url) => setFormData({ ...formData, contract_pdf_url: url })} currentImage={formData.contract_pdf_url} accept=".pdf" maxSize={10 * 1024 * 1024} />
                  </div>
                  <div>
                    <Label>Fatura PDF</Label>
                    <FileUpload onUpload={(url) => setFormData({ ...formData, invoice_pdf_url: url })} currentImage={formData.invoice_pdf_url} accept=".pdf" maxSize={10 * 1024 * 1024} />
                  </div>
                  <div className="pr-full flex justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Vazgeç</Button>
                    <Button type="submit" className="pr-primary">{editingProceeding ? "Güncelle" : "Kaydet"}</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </header>
        <div className="pr-legal-summary">
          <div className="pr-legal-total"><div className="flex items-center justify-between"><Scale size={24}/><span className="pr-badge">{getActiveCount()} aktif dosya</span></div><div><p>Toplam icra</p><strong>{proceedings.length.toLocaleString('tr-TR')}</strong></div><div className="pr-total-amount"><p>Toplam tutar</p><strong>₺{formatCurrency(getTotalAmount())}</strong></div><progress className="pr-payment-progress" value={getPaidAmount()} max={getTotalAmount() || 1}/><div className="flex justify-between text-xs"><span>Ödenen %{(getTotalAmount() ? getPaidAmount()/getTotalAmount()*100 : 0).toLocaleString('tr-TR',{maximumFractionDigits:1})}</span><span>Ödenmemiş %{(getTotalAmount() ? getUnpaidAmount()/getTotalAmount()*100 : 0).toLocaleString('tr-TR',{maximumFractionDigits:1})}</span></div></div>
          <div className="pr-legal-minis">{[
            {label:'Kesinleşen tutar', amount:getFinalizedAmount(), detail:`${getFinalizedCount()} adet`, icon:ShieldCheck,tone:'mint'},
            {label:'İtiraz tutarı',amount:getObjectionAmount(),detail:`${getObjectionCount()} adet`,icon:AlertTriangle,tone:'peach'},
            {label:'Arabuluculuk tutarı',amount:getMediationAmount(),detail:`${getMediationCount()} adet`,icon:Handshake,tone:'lavender'},
            {label:'Ödenen tutar',amount:getPaidAmount(),detail:`%${(getTotalAmount() ? getPaidAmount()/getTotalAmount()*100 : 0).toLocaleString('tr-TR',{maximumFractionDigits:1})} tahsilat`,icon:TrendingUp,tone:'mint'},
            {label:'Ödenmemiş tutar',amount:getUnpaidAmount(),detail:`%${(getTotalAmount() ? getUnpaidAmount()/getTotalAmount()*100 : 0).toLocaleString('tr-TR',{maximumFractionDigits:1})} bekliyor`,icon:TrendingDown,tone:'rose'},
          ].map(item=><div key={item.label} className="pr-legal-mini"><div className="flex justify-between items-start"><span className={`pr-icon pr-${item.tone}`}><item.icon size={18}/></span><span className={`pr-badge pr-${item.tone}`}>{item.detail}</span></div><strong className={`pr-value-${item.tone}`}>₺{formatCurrency(item.amount)}</strong><p>{item.label}</p></div>)}</div>
        </div>

        <div className="pr-toolbar"><div className="pr-search"><Search/><Input placeholder="Müşteri adı veya not ara..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}/></div><Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger className="w-52"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">Tüm durumlar</SelectItem>{statusOptions.map(o=><SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select><Select value={paymentFilter} onValueChange={setPaymentFilter}><SelectTrigger className="w-44"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">Ödeme durumu</SelectItem><SelectItem value="paid">Ödendi</SelectItem><SelectItem value="unpaid">Ödenmemiş</SelectItem></SelectContent></Select></div>
        <div className="pr-filters"><Button variant="outline" aria-pressed={statusFilter==='all'} onClick={()=>setStatusFilter('all')}>Tümü <span className="pr-badge pr-soft">{proceedings.length}</span></Button>{['YENİ_İCRA_TALEBİ','İTİRAZ_ETTİ','ARABULUCULUK_SÜRECİNDE','KESİNLEŞTİ','İCRA_TAMAMLANDI'].map(status=><Button key={status} variant="outline" aria-pressed={statusFilter===status} onClick={()=>setStatusFilter(status)}>{statusOptions.find(o=>o.value===status)?.label}<span className="pr-badge pr-soft">{proceedings.filter(p=>p.status===status).length}</span></Button>)}<small>{filteredProceedings.length} / {proceedings.length} kayıt gösteriliyor</small></div>

        {/* Proceedings List - Card-based for mobile */}
        <div className="space-y-3">
          {filteredProceedings.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="p-8 text-center">
                <Gavel className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">
                  {searchTerm ? `"${searchTerm}" için sonuç bulunamadı` : "Henüz icralık kaydı yok"}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredProceedings.map((proceeding) => {
              const stage=legalStage(proceeding.status);
              const statusLabel=statusOptions.find(o=>o.value===proceeding.status)?.label || proceeding.status;
              const contract=proceeding.contract_pdf_url, invoice=proceeding.invoice_pdf_url;
              return <article key={proceeding.id} className="pr-legal-row">
                <span className="pr-avatar">{proceeding.customer_name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toLocaleUpperCase('tr-TR')}</span>
                <div><div className="flex items-center gap-2 flex-wrap"><h3>{proceeding.customer_name}</h3><span className={`pr-badge ${stage===4 ? 'pr-mint' : stage===2 ? 'pr-peach' : 'pr-soft'}`}>{statusLabel}</span></div>{proceeding.notes && <p className="text-xs text-muted-foreground line-clamp-2 mt-2">{proceeding.notes}</p>}<div className="pr-legal-meta"><span>{new Date(proceeding.created_at).toLocaleDateString('tr-TR')}</span>{contract && <Button variant="link" onClick={()=>downloadPDF(contract,`${proceeding.customer_name}_sozlesme.pdf`)}><FileText size={12}/>Sözleşme</Button>}{invoice && <Button variant="link" onClick={()=>downloadPDF(invoice,`${proceeding.customer_name}_fatura.pdf`)}><Download size={12}/>Fatura</Button>}</div></div>
                <div className="pr-stage" aria-label={`Süreç: ${statusLabel}`}><div>{[0,1,2,3,4].map(i=><i key={i} className={i<stage ? 'is-done' : i===stage ? 'is-current' : ''}/>)}</div><p>{['Talep','Takip','İtiraz / Arabuluculuk','Kesinleşti','Tahsil'][stage]}</p></div>
                <div className="pr-legal-money"><strong>₺{formatCurrency(proceeding.proceeding_amount)}</strong><span className={`pr-badge ${stage===4 ? 'pr-mint' : 'pr-rose'}`}>{stage===4 ? 'Ödendi' : 'Ödenmemiş'}</span></div>
                <div className="pr-actions"><Button variant="ghost" size="icon" className="pr-soft h-9 w-9" title="Düzenle" aria-label="Düzenle" onClick={()=>openEditDialog(proceeding)}><Edit size={15}/></Button>{userProfile?.role === 'admin' && <Button variant="ghost" size="icon" className="pr-rose h-9 w-9" title="Sil" aria-label="Sil" onClick={()=>handleDelete(proceeding.id)}><Trash2 size={15}/></Button>}</div>
              </article>;
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default LegalProceedings;
