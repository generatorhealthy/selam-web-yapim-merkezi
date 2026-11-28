import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Users, Calendar, Phone, User, StickyNote, Trash2, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface ReferralNote {
  id: string;
  note: string;
  created_at: string;
}

const ReferralNotes = ({ referralId, specialistId }: { referralId: string; specialistId: string }) => {
  const { toast } = useToast();
  const [notes, setNotes] = useState<ReferralNote[]>([]);
  const [newNote, setNewNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadNotes = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("client_referral_notes")
      .select("id, note, created_at")
      .eq("referral_id", referralId)
      .order("created_at", { ascending: false });
    if (!error) setNotes(data || []);
    setLoading(false);
  };

  useEffect(() => {
    void loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [referralId]);

  const handleAdd = async () => {
    const trimmed = newNote.trim();
    if (!trimmed) return;
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("client_referral_notes").insert({
      referral_id: referralId,
      specialist_id: specialistId,
      note: trimmed,
      created_by: user?.id ?? null,
    });
    if (error) {
      toast({ title: "Hata", description: "Not eklenemedi", variant: "destructive" });
    } else {
      setNewNote("");
      toast({ title: "Not eklendi" });
      await loadNotes();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu notu silmek istediğinizden emin misiniz?")) return;
    const { error } = await supabase.from("client_referral_notes").delete().eq("id", id);
    if (error) {
      toast({ title: "Hata", description: "Not silinemedi", variant: "destructive" });
    } else {
      toast({ title: "Not silindi" });
      await loadNotes();
    }
  };

  return (
    <div className="mt-4 border-t pt-3 space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-amber-600">
        <StickyNote className="w-4 h-4" />
        Notlar
      </div>

      <div className="space-y-2">
        <Textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Bu danışanla ilgili bir not yazın..."
          rows={2}
        />
        <div className="flex justify-end">
          <Button size="sm" onClick={handleAdd} disabled={saving || !newNote.trim()}>
            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Not Ekle
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-xs text-muted-foreground">Yükleniyor...</div>
      ) : notes.length === 0 ? (
        <div className="text-xs text-muted-foreground">Henüz not eklenmemiş.</div>
      ) : (
        <div className="space-y-2">
          {notes.map((n) => (
            <div key={n.id} className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="whitespace-pre-wrap text-gray-800 flex-1">{n.note}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                  onClick={() => handleDelete(n.id)}
                  title="Sil"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {format(new Date(n.created_at), "dd MMM yyyy HH:mm", { locale: tr })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface ClientReferral {
  id: string;
  year: number;
  month: number;
  referral_count: number;
  client_name: string | null;
  client_surname: string | null;
  client_contact: string | null;
  created_at: string;
  updated_at: string;
  referred_at?: string | null;
  is_referred?: boolean;
}

interface ClientPortfolioProps {
  specialistId: string;
  compact?: boolean;
}

const monthNames = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
];

export const ClientPortfolio = ({ specialistId, compact = false }: ClientPortfolioProps) => {
  const [referrals, setReferrals] = useState<ClientReferral[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchReferrals();
  }, [specialistId, selectedYear]);

  const fetchReferrals = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('client_referrals')
        .select('*')
        .eq('specialist_id', specialistId)
        .eq('year', selectedYear)
        .order('month', { ascending: true });

      if (error) throw error;

      setReferrals(data || []);
    } catch (error) {
      console.error('Danışan portföyü yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  // Normalize count: if referral_count is 0 but is_referred flag exists, treat as 1
  const getNormalizedCount = (ref: ClientReferral) => {
    const count = ref.referral_count || 0;
    return count > 0 ? count : (ref.is_referred ? 1 : 0);
  };

  const getTotalReferrals = () => {
    return referrals.reduce((total, ref) => total + getNormalizedCount(ref), 0);
  };

  const getReferralsByMonth = (month: number) => {
    return referrals.filter(ref => ref.month === month && getNormalizedCount(ref) > 0);
  };

  const getActiveMonths = () => {
    const uniqueMonths = new Set(referrals.filter(ref => getNormalizedCount(ref) > 0).map(ref => ref.month));
    return uniqueMonths.size;
  };

  const getAveragePerMonth = () => {
    const activeMonths = getActiveMonths();
    return activeMonths > 0 ? Math.round(getTotalReferrals() / activeMonths) : 0;
  };

  if (compact) {
    const monthly=monthNames.map((name,i)=>({name,count:getReferralsByMonth(i+1).reduce((sum,ref)=>sum+getNormalizedCount(ref),0)}));
    const maximum=Math.max(1,...monthly.map(m=>m.count));
    return <div><div className="flex items-end gap-1 h-24" aria-label="Aylık danışan yönlendirmeleri">{monthly.map((month,i)=><div key={month.name} className="flex-1 flex flex-col items-center justify-end h-full gap-2" title={`${month.name}: ${month.count}`}><div className={`${i===new Date().getMonth() ? "bg-primary" : "bg-muted"} w-full rounded-t-md`} style={{height:`${Math.max(4,month.count/maximum*70)}px`}}/><span className="text-[8px] text-muted-foreground">{month.name.slice(0,3)}</span></div>)}</div><p className="text-xs text-muted-foreground mt-4">{loading ? "Yükleniyor..." : `${getTotalReferrals()} yönlendirme · ${getActiveMonths()} aktif ay`}</p></div>;
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 dp-portfolio">
      {/* İstatistik Kartları */}
      <div className="dp-portfolio-kpis">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Yönlendirme</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalReferrals()}</div>
            <p className="text-xs text-muted-foreground">
              {selectedYear} yılı
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktif Aylar</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {getActiveMonths()}
            </div>
            <p className="text-xs text-muted-foreground">
              Yönlendirme yapılan ay sayısı
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ortalama/Ay</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {getAveragePerMonth()}
            </div>
            <p className="text-xs text-muted-foreground">
              Aylık ortalama danışan
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Yıl Seçici */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Danışan Yönlendirmeleri</CardTitle>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            >
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={String(new Date().getMonth()+1)} className="w-full">
            <TabsList className="grid w-full grid-cols-6 lg:grid-cols-12">
              {monthNames.map((month, index) => (
                <TabsTrigger key={index + 1} value={(index + 1).toString()}>
                  {month.substring(0, 3)}
                </TabsTrigger>
              ))}
            </TabsList>

            {monthNames.map((month, index) => {
              const monthReferrals = getReferralsByMonth(index + 1);
              const totalCount = monthReferrals.reduce((sum, ref) => sum + getNormalizedCount(ref), 0);

              return (
                <TabsContent key={index + 1} value={(index + 1).toString()} className="space-y-4 mt-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">
                      {month} {selectedYear}
                    </h3>
                    <Badge variant="secondary">
                      {totalCount} Yönlendirme
                    </Badge>
                  </div>

                  {monthReferrals.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Bu ay için yönlendirme bulunmamaktadır.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {monthReferrals.map((referral) => (
                        <Card key={referral.id} className="bg-slate-50/50">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-2">
                                  <User className="w-4 h-4 text-primary" />
                                  <span className="font-medium">
                                    {referral.client_name && referral.client_surname
                                      ? `${referral.client_name} ${referral.client_surname}`
                                      : 'Danışan bilgisi mevcut değil'}
                                  </span>
                                </div>
                                
                                {referral.client_contact && (
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Phone className="w-4 h-4" />
                                    <span>{referral.client_contact}</span>
                                  </div>
                                )}
                                
                                <div className="text-xs text-muted-foreground">
                                  Yönlendirme Tarihi: {new Date(referral.referred_at || referral.created_at).toLocaleDateString('tr-TR', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </div>
                              </div>
                              
                              <Badge className="bg-primary/10 text-primary">
                                Danışan
                              </Badge>
                            </div>
                            <ReferralNotes referralId={referral.id} specialistId={specialistId} />
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>
              );
            })}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
