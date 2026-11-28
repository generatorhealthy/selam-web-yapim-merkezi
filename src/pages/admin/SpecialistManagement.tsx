import { safeCsv } from "@/lib/safeCsv";
import { hasSpecialistNotes } from "@/lib/panelListFilters";
import PanelKpi from "@/components/admin/PanelKpi";
import "./panel-pages.css";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Download, Plus, LayoutGrid, List } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  ArrowLeft,
  Users,
  MapPin,
  Star,
  Phone,
  Mail,
  Calendar,
  Building2,
  GraduationCap,
  Stethoscope,
  Filter,
  SortAsc,
  MoreVertical,
  UserCheck,
  MessageCircle,
  StickyNote,
  Handshake

} from "lucide-react";
import { SpecialistNotesDialog } from "@/components/admin/SpecialistNotesDialog";
import ProfileVideoReview from '@/components/admin/ProfileVideoReview';
import { Link } from "react-router-dom";
import { useUserRole } from "@/hooks/useUserRole";
import { setSpecialistPublication } from '@/lib/specialistPublication';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Specialist {
  id: string;
  name: string;
  specialty: string;
  city: string;
  phone?: string;
  email?: string;
  bio?: string;
  experience?: number;
  rating?: number;
  reviews_count?: number;
  is_active: boolean;
  profile_picture?: string;
  created_at: string;
  hospital?: string;
  university?: string;
  consultation_fee?: number;
  registration_source?: string;
}

const SpecialistManagement = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { userProfile, loading: roleLoading } = useUserRole();
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [filteredSpecialists, setFilteredSpecialists] = useState<Specialist[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSpecialty, setFilterSpecialty] = useState<string>("all");
  const [notesOnly, setNotesOnly] = useState(false);
  const [listView, setListView] = useState(false);
  const [sortBy, setSortBy] = useState<string>("newest");
  const [isLoading, setIsLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(30);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const currentUser = userProfile;
  const [notesDialog, setNotesDialog] = useState<{ id: string; name: string } | null>(null);
  const [notesCounts, setNotesCounts] = useState<Record<string, number>>({});
  const [latestNotes, setLatestNotes] = useState<Record<string, { note: string; created_by_name: string | null; created_at: string }>>({});

  // Tüm uzmanların not sayılarını + son notlarını yükle
  const loadNotesData = async () => {
    if (specialists.length === 0) return;
    const ids = specialists.map((s) => s.id);
    const { data, error } = await supabase
      .from("specialist_admin_notes")
      .select("specialist_id, note, created_by_name, created_at")
      .in("specialist_id", ids)
      .order("created_at", { ascending: false });
    if (!error && data) {
      const counts: Record<string, number> = {};
      const latest: Record<string, { note: string; created_by_name: string | null; created_at: string }> = {};
      data.forEach((row: any) => {
        counts[row.specialist_id] = (counts[row.specialist_id] || 0) + 1;
        if (!latest[row.specialist_id]) {
          latest[row.specialist_id] = {
            note: row.note,
            created_by_name: row.created_by_name,
            created_at: row.created_at,
          };
        }
      });
      setNotesCounts(counts);
      setLatestNotes(latest);
    }
  };

  const [partnerRefs, setPartnerRefs] = useState<Record<string, { partner: string; verified: boolean; detail: string }>>({});

  // Partner referansıyla kayıt olan uzmanları tespit et
  const loadPartnerReferrals = async () => {
    if (specialists.length === 0) return;
    const { data } = await supabase
      .from("partner_referrals")
      .select("specialist_user_id, specialist_email, specialist_phone, source, ref_code_used, landing_url, partners(name)");
    if (!data) return;

    const digits = (v?: string | null) => (v || "").replace(/\D/g, "").slice(-10);
    const map: Record<string, { partner: string; verified: boolean; detail: string }> = {};

    specialists.forEach((s: any) => {
      const match = data.find((r: any) => {
        if (r.specialist_user_id && s.user_id && r.specialist_user_id === s.user_id) return true;
        if (r.specialist_email && s.email && r.specialist_email.toLowerCase() === String(s.email).toLowerCase()) return true;
        const rp = digits(r.specialist_phone);
        return !!rp && rp === digits(s.phone);
      }) as any;
      if (match) {
        const verified = match.source === "link" && !!match.ref_code_used;
        map[s.id] = {
          partner: match.partners?.name || "Partner",
          verified,
          detail: verified
            ? `Partner: ${match.partners?.name || "Partner"}\nDoğrulandı: referans linkiyle kayıt (${match.ref_code_used})`
            : `Partner: ${match.partners?.name || "Partner"}\nDoğrulanmadı: kayıt zamanı eşleşmesiyle elle eklendi`,
        };
      }
    });

    setPartnerRefs(map);
  };


  useEffect(() => {
    void loadNotesData();
    void loadPartnerReferrals();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specialists]);


  // Uzmanları yükle
  useEffect(() => {
    const fetchSpecialists = async () => {
      if (!currentUser) return;

      try {
        setIsLoading(true);
        console.log('Uzmanları yüklemeye başlıyoruz...');

        const { data, error } = await supabase
          .from('specialists')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Uzmanlar yüklenirken hata:', error);
          toast({
            title: "Hata",
            description: "Uzmanlar yüklenirken bir hata oluştu: " + error.message,
            variant: "destructive"
          });
          return;
        }

        console.log('Bulunan uzman sayısı:', data?.length || 0);
        setSpecialists(data || []);
        setFilteredSpecialists(data || []);

      } catch (error) {
        console.error('Beklenmeyen hata:', error);
        toast({
          title: "Hata",
          description: "Beklenmeyen bir hata oluştu.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSpecialists();
  }, [currentUser, toast]);

  // Filtering and sorting logic
  useEffect(() => {
    let filtered = specialists.filter(specialist => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        (specialist.name ?? "").toLowerCase().includes(term) ||
        (specialist.specialty ?? "").toLowerCase().includes(term) ||
        (specialist.city ?? "").toLowerCase().includes(term);

      const matchesStatus = filterStatus === "all" ||
                          (filterStatus === "active" && specialist.is_active) ||
                          (filterStatus === "inactive" && !specialist.is_active && (specialist as any).registration_source !== 'self_registration') ||
                          (filterStatus === "pending" && !specialist.is_active && (specialist as any).registration_source === 'self_registration');

      const matchesSpecialty = filterSpecialty === "all" ||
                             specialist.specialty === filterSpecialty;

      return matchesSearch && matchesStatus && matchesSpecialty && (!notesOnly || hasSpecialistNotes(notesCounts[specialist.id]));
    });

    // Sorting
    filtered = filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'name':
          return a.name.localeCompare(b.name);
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'experience':
          return (b.experience || 0) - (a.experience || 0);
        default:
          return 0;
      }
    });

    setFilteredSpecialists(filtered);
    setVisibleCount(30);
  }, [searchTerm, specialists, filterStatus, filterSpecialty, sortBy, notesOnly, notesCounts]);

  // Sonsuz kaydırma: listenin sonu görününce 30'ar 30'ar daha fazla uzman göster
  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        setVisibleCount((prev) => prev + 30);
      }
    }, { rootMargin: "300px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [filteredSpecialists.length]);

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    // Sadece admin'ler durumu değiştirebilir
    if (currentUser?.role !== 'admin') {
      toast({
        title: "Yetki Hatası",
        description: "Bu işlem için admin yetkisi gerekiyor.",
        variant: "destructive"
      });
      return;
    }

    try {
      await setSpecialistPublication(id, !currentStatus);

      // Local state'i güncelle
      setSpecialists(prev =>
        prev.map(specialist =>
          specialist.id === id
            ? { ...specialist, is_active: !currentStatus }
            : specialist
        )
      );

      toast({
        title: "Başarılı",
        description: `Uzman ${!currentStatus ? 'aktif' : 'pasif'} edildi.`,
      });

      // Aktif edildiyse blogu yoksa otomatik AI blog üret (arka planda)
      if (!currentStatus) {
        supabase.functions.invoke('generate-specialist-blog', {
          body: { specialistId: id, background: true }
        }).then(({ data, error: fnErr }) => {
          if (fnErr) { console.warn('specialist-blog auto error:', fnErr); return; }
          if ((data as any)?.accepted) {
            toast({ title: "AI Blog Üretiliyor", description: "Uzman için otomatik blog arka planda hazırlanıyor." });
          }
        }).catch((e) => console.warn('specialist-blog auto exception:', e));
      }

      // Aktif edildiyse (profil yayınlanınca) FreePBX'te otomatik dahili numara oluştur
      // ve uzmanın internal_number alanına yaz. Böylece Danışan Yönlendirme sayfasında da görünür.
      if (!currentStatus) {
        const spec = specialists.find(s => s.id === id);
        if (spec && !(spec as any).internal_number) {
          supabase.functions.invoke('freepbx-create-extension', {
            body: {
              action: 'create',
              specialist_id: id,
              name: spec.name,
              phone: (spec as any).phone || '',
              email: (spec as any).email || '',
            }
          }).then(({ data, error: fnErr }) => {
            if (fnErr) { console.warn('freepbx-create-extension error:', fnErr); return; }
            const ext = (data as any)?.extension;
            if (ext) {
              setSpecialists(prev => prev.map(s => s.id === id ? { ...s, internal_number: ext } as any : s));
              toast({ title: "Dahili Numara Atandı", description: `${spec.name} için FreePBX dahili numarası: ${ext}` });
            }
          }).catch((e) => console.warn('freepbx-create-extension exception:', e));
        }
      }


    } catch (error) {
      console.error('Beklenmeyen hata:', error);
      toast({
        title: "Hata",
        description: error instanceof Error ? error.message : "Üyelik durumu doğrulanamadı.",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (id: string) => {
    // Sadece admin'ler silebilir
    if (currentUser?.role !== 'admin') {
      toast({
        title: "Yetki Hatası",
        description: "Bu işlem için admin yetkisi gerekiyor.",
        variant: "destructive"
      });
      return;
    }

    if (!confirm('Bu uzmanı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
      return;
    }

    try {
      // FreePBX'te bu uzmanın dahili numarası varsa önce orada sil
      const specToDelete = specialists.find(s => s.id === id) as any;
      const internalNumber = specToDelete?.internal_number;
      if (internalNumber) {
        try {
          await supabase.functions.invoke('freepbx-create-extension', {
            body: { action: 'delete', specialist_id: id, extension: internalNumber },
          });
        } catch (fnErr) {
          console.warn('FreePBX dahili silme hatası:', fnErr);
        }
      }

      const { error } = await supabase
        .from('specialists')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Uzman silinirken hata:', error);
        toast({
          title: "Hata",
          description: "Uzman silinirken bir hata oluştu: " + error.message,
          variant: "destructive"
        });
        return;
      }

      // Local state'i güncelle
      setSpecialists(prev => prev.filter(specialist => specialist.id !== id));

      toast({
        title: "Başarılı",
        description: "Uzman başarıyla silindi.",
      });

    } catch (error) {
      console.error('Beklenmeyen hata:', error);
      toast({
        title: "Hata",
        description: "Beklenmeyen bir hata oluştu.",
        variant: "destructive"
      });
    }
  };

  // Get unique specialties for filter - filter out empty strings
  const uniqueSpecialties = Array.from(new Set(specialists.map(s => s.specialty))).filter(s => s && s.trim() !== '');

  // Kullanıcı kontrolü henüz tamamlanmadıysa loading göster
  if (roleLoading || !currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Yetki kontrol ediliyor...</p>
        </div>
      </div>
    );
  }

  if (!currentUser.is_approved || !['admin', 'staff'].includes(currentUser.role)) {
    return <Navigate to="/divan_paneli/dashboard" replace />;
  }

  return (
    <div className="ap-page">
      <div className="ap-inner">
        <div className="ap-heading">
          <div><div className="ap-crumb">Uzmanlar / Uzman Yönetimi</div><h1>Uzman yönetimi</h1><p>Uzmanları görüntüle, düzenle ve takip et</p></div>
          <div className="ap-actions">
            <Button variant="outline" className="ap-outline" onClick={() => {
              const rows = [['Ad Soyad','Uzmanlık','Şehir','Telefon','E-posta'], ...filteredSpecialists.map(s => [s.name,s.specialty,s.city,s.phone || '',s.email || ''])];
              const csv = safeCsv(rows, ';');
              const url = URL.createObjectURL(new Blob(['\ufeff' + csv], {type:'text/csv;charset=utf-8'}));
              const a = document.createElement('a'); a.href=url; a.download='uzmanlar.csv'; a.click(); URL.revokeObjectURL(url);
            }}><Download size={16}/>Dışa aktar</Button>
            <Button className="ap-primary" asChild><Link to="/divan_paneli/specialists/add"><Plus size={16}/>Uzman Ekle</Link></Button>
            <Button variant="outline" className="ap-outline" asChild><Link to="/divan_paneli/dashboard"><ArrowLeft size={16}/>Geri</Link></Button>
          </div>
        </div>
        {currentUser.role === 'admin' && <ProfileVideoReview />}
        <div className="ap-kpis ap-kpis-five">
          <PanelKpi label="Toplam uzman" value={specialists.length} detail="Tümü" icon={Users}/>
          <PanelKpi label="Aktif uzman" value={specialists.filter(s=>s.is_active).length} detail={`%${specialists.length ? Math.round(specialists.filter(s=>s.is_active).length/specialists.length*100) : 0}`} icon={Eye} tone="mint"/>
          <PanelKpi label="Pasif uzman" value={specialists.filter(s=>!s.is_active && s.registration_source !== 'self_registration').length} detail="Pasif" icon={EyeOff} tone="neutral"/>
          <PanelKpi label="Yeni kayıt" value={specialists.filter(s=>!s.is_active && s.registration_source === 'self_registration').length} detail="Takip bekliyor" icon={Users} tone="peach"/>
          <PanelKpi label="Uzmanlık alanı" value={uniqueSpecialties.length} detail="Branş" icon={Stethoscope} tone="lavender"/>
        </div>

        {/* Filters and Search */}
        <Card className="ap-toolbar">
          <CardContent className="p-0 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="lg:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Uzman adı, uzmanlık veya şehir ile ara..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-gray-200 focus:border-blue-500"
                  />
                </div>
              </div>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="border-gray-200">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Durum" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Durumlar</SelectItem>
                  <SelectItem value="active">Aktif</SelectItem>
                  <SelectItem value="inactive">Pasif</SelectItem>
                  <SelectItem value="pending">Yeni Kayıt</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
                <SelectTrigger className="border-gray-200">
                  <Stethoscope className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Uzmanlık" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Uzmanlıklar</SelectItem>
                  {uniqueSpecialties.map(specialty => (
                    <SelectItem key={specialty} value={specialty}>{specialty}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="border-gray-200">
                  <SortAsc className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Sırala" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">En Yeni</SelectItem>
                  <SelectItem value="oldest">En Eski</SelectItem>
                  <SelectItem value="name">İsme Göre</SelectItem>
                  <SelectItem value="rating">Puana Göre</SelectItem>
                  <SelectItem value="experience">Deneyime Göre</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="ap-chips">
          {([['all','Tümü',specialists.length],['active','Aktif',specialists.filter(s=>s.is_active).length],['pending','Yeni Kayıt',specialists.filter(s=>!s.is_active && s.registration_source==='self_registration').length],['inactive','Pasif',specialists.filter(s=>!s.is_active && s.registration_source!=='self_registration').length]] as const).map(([key,label,count])=><Button key={key} variant="outline" className="ap-chip" aria-pressed={!notesOnly && filterStatus===key} onClick={()=>{setNotesOnly(false);setFilterStatus(key);}}>{label} <small>{count}</small></Button>)}
          <Button variant="outline" className="ap-chip" aria-pressed={notesOnly} onClick={()=>{setNotesOnly(v=>!v);setFilterStatus('all');}}>Notu olanlar <small>{specialists.filter(s=>hasSpecialistNotes(notesCounts[s.id])).length}</small></Button>
          <div className="ml-auto flex gap-1"><Button variant="outline" size="icon" className="ap-outline" title="Izgara görünümü" aria-label="Izgara görünümü" aria-pressed={!listView} onClick={()=>setListView(false)}><LayoutGrid size={16}/></Button><Button variant="outline" size="icon" className="ap-outline" title="Liste görünümü" aria-label="Liste görünümü" aria-pressed={listView} onClick={()=>setListView(true)}><List size={16}/></Button></div>
        </div>
        <Card className="ap-results">
          <CardContent>
            {isLoading ? (
              <div className="text-center py-16">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600 text-lg">Uzmanlar yükleniyor...</p>
              </div>
            ) : filteredSpecialists.length === 0 ? (
              <div className="text-center py-16">
                <div className="p-4 bg-gray-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                  <Users className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Uzman Bulunamadı</h3>
                <p className="text-gray-600">
                  {searchTerm ? 'Arama kriterlerinize uygun uzman bulunamadı.' : 'Henüz uzman eklenmemiş.'}
                </p>
              </div>
            ) : (
              <div className={`ap-grid ${listView ? "is-list" : ""}`}>
                {filteredSpecialists.slice(0, visibleCount).map((specialist) => (
                  <Card key={specialist.id} className="ap-specialist-card">
                    <CardContent className="p-6">
                      {/* Header */}
                      <div className="ap-specialist-head">
                        <div className="flex items-center gap-3">
                          <div className="relative shrink-0"><Avatar className="ap-avatar">
                            <AvatarImage src={specialist.profile_picture} alt={specialist.name}/>
                            <AvatarFallback className="bg-transparent rounded-[inherit]">{specialist.name.split(/\s+/).filter(Boolean).slice(0,2).map(n=>n[0]).join('').toLocaleUpperCase('tr-TR')}</AvatarFallback>
                          </Avatar><span className={`ap-status-point ap-status-point-${specialist.is_active ? 'active' : specialist.registration_source==='self_registration' ? 'pending' : 'inactive'}`} /></div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg leading-tight">{specialist.name}</h3>
                            <p className="text-blue-600 font-medium text-sm">{specialist.specialty}</p>
                          </div>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Uzman işlemleri" aria-label="Uzman işlemleri">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={() => navigate(`/divan_paneli/specialists/edit/${specialist.id}`)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Düzenle
                            </DropdownMenuItem>

                            {currentUser?.role === 'admin' && (
                              <>
                                <DropdownMenuItem onClick={() => handleToggleActive(specialist.id, specialist.is_active)}>
                                  {specialist.is_active ? (
                                    <><EyeOff className="w-4 h-4 mr-2" />Pasif Yap</>
                                  ) : (
                                    <><Eye className="w-4 h-4 mr-2" />Aktif Yap</>
                                  )}
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem
                                  onClick={() => handleDelete(specialist.id)}
                                  className="text-red-600 focus:text-red-600"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Sil
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Status Badge */}
                      <div className="mb-4 flex flex-wrap items-center gap-2">
                        <Badge
                          variant={specialist.is_active ? "default" : "secondary"}
                          className={`ap-status ap-status-${specialist.is_active ? 'active' : specialist.registration_source === 'self_registration' ? 'pending' : 'inactive'}`}
                        >
                          {specialist.is_active
                            ? "Aktif"
                            : specialist.registration_source === 'self_registration'
                              ? "Yeni Kayıt"
                              : "Pasif"
                          }
                        </Badge>
                        {partnerRefs[specialist.id] && (
                          <Badge
                            variant="secondary"
                            className={
                              partnerRefs[specialist.id].verified
                                ? "bg-purple-100 text-purple-800 hover:bg-purple-100 gap-1"
                                : "bg-amber-100 text-amber-800 hover:bg-amber-100 gap-1"
                            }
                            title={partnerRefs[specialist.id].detail}
                          >
                            <Handshake className="w-3 h-3" />
                            {partnerRefs[specialist.id].verified
                              ? "Partner Referans Kayıt"
                              : "Partner Referans (Doğrulanmadı)"}
                          </Badge>
                        )}
                      </div>


                      {/* Info Grid */}
                      <div className="ap-specialist-info">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">{specialist.city}</span>
                        </div>

                        {specialist.hospital && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Building2 className="w-4 h-4 flex-shrink-0" />
                            <span className="truncate">{specialist.hospital}</span>
                          </div>
                        )}

                        {specialist.university && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <GraduationCap className="w-4 h-4 flex-shrink-0" />
                            <span className="truncate">{specialist.university}</span>
                          </div>
                        )}

                        {specialist.phone && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone className="w-4 h-4 flex-shrink-0" />
                            <span className="truncate">{specialist.phone}</span>
                          </div>
                        )}

                        {specialist.email && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Mail className="w-4 h-4 flex-shrink-0" />
                            <span className="truncate">{specialist.email}</span>
                          </div>
                        )}

                        {(specialist.rating || specialist.experience) && (
                          <div className="ap-rating flex items-center gap-4 text-sm">
                            {specialist.rating && (
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span className="font-medium">{specialist.rating}</span>
                                <span className="text-gray-500">({specialist.reviews_count || 0})</span>
                              </div>
                            )}
                            {specialist.experience && (
                              <div className="flex items-center gap-1 text-gray-600">
                                <Calendar className="w-4 h-4" />
                                <span>{specialist.experience} yıl</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Son Not Önizleme */}
                      {latestNotes[specialist.id] && (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setNotesDialog({ id: specialist.id, name: specialist.name })}
                          className="ap-note"
                          title="Tüm notları görüntüle"
                        >
                          <div className="flex items-center gap-1.5 mb-1">
                            <StickyNote className="w-3.5 h-3.5 text-amber-600" />
                            <span className="text-xs font-semibold text-amber-700">
                              Son Not {(notesCounts[specialist.id] || 0) > 1 && `(+${(notesCounts[specialist.id] || 0) - 1} daha)`}
                            </span>
                          </div>
                          <p className="text-sm text-gray-800 line-clamp-2 whitespace-pre-wrap">
                            {latestNotes[specialist.id].note}
                          </p>
                          {latestNotes[specialist.id].created_by_name && (
                            <p className="text-[11px] text-gray-500 mt-1">
                              — {latestNotes[specialist.id].created_by_name}
                            </p>
                          )}
                        </Button>
                      )}

                      {/* Action Buttons */}
                      <div className="ap-card-actions">
                        <Button
                          variant="default"
                          size="sm"
                          className="ap-primary flex-1"
                          onClick={() => navigate(`/divan_paneli/specialists/edit/${specialist.id}`)}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Düzenle
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setNotesDialog({ id: specialist.id, name: specialist.name })}
                          className="ap-icon-note relative"
                          title="Notlar"
                        >
                          <StickyNote className="w-4 h-4" />
                          {(notesCounts[specialist.id] || 0) > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                              {notesCounts[specialist.id]}
                            </span>
                          )}
                        </Button>

                        {specialist.phone && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const message = `${specialist.name} Uzmanından bilgi almak istiyorum`;
                              const encodedMessage = encodeURIComponent(message);
                              const whatsappUrl = `https://wa.me/905055566556?text=${encodedMessage}`;
                              window.open(whatsappUrl, '_blank');
                            }}
                            className="ap-icon-message"
                            title="WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            {!isLoading && filteredSpecialists.length > visibleCount && (
              <div ref={loadMoreRef} className="py-6 text-center text-sm text-gray-500">
                {visibleCount} / {filteredSpecialists.length} uzman gösteriliyor — aşağı kaydırdıkça devamı yüklenir
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {notesDialog && (
        <SpecialistNotesDialog
          open={!!notesDialog}
          onOpenChange={(o) => { if (!o) { setNotesDialog(null); void loadNotesData(); } }}
          specialistId={notesDialog.id}
          specialistName={notesDialog.name}
          onCountChange={(count) => {
            setNotesCounts((prev) => ({ ...prev, [notesDialog.id]: count }));
            void loadNotesData();
          }}
        />
      )}
    </div>
  );
};

export default SpecialistManagement;
