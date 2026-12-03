import { useLiveRefresh } from "@/hooks/useLiveRefresh";


import { useState, useEffect, useRef, useCallback, useMemo, useDeferredValue } from "react";
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import AdminBackButton from "@/components/AdminBackButton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Calendar, Clock, DollarSign, Users, Search, Filter, CheckCircle, XCircle, AlertCircle, Trash2, RotateCcw, Download, FileText, Copy, Receipt, Mail, MessageSquare, Send, StickyNote, Timer, CheckCheck, X, Phone, PhoneCall } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { sendSms } from "@/services/smsService";
import SendOrderEmailDialog from "@/components/SendOrderEmailDialog";
import InvoiceReconciliationDialog from "@/components/InvoiceReconciliationDialog";
import LegacyOrderReviewDialog from "@/components/LegacyOrderReviewDialog";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { generatePreInfoPDF } from "@/services/pdfService";
import { useUserRole } from "@/hooks/useUserRole";
import { getSubscriptionPriceAction } from "@/lib/subscriptionPriceAction";
import { orderPackageDisplayName } from "@/lib/newSaleCatalog";
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Link } from "react-router-dom";
import { Plus, MapPin, Package, CreditCard, Landmark } from "lucide-react";
import "./order-management.css";

interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  package_name: string;
  package_features?: string;
  amount: number;
  status: "pending" | "completed" | "cancelled" | "approved";
  created_at: string;
  customer_phone: string;
  customer_address: string;
  customer_city: string;
  customer_tc_no: string;
  company_name: string;
  company_tax_no: string;
  company_tax_office: string;
  package_type: string;
  payment_method: string;
  customer_type: string;
  contract_ip_address: string;
  is_first_order: boolean;
  subscription_month: number;
  subscription_reference_code?: string | null;
  deleted_at?: string | null;
  pre_info_pdf_content?: string | null;
  distance_sales_pdf_content?: string | null;
  contract_emails_sent?: boolean | null;
  invoice_sent?: boolean;
  invoice_number?: string | null;
  invoice_date?: string | null;
  payment_status?: string | null;
}

interface OrdersPage {
  data: Order[];
  hasMore: boolean;
  nextCursor?: string;
}

const BROWSE_PAGE_SIZE = 50;
const ORDER_LIST_SELECT = "id, customer_name, customer_email, package_name, amount, status, created_at, customer_phone, customer_address, customer_city, customer_tc_no, company_name, company_tax_no, company_tax_office, package_type, payment_method, customer_type, contract_ip_address, is_first_order, subscription_month, deleted_at, contract_emails_sent, invoice_sent, invoice_number, invoice_date, payment_status, updated_at, approved_by, approved_at, parent_order_id, payment_transaction_id, subscription_reference_code";
const DELETED_ORDER_SELECT = "id, customer_name, customer_email, package_name, amount, deleted_at";
const ORDER_STATUSES = ["all", "pending", "approved", "completed", "cancelled"] as const;

const normalizeOrderSearch = (value: string) => value.trim().replace(/[,%()]/g, " ").replace(/\s+/g, " ");

const fetchOrdersPage = async (status: string, search: string, cursor: string | null): Promise<OrdersPage> => {
  let query = supabase
    .from("orders")
    .select(ORDER_LIST_SELECT)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  if (status !== "all") query = query.eq("status", status);

  const normalizedSearch = normalizeOrderSearch(search);
  if (normalizedSearch) {
    const pattern = `%${normalizedSearch}%`;
    query = query.or(`customer_name.ilike.${pattern},customer_email.ilike.${pattern},package_name.ilike.${pattern},customer_phone.ilike.${pattern}`);
  }

  if (cursor) query = query.lt("created_at", cursor);

  const { data, error } = await query.limit(BROWSE_PAGE_SIZE + 1);
  if (error) throw error;

  const fetchedOrders = (data ?? []) as Order[];
  const hasMore = fetchedOrders.length > BROWSE_PAGE_SIZE;
  const pageData = hasMore ? fetchedOrders.slice(0, BROWSE_PAGE_SIZE) : fetchedOrders;

  return {
    data: pageData,
    hasMore,
    nextCursor: hasMore ? pageData[pageData.length - 1]?.created_at : undefined,
  };
};


const OrderManagement = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { userProfile } = useUserRole();
  
  // Check if user is staff
  const isStaff = userProfile?.role === 'staff' && userProfile?.is_approved;
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [activeTab, setActiveTab] = useState("orders");
  const [searchInput, setSearchInput] = useState("");
  const deferredSearchInput = useDeferredValue(searchInput);
  const [statusFilter, setStatusFilter] = useState("all");
  const [quickChip, setQuickChip] = useState<'all' | 'invoice'>('all');
  const [paymentChip, setPaymentChip] = useState<'all' | 'bank_transfer' | 'credit_card' | 'garanti'>('all');
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [emailOrder, setEmailOrder] = useState<Order | null>(null);
  const [reconciliationOrderId, setReconciliationOrderId] = useState<string | null>(null);
  const [smsOrder, setSmsOrder] = useState<Order | null>(null);
  const [smsMessage, setSmsMessage] = useState("");
  const [isSendingSms, setIsSendingSms] = useState(false);
  const [smsTemplate, setSmsTemplate] = useState<'havale' | 'kart'>('havale');
  const [smsScheduleDate, setSmsScheduleDate] = useState("");
  const [smsScheduleTime, setSmsScheduleTime] = useState("");
  const [noteInput, setNoteInput] = useState<Record<string, string>>({});
  const [addingNote, setAddingNote] = useState<string | null>(null);
  const [callingOrder, setCallingOrder] = useState<string | null>(null);
  const [upgradeOrder, setUpgradeOrder] = useState<Order | null>(null);
  const [upgradeAmount, setUpgradeAmount] = useState("");
  const [upgradePeriod, setUpgradePeriod] = useState<'NOW' | 'NEXT_PERIOD'>('NEXT_PERIOD');
  const [isUpgrading, setIsUpgrading] = useState(false);
  const manualApprovals = useQuery({
    queryKey: ['manual_order_approvals'],
    enabled: userProfile?.role === 'admin' && userProfile?.is_approved === true,
    queryFn: async () => {
      const { data, error } = await supabase.from('order_manual_approvals').select('order_id,active').eq('active', true);
      if (error) throw error;
      return new Set((data ?? []).map(item => item.order_id));
    },
  });

  // Sözleşme md. 7.2 — TEFE+TÜFE/2 ortalamasına göre yıllık zam oranı (%29,72)
  const TEFE_TUFE_RATE = 0.2972;
  // 12 ay sonunda geçerli zamlı tutarlar (KDV dahil)
  const TEFE_TUFE_OVERRIDES: Record<string, number> = {
    "2998": 3889.01,
    "3600": 4669.92,
    "4000": 5188.80,
  };
  // iyzico'da önceden oluşturulmuş ödeme planı referansları (varsa yeni plan oluşturulmaz)
  const IYZICO_PLAN_REFS: Record<string, string> = {
    "4669.92": "5eb664f8-61bd-4137-824b-0244128bcb94",
    "5188.8": "293860b1-4893-44dc-9c97-2658fefc3a4f",
  };
  const calculateTefeTufeAmount = (current: number) => {
    const key = String(Math.round(current));
    if (TEFE_TUFE_OVERRIDES[key]) return TEFE_TUFE_OVERRIDES[key];
    return Math.round(current * (1 + TEFE_TUFE_RATE) * 100) / 100;
  };



  const handleSubscriptionUpgrade = async () => {
    if (!upgradeOrder) return;
    const price = Number(String(upgradeAmount).replace(',', '.'));
    if (!price || price <= 0) {
      toast({ title: "Geçersiz tutar", description: "Lütfen yeni aylık tutarı girin.", variant: "destructive" });
      return;
    }
    const subRef = (upgradeOrder as any).subscription_reference_code;
    if (!subRef) {
      toast({ title: "Abonelik referansı yok", description: "Bu siparişte iyzico abonelik referans kodu bulunamadı.", variant: "destructive" });
      return;
    }
    setIsUpgrading(true);
    try {
      const callUpgrade = async (recreate: boolean) => {
        const { data, error } = await supabase.functions.invoke('iyzico-subscription-upgrade', {
          body: {
            subscriptionReferenceCode: subRef,
            newPrice: price,
            orderId: upgradeOrder.id,
            upgradePeriod,
            recreate,
            ...(IYZICO_PLAN_REFS[String(price)] ? { pricingPlanReferenceCode: IYZICO_PLAN_REFS[String(price)] } : {}),
          },
        });
        if (error) {
          let body: any = null;
          try { body = await (error as any)?.context?.json?.(); } catch { /* yoksay */ }
          throw new Error(body?.error || body?.iyzico?.errorMessage || error.message);
        }
        return data as any;
      };

      let d = await callUpgrade(false);
      if (!d?.success && d?.needsRecreate) {
        const ok = window.confirm(
          `Bu abonelik ödenmemiş (${d.subscriptionStatus}) olduğu için iyzico yükseltmeye izin vermiyor.\n\n` +
          `Müşterinin kayıtlı kartıyla ${price.toLocaleString('tr-TR')} ₺'lik YENİ abonelik başlatılsın mı?\n` +
          `• Kart hemen çekilmeye çalışılır.\n• Yeni abonelik başarılı olursa eski abonelik iptal edilir.\n• Başarısız olursa eski abonelik olduğu gibi kalır.`
        );
        if (!ok) return;
        d = await callUpgrade(true);
      }
      if (!d?.success) {
        throw new Error(d?.error || d?.iyzico?.errorMessage || JSON.stringify(d?.iyzico));
      }
      toast({
        title: d.recreated ? "Yeni abonelik başlatıldı" : "Abonelik güncellendi",
        description: d.recreated
          ? `Yeni aylık tutar: ${price.toLocaleString('tr-TR')} ₺. ${d.oldCancelled ? 'Eski abonelik iptal edildi.' : `Eski abonelik iptal edilemedi, iyzico panelinden iptal edin: ${d.cancelError || ''}`}`
          : `Yeni aylık tutar: ${price.toLocaleString('tr-TR')} ₺ (müşteri işlem yapmadı)`,
      });
      setUpgradeOrder(null);
      setUpgradeAmount("");
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    } catch (e: any) {
      toast({ title: "Güncelleme başarısız", description: e?.message || String(e), variant: "destructive" });
    } finally {
      setIsUpgrading(false);
    }
  };

  const observerTarget = useRef<HTMLDivElement>(null);

  // Partner referrals lookup (email -> partner name + referral code)
  const { data: partnerReferralsMap } = useQuery({
    queryKey: ['partner-referrals-map'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('partner_referrals')
        .select('specialist_email, specialist_user_id, partners(name, referral_code)');
      if (error) throw error;
      const byEmail = new Map<string, { name: string; code: string }>();
      const byUserId = new Map<string, { name: string; code: string }>();
      (data || []).forEach((r: any) => {
        const info = { name: r.partners?.name || 'Partner', code: r.partners?.referral_code || '' };
        if (r.specialist_email) byEmail.set(r.specialist_email.toLowerCase(), info);
        if (r.specialist_user_id) byUserId.set(r.specialist_user_id, info);
      });
      return { byEmail, byUserId };
    },
    staleTime: 5 * 60 * 1000,
  });

  const getPartnerInfo = (order: Order) => {
    if (!partnerReferralsMap) return null;
    return partnerReferralsMap.byEmail.get((order.customer_email || '').toLowerCase()) || null;
  };

  const handleCallCustomer = async (order: Order) => {
    if (!order.customer_phone) {
      toast({ title: "Hata", description: "Telefon numarası bulunamadı", variant: "destructive" });
      return;
    }
    setCallingOrder(order.id);
    try {
      const { data, error } = await supabase.functions.invoke('verimor-auto-call', {
        body: {
          test_mode: true,
          test_phone: order.customer_phone,
          test_name: order.customer_name,
          test_payment_day: new Date().getDate()
        }
      });
      if (error) throw error;
      if (data?.success) {
        toast({ title: "Arama Başlatıldı", description: `${order.customer_name} aranıyor...` });
      } else {
        throw new Error(data?.error || 'Arama başlatılamadı');
      }
    } catch (error: any) {
      console.error('Arama hatası:', error);
      toast({ title: "Arama Hatası", description: error.message || "Arama başlatılamadı", variant: "destructive" });
    } finally {
      setCallingOrder(null);
    }
  };

  const normalizedSearchInput = normalizeOrderSearch(deferredSearchInput);
  const isSearchMode = normalizedSearchInput.length > 0;

  // Order stats via RPC (fast aggregation, avoids paginated client-side counts)
  const { data: orderStats } = useQuery({
    queryKey: ["order_stats"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc('get_order_stats');
      if (error) throw error;
      return (data as any[])?.[0] ?? { total_count: 0, approved_count: 0, pending_count: 0, total_amount: 0 };
    },
    staleTime: 30000,
    gcTime: 60000,
  });

  // Müşteri yönetimindeki ödeme durumunu güncelle
  const updateAutomaticOrderPayment = async (order: Order) => {
    try {
      // Automatic orders tablosunda bu müşteriyi bul
      const { data: automaticOrder, error: fetchError } = await supabase
        .from('automatic_orders')
        .select('*')
        .eq('customer_email', order.customer_email)
        .single();

      if (fetchError || !automaticOrder) {
        console.log('Automatic order bulunamadı veya hata:', fetchError);
        return;
      }

      // Mevcut ödenen ayları al
      const currentPaidMonths = automaticOrder.paid_months || [];
      const subscriptionMonth = order.subscription_month || 1;

      // Eğer bu ay henüz ödenmemişse ekle
      if (!currentPaidMonths.includes(subscriptionMonth)) {
        const updatedPaidMonths = [...currentPaidMonths, subscriptionMonth].sort((a, b) => a - b);

        const { error: updateError } = await supabase
          .from('automatic_orders')
          .update({ 
            paid_months: updatedPaidMonths,
            updated_at: new Date().toISOString()
          })
          .eq('id', automaticOrder.id);

        if (updateError) {
          console.error('Automatic order güncellenirken hata:', updateError);
        } else {
          console.log(`${subscriptionMonth}. ay ödemesi otomatik olarak işaretlendi`);
          toast({
            title: "Ödeme İşaretlendi",
            description: `${subscriptionMonth}. ay ödemesi müşteri yönetiminde otomatik olarak işaretlendi`
          });
        }
      }
    } catch (error) {
      console.error('Automatic order güncelleme hatası:', error);
    }
  };

  const sendContractEmail = async (order: Order) => {
    const nameParts = order.customer_name.split(' ');
    const name = nameParts[0] || '';
    const surname = nameParts.slice(1).join(' ') || '';

    const emailData = {
      customerData: {
        name,
        surname,
        email: order.customer_email,
        phone: order.customer_phone || '',
        tcNo: order.customer_tc_no || '',
        address: order.customer_address || '',
        city: order.customer_city || '',
        postalCode: '',
        companyName: order.company_name || undefined,
        taxNo: order.company_tax_no || undefined,
        taxOffice: order.company_tax_office || undefined,
      },
      packageData: {
        name: order.package_name,
        price: Number(order.amount),
        originalPrice: Number(order.amount),
      },
      paymentMethod: order.payment_method,
      customerType: order.customer_type,
      orderId: order.id,
    };

    const { error } = await supabase.functions.invoke('send-order-completion-email', {
      body: emailData,
    });

    if (error) {
      throw error;
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update({ contract_emails_sent: true })
      .eq('id', order.id);

    if (updateError) {
      throw updateError;
    }
  };

  // Infinite scroll query for orders - optimized without count for faster search
  const {
    data: ordersData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isOrdersLoading,
    isFetching: isOrdersFetching,
    error: ordersError,
  } = useInfiniteQuery<OrdersPage>({
    queryKey: ["orders", statusFilter, normalizedSearchInput],
    queryFn: async ({ pageParam }) => {
      const cursor = pageParam as string | null;
      return fetchOrdersPage(statusFilter, normalizedSearchInput, cursor);
    },
    getNextPageParam: (lastPage) => lastPage.hasMore ? lastPage.nextCursor ?? undefined : undefined,
    initialPageParam: null as string | null,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  // Flatten pages into single array
  const rawOrders = useMemo(() => ordersData?.pages.flatMap(page => page.data) || [], [ordersData]);
  
  const orders = rawOrders;

  const orderCustomerEmails = useMemo(() => Array.from(new Set(
    rawOrders.map(order => order.customer_email?.trim().toLowerCase()).filter((email): email is string => Boolean(email))
  )).sort(), [rawOrders]);

  const { data: specialistPhotos } = useQuery({
    queryKey: ["order-specialist-photos", orderCustomerEmails],
    enabled: activeTab === "orders" && orderCustomerEmails.length > 0,
    queryFn: async () => {
      const photos = new Map<string, string>();
      // Batch only the loaded customers; never request each card separately.
      for (let offset = 0; offset < orderCustomerEmails.length; offset += 50) {
        const { data, error } = await supabase
          .from("specialists")
          .select("email, profile_picture")
          .in("email", orderCustomerEmails.slice(offset, offset + 50))
          .order("created_at", { ascending: false });
        if (error) throw error;
        for (const specialist of data ?? []) {
          const email = specialist.email?.trim().toLowerCase();
          if (email && specialist.profile_picture && !photos.has(email)) {
            photos.set(email, specialist.profile_picture);
          }
        }
      }
      return photos;
    },
    staleTime: 5 * 60 * 1000,
  });

  const totalOrders = orders.length;
  const hasLoadedActiveOrders = rawOrders.length > 0;
  const isSearchLoadingAllResults = searchInput !== deferredSearchInput || (isSearchMode && !ordersError && isOrdersFetching);

  // İlk liste geldikten sonra durum filtrelerini arka planda hazırla; sonraki seçimler anında açılır.
  useEffect(() => {
    if (!ordersData || isSearchMode) return;

    const timer = window.setTimeout(() => {
      ORDER_STATUSES.filter((status) => status !== statusFilter).forEach((status) => {
        void queryClient.prefetchInfiniteQuery({
          queryKey: ["orders", status, ""],
          queryFn: ({ pageParam }) => fetchOrdersPage(status, "", pageParam as string | null),
          getNextPageParam: (lastPage) => lastPage.hasMore ? lastPage.nextCursor ?? undefined : undefined,
          initialPageParam: null as string | null,
          staleTime: 5 * 60 * 1000,
        });
      });
    }, 500);

    return () => window.clearTimeout(timer);
  }, [isSearchMode, ordersData, queryClient, statusFilter]);

  const {
    data: deletedOrders,
    isLoading: isDeletedOrdersLoading,
    error: deletedOrdersError,
  } = useQuery({
    queryKey: ["deleted_orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(DELETED_ORDER_SELECT)
        .not("deleted_at", "is", null)
        .order("deleted_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Order[];
    },
    enabled: activeTab === "trash",
  });

  const snapshotOrderCaches = useCallback(() => ({
    orders: queryClient.getQueriesData({ queryKey: ["orders"] }),
    deletedOrders: queryClient.getQueryData(["deleted_orders"]),
    orderStats: queryClient.getQueryData(["order_stats"]),
  }), [queryClient]);

  const restoreOrderCaches = useCallback((snapshot?: ReturnType<typeof snapshotOrderCaches>) => {
    if (!snapshot) return;

    snapshot.orders.forEach(([queryKey, data]) => {
      queryClient.setQueryData(queryKey, data);
    });

    queryClient.setQueryData(["deleted_orders"], snapshot.deletedOrders);
    queryClient.setQueryData(["order_stats"], snapshot.orderStats);
  }, [queryClient]);

  const syncOrderInActiveCaches = useCallback((nextOrder: Order) => {
    queryClient.getQueriesData({ queryKey: ["orders"] }).forEach(([queryKey, cache]) => {
      if (!cache || typeof cache !== "object" || !("pages" in cache)) return;

      const [, cachedStatusFilter] = queryKey as [string, string, string];
      const shouldAppear = !nextOrder.deleted_at && (cachedStatusFilter === "all" || cachedStatusFilter === nextOrder.status);
      let found = false;
      const typedCache = cache as { pages: OrdersPage[]; pageParams: unknown[] };
      const pages = typedCache.pages.map((page) => ({
        ...page,
        data: page.data.flatMap((order) => {
          if (order.id !== nextOrder.id) return [order];
          found = true;
          return shouldAppear ? [{ ...order, ...nextOrder }] : [];
        }),
      }));

      if (!found || !shouldAppear || pages.length === 0) {
        queryClient.setQueryData(queryKey, { ...typedCache, pages });
        return;
      }

      const firstPage = pages[0];
      const alreadyPresent = firstPage.data.some((order) => order.id === nextOrder.id);
      queryClient.setQueryData(queryKey, {
        ...typedCache,
        pages: alreadyPresent
          ? pages
          : [
              { ...firstPage, data: [nextOrder, ...firstPage.data] },
              ...pages.slice(1),
            ],
      });
    });
  }, [queryClient]);

  const removeOrdersFromActiveCaches = useCallback((orderIds: string[]) => {
    queryClient.getQueriesData({ queryKey: ["orders"] }).forEach(([queryKey, cache]) => {
      if (!cache || typeof cache !== "object" || !("pages" in cache)) return;

      const typedCache = cache as { pages: OrdersPage[]; pageParams: unknown[] };
      queryClient.setQueryData(queryKey, {
        ...typedCache,
        pages: typedCache.pages.map((page) => ({
          ...page,
          data: page.data.filter((order) => !orderIds.includes(order.id)),
        })),
      });
    });
  }, [queryClient]);

  const upsertDeletedOrdersCache = useCallback((ordersToUpsert: Order[]) => {
    queryClient.setQueryData(["deleted_orders"], (current: Order[] | undefined) => {
      const next = [...(current ?? [])];

      ordersToUpsert.forEach((order) => {
        const deletedOrder = { ...order, deleted_at: order.deleted_at ?? new Date().toISOString() };
        const withoutCurrent = next.filter((item) => item.id !== order.id);
        next.splice(0, next.length, deletedOrder, ...withoutCurrent);
      });

      return next;
    });
  }, [queryClient]);

  const removeDeletedOrdersFromCache = useCallback((orderIds: string[]) => {
    queryClient.setQueryData(["deleted_orders"], (current: Order[] | undefined) =>
      (current ?? []).filter((order) => !orderIds.includes(order.id))
    );
  }, [queryClient]);

  const patchOrderStatsCache = useCallback((ordersToPatch: Array<{ previous?: Order; next?: Order }>) => {
    queryClient.setQueryData(["order_stats"], (current: any) => {
      if (!current) return current;

      const nextStats = { ...current };

      ordersToPatch.forEach(({ previous, next }) => {
        if (previous && !next) {
          nextStats.total_count = Math.max(0, (nextStats.total_count ?? 0) - 1);
          nextStats.total_amount = Math.max(0, (nextStats.total_amount ?? 0) - Number(previous.amount || 0));
          if (previous.status === "approved") nextStats.approved_count = Math.max(0, (nextStats.approved_count ?? 0) - 1);
          if (previous.status === "pending") nextStats.pending_count = Math.max(0, (nextStats.pending_count ?? 0) - 1);
        }

        if (!previous && next) {
          nextStats.total_count = (nextStats.total_count ?? 0) + 1;
          nextStats.total_amount = (nextStats.total_amount ?? 0) + Number(next.amount || 0);
          if (next.status === "approved") nextStats.approved_count = (nextStats.approved_count ?? 0) + 1;
          if (next.status === "pending") nextStats.pending_count = (nextStats.pending_count ?? 0) + 1;
        }

        if (previous && next) {
          nextStats.total_amount = (nextStats.total_amount ?? 0) - Number(previous.amount || 0) + Number(next.amount || 0);
          if (previous.status !== next.status) {
            if (previous.status === "approved") nextStats.approved_count = Math.max(0, (nextStats.approved_count ?? 0) - 1);
            if (previous.status === "pending") nextStats.pending_count = Math.max(0, (nextStats.pending_count ?? 0) - 1);
            if (next.status === "approved") nextStats.approved_count = (nextStats.approved_count ?? 0) + 1;
            if (next.status === "pending") nextStats.pending_count = (nextStats.pending_count ?? 0) + 1;
          }
        }
      });

      return nextStats;
    });
  }, [queryClient]);

  // Order notes query
  const { data: orderNotes, refetch: refetchNotes } = useQuery({
    queryKey: ["order_notes"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('order_notes')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as { id: string; order_id: string; note: string; created_by: string; created_at: string }[];
    },
    staleTime: 30000,
  });

  // Scheduled SMS query
  const { data: scheduledSmsData } = useQuery({
    queryKey: ["scheduled_sms_status"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('scheduled_sms')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as { id: string; order_id: string; status: string; scheduled_at: string; sent_at: string | null }[];
    },
    staleTime: 15000,
    refetchInterval: 30000, // Auto-refresh every 30s to catch sent status
  });

  const orderNotesByOrderId = useMemo(() => {
    const map = new Map<string, NonNullable<typeof orderNotes>>();
    (orderNotes ?? []).forEach((note) => map.set(note.order_id, [...(map.get(note.order_id) ?? []), note]));
    return map;
  }, [orderNotes]);

  const scheduledSmsByOrderId = useMemo(() => {
    const map = new Map<string, NonNullable<typeof scheduledSmsData>>();
    (scheduledSmsData ?? []).forEach((sms) => map.set(sms.order_id, [...(map.get(sms.order_id) ?? []), sms]));
    return map;
  }, [scheduledSmsData]);

  // Helper: get notes for an order
  const getOrderNotes = (orderId: string) => orderNotesByOrderId.get(orderId) ?? [];
  
  // Helper: get SMS status for an order
  const getOrderSmsStatus = (orderId: string) => scheduledSmsByOrderId.get(orderId) ?? [];

  // Add note mutation
  const addNoteMutation = useMutation({
    mutationFn: async ({ orderId, note }: { orderId: string; note: string }) => {
      const userName = userProfile?.name || userProfile?.email || 'Admin';
      const { error } = await (supabase as any).from('order_notes').insert({
        order_id: orderId,
        note,
        created_by: userName,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Not eklendi" });
      refetchNotes();
      setAddingNote(null);
      setNoteInput({});
    },
    onError: () => {
      toast({ title: "Hata", description: "Not eklenirken hata oluştu", variant: "destructive" });
    },
  });

  // Cancel scheduled SMS mutation
  const cancelScheduledSmsMutation = useMutation({
    mutationFn: async (smsId: string) => {
      const { error } = await (supabase as any)
        .from('scheduled_sms')
        .delete()
        .eq('id', smsId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "SMS İptal Edildi", description: "Planlanan SMS başarıyla iptal edildi" });
      queryClient.invalidateQueries({ queryKey: ["scheduled_sms_status"] });
    },
    onError: () => {
      toast({ title: "Hata", description: "SMS iptal edilirken hata oluştu", variant: "destructive" });
    },
  });

  const updateOrderMutation = useMutation({
    mutationFn: async (order: Order) => {
      const { id } = order;
      const allowedFields = [
        'customer_name', 'customer_email', 'package_name', 'amount', 'status',
        'customer_phone', 'customer_address', 'customer_city', 'customer_tc_no',
        'company_name', 'company_tax_no', 'company_tax_office', 'package_type',
        'payment_method', 'customer_type', 'contract_ip_address', 'is_first_order',
        'subscription_month', 'deleted_at', 'pre_info_pdf_content',
        'distance_sales_pdf_content', 'contract_emails_sent', 'invoice_sent',
        'invoice_number', 'invoice_date', 'updated_at',
        'approved_by', 'approved_at', 'parent_order_id', 'payment_transaction_id'
      ];
      const updatePayload: Record<string, unknown> = {};
      for (const key of allowedFields) {
        if (key in order && key !== 'id') {
          updatePayload[key] = (order as unknown as Record<string, unknown>)[key];
        }
      }
      updatePayload.updated_at = new Date().toISOString();
      const { data, error } = await supabase
        .from("orders")
        .update(updatePayload as Database["public"]["Tables"]["orders"]["Update"])
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error) {
        console.error("Supabase update error:", error);
        throw error;
      }
      if (!data) throw new Error('Sipariş bulunamadı');
      return data;
    },
    onMutate: async (updatedOrder) => {
      await queryClient.cancelQueries({ queryKey: ["orders"] });
      const snapshot = snapshotOrderCaches();
      const previousOrder = rawOrders.find((o) => o.id === updatedOrder.id);
      const optimisticOrder = { ...previousOrder, ...updatedOrder, updated_at: new Date().toISOString() } as Order;

      syncOrderInActiveCaches(optimisticOrder);
      if (previousOrder) {
        patchOrderStatsCache([{ previous: previousOrder, next: optimisticOrder }]);
      }

      return { snapshot, prevStatus: previousOrder?.status, optimisticOrder };
    },
    onSuccess: async (data, _vars, context) => {
      const prevStatus = context?.prevStatus;
      const shouldSendContractEmail =
        data.status === 'approved' &&
        prevStatus !== 'approved' &&
        !data.contract_emails_sent &&
        (data.is_first_order || (data.subscription_month ?? 0) === 1);
      
      // Otomatik fatura oluştur eğer durum approved'a değişti
      if (data.status === 'approved' && prevStatus !== 'approved') {
        setTimeout(() => {
          createInvoiceMutation.mutate(data.id);
        }, 1000);
        
        // Müşteri yönetimindeki ödeme durumunu güncelle
        await updateAutomaticOrderPayment(data as Order);
      }

      if (shouldSendContractEmail) {
        try {
          await sendContractEmail(data as Order);
        } catch (emailError) {
          console.error('Error sending contract email:', emailError);
          toast({
            title: 'Uyarı',
            description: 'Sipariş onaylandı ancak sözleşme e-postası gönderilemedi.',
            variant: 'destructive',
          });
        }
      }
      
      syncOrderInActiveCaches(data as Order);
      if (context?.optimisticOrder) {
        patchOrderStatsCache([{ previous: context.optimisticOrder as Order, next: data as Order }]);
      }
      
      toast({
        title: "Sipariş Güncellendi",
        description: "Sipariş başarıyla güncellendi",
      });
      queryClient.invalidateQueries({ queryKey: ["order_stats"] });
      setEditingOrder(null);
      setSelectedOrder(null);
    },
    onError: (error, _updatedOrder, context) => {
      restoreOrderCaches(context?.snapshot);
      toast({
        title: "Hata",
        description: "Sipariş güncellenirken hata oluştu",
        variant: "destructive",
      });
      console.error("Error updating order:", error);
    },
  });

  // Soft delete mutation
  const softDeleteOrderMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("orders")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
      return data;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["orders"] });
      const snapshot = snapshotOrderCaches();
      const previousOrder = rawOrders.find((order) => order.id === id);

      if (previousOrder) {
        removeOrdersFromActiveCaches([id]);
        upsertDeletedOrdersCache([{ ...previousOrder, deleted_at: new Date().toISOString() }]);
        patchOrderStatsCache([{ previous: previousOrder }]);
      }

      return { snapshot };
    },
    onSuccess: () => {
      toast({
        title: "Sipariş Silindi",
        description: "Sipariş çöp kutusuna taşındı",
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order_stats"] });
      queryClient.invalidateQueries({ queryKey: ["deleted_orders"] });
      setSelectedOrder(null);
    },
    onError: (error, _id, context) => {
      restoreOrderCaches(context?.snapshot);
      toast({
        title: "Hata",
        description: "Sipariş silinirken hata oluştu",
        variant: "destructive",
      });
      console.error("Error soft deleting order:", error);
    },
  });

  // Bulk soft delete mutation
  const bulkSoftDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const { data, error } = await supabase
        .from("orders")
        .update({ deleted_at: new Date().toISOString() })
        .in("id", ids);
      if (error) throw error;
      return data;
    },
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: ["orders"] });
      const snapshot = snapshotOrderCaches();
      const affectedOrders = rawOrders.filter((order) => ids.includes(order.id));

      if (affectedOrders.length > 0) {
        removeOrdersFromActiveCaches(ids);
        upsertDeletedOrdersCache(affectedOrders.map((order) => ({ ...order, deleted_at: new Date().toISOString() })));
        patchOrderStatsCache(affectedOrders.map((order) => ({ previous: order })));
      }

      return { snapshot };
    },
    onSuccess: (_, ids) => {
      toast({
        title: "Siparişler Silindi",
        description: `${ids.length} sipariş çöp kutusuna taşındı`,
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order_stats"] });
      queryClient.invalidateQueries({ queryKey: ["deleted_orders"] });
      setSelectedOrderIds([]);
      setSelectAll(false);
    },
    onError: (error, _ids, context) => {
      restoreOrderCaches(context?.snapshot);
      toast({
        title: "Hata",
        description: "Siparişler silinirken hata oluştu",
        variant: "destructive",
      });
      console.error("Error bulk soft deleting orders:", error);
    },
  });

  // Restore order mutation
  const restoreOrderMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("orders")
        .update({ deleted_at: null })
        .eq("id", id);
      if (error) throw error;
      return data;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["orders"] });
      const snapshot = snapshotOrderCaches();
      const previousOrder = (deletedOrders ?? []).find((order) => order.id === id);

      if (previousOrder) {
        const restoredOrder = { ...previousOrder, deleted_at: null } as Order;
        removeDeletedOrdersFromCache([id]);
        syncOrderInActiveCaches(restoredOrder);
        patchOrderStatsCache([{ next: restoredOrder }]);
      }

      return { snapshot };
    },
    onSuccess: () => {
      toast({
        title: "Sipariş Geri Getirildi",
        description: "Sipariş başarıyla geri getirildi",
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order_stats"] });
      queryClient.invalidateQueries({ queryKey: ["deleted_orders"] });
    },
    onError: (error, _id, context) => {
      restoreOrderCaches(context?.snapshot);
      toast({
        title: "Hata",
        description: "Sipariş geri getirilirken hata oluştu",
        variant: "destructive",
      });
      console.error("Error restoring order:", error);
    },
  });

  // Bulk restore mutation
  const bulkRestoreMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const { data, error } = await supabase
        .from("orders")
        .update({ deleted_at: null })
        .in("id", ids);
      if (error) throw error;
      return data;
    },
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: ["orders"] });
      const snapshot = snapshotOrderCaches();
      const affectedOrders = (deletedOrders ?? []).filter((order) => ids.includes(order.id));

      if (affectedOrders.length > 0) {
        removeDeletedOrdersFromCache(ids);
        affectedOrders.forEach((order) => syncOrderInActiveCaches({ ...order, deleted_at: null } as Order));
        patchOrderStatsCache(affectedOrders.map((order) => ({ next: { ...order, deleted_at: null } as Order })));
      }

      return { snapshot };
    },
    onSuccess: (_, ids) => {
      toast({
        title: "Siparişler Geri Getirildi",
        description: `${ids.length} sipariş başarıyla geri getirildi`,
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order_stats"] });
      queryClient.invalidateQueries({ queryKey: ["deleted_orders"] });
      setSelectedOrderIds([]);
      setSelectAll(false);
    },
    onError: (error, _ids, context) => {
      restoreOrderCaches(context?.snapshot);
      toast({
        title: "Hata",
        description: "Siparişler geri getirilirken hata oluştu",
        variant: "destructive",
      });
      console.error("Error bulk restoring orders:", error);
    },
  });

  // Permanent delete mutation (for deleted orders)
  const permanentDeleteOrderMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.from("orders").delete().eq("id", id);
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Sipariş Kalıcı Silindi",
        description: "Sipariş kalıcı olarak silindi",
      });
      queryClient.invalidateQueries({ queryKey: ["deleted_orders"] });
      setSelectedOrder(null);
    },
    onError: (error) => {
      toast({
        title: "Hata",
        description: "Sipariş silinirken hata oluştu",
        variant: "destructive",
      });
      console.error("Error permanently deleting order:", error);
    },
  });

  // Bulk permanent delete mutation
  const bulkPermanentDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await supabase.from("orders").delete().in("id", ids);
      if (error) throw error;
    },
    onSuccess: (_, ids) => {
      toast({
        title: "Siparişler Kalıcı Silindi",
        description: `${ids.length} sipariş kalıcı olarak silindi`,
      });
      queryClient.invalidateQueries({ queryKey: ["deleted_orders"] });
      queryClient.invalidateQueries({ queryKey: ["order_stats"] });
      setSelectedOrderIds([]);
      setSelectAll(false);
    },
    onError: (error) => {
      toast({
        title: "Hata",
        description: "Siparişler silinirken hata oluştu",
        variant: "destructive",
      });
      console.error("Error bulk permanently deleting orders:", error);
    },
  });


  // Copy order mutation
  const copyOrderMutation = useMutation({
    mutationFn: async (originalOrder: Order) => {
      const newOrder = {
        customer_name: originalOrder.customer_name,
        customer_email: originalOrder.customer_email,
        customer_phone: originalOrder.customer_phone,
        customer_address: originalOrder.customer_address,
        customer_city: originalOrder.customer_city,
        customer_tc_no: originalOrder.customer_tc_no,
        company_name: originalOrder.company_name,
        company_tax_no: originalOrder.company_tax_no,
        company_tax_office: originalOrder.company_tax_office,
        package_name: originalOrder.package_name,
        package_type: originalOrder.package_type,
        amount: originalOrder.amount,
        payment_method: originalOrder.payment_method,
        customer_type: originalOrder.customer_type,
        status: 'pending' as const,
        is_first_order: false,
        subscription_month: (originalOrder.subscription_month || 0) + 1,
      };
      
      const { data, error } = await supabase
        .from("orders")
        .insert(newOrder)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Sipariş Kopyalandı",
        description: "Yeni sipariş bugün tarihli olarak oluşturuldu",
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error) => {
      toast({
        title: "Hata",
        description: "Sipariş kopyalanırken hata oluştu",
        variant: "destructive",
      });
      console.error("Error copying order:", error);
    },
  });

  const handleCopyOrder = (order: Order) => {
    copyOrderMutation.mutate(order);
  };

  // Create BirFatura invoice mutation
  const createInvoiceMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const { data, error } = await supabase.functions.invoke('create-birfatura-invoice', {
        body: { orderId }
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      if (data && data.success === false) {
        // Already invoiced orders are not errors - just skip silently or show info
        if (data.error?.includes('already sent') || data.error?.includes('already')) {
          return;
        }
        toast({
          title: "Fatura Oluşturma Hatası",
          description: data.error || data.message || "BirFatura'dan başarısız yanıt alındı",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: data?.state ? "Fatura Aktarımı" : "Fatura Durumu",
        description: data?.message || "Fatura durumu doğrulanmayı bekliyor.",
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error) => {
      toast({
        title: "Fatura Oluşturma Hatası",
        description: error.message || "BirFatura'da fatura oluşturulurken hata oluştu",
        variant: "destructive",
      });
      console.error("Error creating invoice:", error);
    },
  });

  const handleCreateInvoice = (orderId: string) => {
    createInvoiceMutation.mutate(orderId);
  };

  const handleUpdateOrder = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>, field: string) => {
    if (editingOrder) {
      const value = field === 'subscription_month' || field === 'amount' ? 
        (e.target.value === '' ? 0 : Number(e.target.value)) : 
        e.target.value;
      setEditingOrder({ ...editingOrder, [field]: value });
    }
  };

  const handleSaveOrder = () => {
    if (editingOrder) {
      updateOrderMutation.mutate(editingOrder);
    }
  };

  const handleSoftDeleteOrder = (id: string) => {
    softDeleteOrderMutation.mutate(id);
  };

  const handleCancelEdit = () => {
    setEditingOrder(null);
    setSelectedOrder(null);
  };

  // Checkbox selection handlers
  const handleSelectAll = (currentOrders: Order[]) => {
    if (selectAll) {
      setSelectedOrderIds([]);
    } else {
      setSelectedOrderIds(currentOrders.map(order => order.id));
    }
    setSelectAll(!selectAll);
  };

  const handleSelectOrder = (orderId: string, checked: boolean) => {
    if (checked) {
      setSelectedOrderIds([...selectedOrderIds, orderId]);
    } else {
      setSelectedOrderIds(selectedOrderIds.filter(id => id !== orderId));
      setSelectAll(false);
    }
  };

  // Bulk action handlers
  const handleBulkSoftDelete = () => {
    if (selectedOrderIds.length > 0) {
      bulkSoftDeleteMutation.mutate(selectedOrderIds);
    }
  };

  const handleBulkRestore = () => {
    if (selectedOrderIds.length > 0) {
      bulkRestoreMutation.mutate(selectedOrderIds);
    }
  };

  // SMS template helper
  const getHavaleTemplate = (name: string) => `Sayın ${name},

Aylık ödemeniz bulunmaktadır. En kısa sürede ödemenizi tamamlamanızı rica ederiz.

DOKTORUM OL BİLGİ VE TEKNOLOJİ HİZMETLERİ

IBAN: TR95 0004 6007 2188 8000 3848 15`;

  const getKartTemplate = (name: string) => `Sayın ${name},

Aylık ödemeniz bulunmaktadır. Kartınızdan ödeme çekimi sağlanamamıştır düzenleme sağlayıp en kısa sürede dönüş sağlayınız.

DOKTORUM OL BİLGİ VE TEKNOLOJİ HİZMETLERİ`;

  // SMS gönderme fonksiyonu
  const handleSendSms = async () => {
    if (!smsOrder || !smsMessage.trim()) {
      toast({
        title: "Hata",
        description: "Lütfen bir mesaj yazın",
        variant: "destructive",
      });
      return;
    }

    if (!smsOrder.customer_phone) {
      toast({
        title: "Hata",
        description: "Müşterinin telefon numarası bulunamadı",
        variant: "destructive",
      });
      return;
    }

    // Planlı SMS kontrolü
    if (smsScheduleDate && smsScheduleTime) {
      const scheduledAt = new Date(`${smsScheduleDate}T${smsScheduleTime}:00`);
      if (scheduledAt <= new Date()) {
        toast({
          title: "Hata",
          description: "Planlanan tarih ve saat gelecekte olmalıdır",
          variant: "destructive",
        });
        return;
      }

      setIsSendingSms(true);
      try {
        const { error } = await (supabase as any).from('scheduled_sms').insert({
          phone: smsOrder.customer_phone,
          message: smsMessage,
          scheduled_at: scheduledAt.toISOString(),
          customer_name: smsOrder.customer_name,
          order_id: smsOrder.id,
        });

        if (error) throw error;

        toast({
          title: "SMS Planlandı",
          description: `SMS ${format(scheduledAt, 'dd.MM.yyyy HH:mm', { locale: tr })} tarihinde gönderilecek`,
        });
        setSmsOrder(null);
        setSmsMessage("");
        setSmsScheduleDate("");
        setSmsScheduleTime("");
      } catch (error: any) {
        console.error('SMS planlama hatası:', error);
        toast({
          title: "Hata",
          description: error.message || "SMS planlanırken bir hata oluştu",
          variant: "destructive",
        });
      } finally {
        setIsSendingSms(false);
      }
      return;
    }

    setIsSendingSms(true);
    try {
      const result = await sendSms(smsOrder.customer_phone, smsMessage);
      if (result.success) {
        toast({
          title: "SMS Gönderildi",
          description: `SMS ${smsOrder.customer_name} kişisine gönderildi`,
        });
        setSmsOrder(null);
        setSmsMessage("");
      } else {
        toast({
          title: "SMS Gönderilemedi",
          description: result.error?.message || "SMS gönderilirken bir hata oluştu",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('SMS gönderme hatası:', error);
      toast({
        title: "Hata",
        description: "SMS gönderilirken bir hata oluştu",
        variant: "destructive",
      });
    } finally {
      setIsSendingSms(false);
    }
  };

  // PDF download functions
  const downloadPreInfoPDF = async (order: Order) => {
    try {
      const nameParts = order.customer_name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      

      const pdf = await generatePreInfoPDF(order.id);

      // Download PDF
      const currentDate = new Date().toLocaleDateString('tr-TR').replace(/\./g, '-');
      const fileName = `${firstName}_${lastName}_OnBilgilendirme_${currentDate}.pdf`;
      pdf.save(fileName);

      toast({
        title: "Başarılı",
        description: "Ön bilgilendirme formu PDF olarak indirildi.",
      });

    } catch (error) {
      console.error('PDF dosyası oluşturulurken hata:', error);
      toast({
        title: "Hata",
        description: "PDF dosyası oluşturulurken hata oluştu",
        variant: "destructive",
      });
    }
  };

  const downloadDistanceSalesPDF = async (order: Order) => {
    try {
      // Mesafeli satış sözleşmesi içeriğini hazırla
      const currentDate = new Date().toLocaleDateString('tr-TR');
      const currentDateTime = new Date().toLocaleString('tr-TR');
      
      const nameParts = order.customer_name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      // Package features'ı JSON'dan parse et veya packages tablosundan çek
      let packageFeatures = [];
      
      // Önce order'da package_features varsa onu kullan
      if (order.package_features) {
        try {
          const features = JSON.parse(order.package_features);
          packageFeatures = Array.isArray(features) ? features : [];
        } catch {
          packageFeatures = [];
        }
      }
      
      // Eğer package features boşsa, packages tablosundan çekmeye çalış
      if (packageFeatures.length === 0) {
        try {
          const { data: packageData, error } = await supabase
            .from('packages')
            .select('features')
            .eq('name', order.package_name)
            .single();
          
          if (packageData && !error) {
            packageFeatures = Array.isArray(packageData.features) ? packageData.features : [];
          }
        } catch (error) {
          console.log('Package features could not be fetched from packages table');
        }
      }

      const distanceSalesContent = `
<div style="padding: 20px; font-family: Arial, sans-serif; line-height: 1.4; color: #333;">

<p style="text-align: justify; margin-bottom: 15px;">
sistemler vasıtasıyla analiz edilmesi suretiyle kişinin kendisi aleyhine bir sonucun ortaya çıkmasına itiraz etme, (g) 
Kişisel verilerin kanuna aykırı olarak işlenmesi sebebiyle zarara uğraması halinde zararın giderilmesini talep etme.
</p>

<p style="text-align: justify; margin-bottom: 15px;">
Bu haklarınızı yazılı olarak veya güvenli elektronik imza, mobil imza, kayıtlı elektronik posta (KEP) adresi ya da 
Şirket'in sisteminde kayıtlı bulunan elektronik posta adresini kullanmak suretiyle (Bu kapsamda 
info@doktorumol.com.tr e-posta adresi üzerinden Şirket'e ulaşabilirsiniz) veya başvuru amacına yönelik geliştirilmiş 
bir yazılım ya da uygulama vasıtasıyla Şirket'e iletebilirsiniz.
</p>

<p style="text-align: justify; margin-bottom: 20px;">
Bilginize sunarız.
</p>

<h2 style="text-align: center; margin-top: 30px; margin-bottom: 20px; font-size: 16px; font-weight: bold;">
Çağrı Merkezi Aydınlatma Metni
</h2>

<p style="text-align: justify; margin-bottom: 15px;">
Doktorumol.com.tr olarak, işbu Aydınlatma Metni ile, Kişisel Verilerin Korunması Kanunu ("Kanun") ve Aydınlatma 
Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ kapsamında aydınlatma 
yükümlülüğümüzün yerine getirilmesi amaçlanmaktadır.
</p>

<p style="text-align: justify; margin-bottom: 15px;">
Doktoru mol; çağrı merkezini arayanların paylaşmış olduğu ad-soyad, iletişim bilgisi ve ses kaydına ait kişisel 
verileri;
</p>

<ul style="margin-left: 30px; margin-bottom: 15px;">
<li style="margin-bottom: 8px;">- Arayan kişiye doğru hitap edilebilmesi,</li>
<li style="margin-bottom: 8px;">- Aramanın teyidi ve iletişim faaliyetlerinin yürütülmesi,</li>
<li style="margin-bottom: 8px;">- Görüşme talep edilen uzman için randevu oluşturulması,</li>
<li style="margin-bottom: 8px;">- Arayan kişinin uzmana yönlendirilmesi,</li>
<li style="margin-bottom: 8px;">- Talep ve şikayetlerin takibi,</li>
<li style="margin-bottom: 8px;">- Doğabilecek uyuşmazlıklarda delil olarak kullanılması amaçlarıyla sınırlı olarak işlemektedir.</li>
</ul>

<p style="text-align: justify; margin-bottom: 15px;">
Kişisel verileriniz yukarıda belirtilen amaçların yerine getirilebilmesi için Şirket'in hissedarları, iş ortakları, hizmet 
aldığı şirketler ile yetkili kamu kurum ve kuruluşlarına ve randevu oluşturma talebinde bulunduğunuz ilgili uzmana 
aktarılabilecektir.
</p>

<p style="text-align: justify; margin-bottom: 15px;">
Kişisel sağlık verilerinizi çağrı merkezi ile görüşmeniz sırasında paylaşmamanızı rica ederiz.Şirketimiz aracılığıyla 
randevu oluşturma talebiniz kapsamında çağrı merkezi aracılığıyla edilen kişisel verileriniz, Şirket ile aranızda 
kurulabilecek hukuki ilişkinin devamı için kişisel verilerinizin işlenmesinin gerekli olması, randevu oluşturulmasına 
ilişkin hakkınızın tesisi, kullanılması veya korunması için veri işlemenin zorunlu olması hukuki sebepleri ile telefon 
yoluyla otomatik olarak işlenmektedir.
</p>

<p style="text-align: justify; margin-bottom: 15px;">
Kanunun "İlgili kişinin haklarını düzenleyen" 11. maddesi kapsamındaki taleplerinizi, "Veri Sorumlusuna Başvuru Usul 
ve Esasları Hakkında Tebliğ"e göre <strong>Doktorumol.com.tr'nin Şirket mailine info@doktorumol.com.tr'ye 
iletebilirsiniz.</strong>
</p>

<div style="page-break-before: always;">

<h1 style="text-align: center; margin-top: 20px; margin-bottom: 25px; font-size: 18px; font-weight: bold;">
KİŞİSEL VERİLERE İLİŞKİN AYDINLATMA METNİ
</h1>

<p style="text-align: justify; margin-bottom: 15px;">
Doktorumol.com.tr ("<strong>doktorumol</strong>" veya "<strong>Şirket</strong>") olarak, işbu Aydınlatma Metni ile, Kişisel Verilerin Korunması 
Kanunu ("<strong>Kanun</strong>") ve Aydınlatma Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ 
kapsamında aydınlatma yükümlülüğümüzün yerine getirilmesi amaçlanmaktadır.
</p>

<p style="text-align: justify; margin-bottom: 15px;">
Bu kapsamda bilgi vermekle yükümlü olduğumuz konular aşağıdaki gibidir:
</p>

<h3 style="font-size: 14px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
1. Veri sorumlusunun ve varsa temsilcisinin kimliği
</h3>

<p style="text-align: justify; margin-bottom: 15px;">
Veri sorumlusu; doktorumol.com.tr'dir.
</p>

<h3 style="font-size: 14px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
2. Kişisel verilerin hangi amaçla işleneceği
</h3>

<p style="text-align: justify; margin-bottom: 15px;">
Ad, soyadı, telefon numarası, e-posta adresi, adres bilgileri, ödeme aracı bilgileri ve bunlarla sınırlı olmamak üzere 
varsa internet sitesi veya çağrı merkezi aracılığıyla iletmiş olduğunuz <strong>genel ve özel nitelikli kategorilerdeki 
kişisel verileriniz</strong>, internet sitesinde üyeliğinizin oluşturulması, Doktorumol üyeliği sebebiyle aldığınız hizmetlerin 
sunumu, alınan hizmet ile ilgili sizinle iletişime geçilmesi, müşteri ilişkilerinde sağlıklı ve uzun süreli etkileşim 
kurulması, <strong>onay vermeniz halinde</strong> tarafınıza ticari elektronik ileti gönderilmesi, talep ve şikayetlerinizin takibi ile 
ilerde oluşabilecek uyuşmazlık ve sorunların çözülmesi ve mevzuattan kaynaklanan zamanaşımı süresi doğrultusunda 
bu kişisel verilerinizin Doktorumol tarafından saklanması <strong>amacı ile</strong> işlenmektedir.
</p>

<p style="text-align: justify; margin-bottom: 15px;">
Ayrıca, internet sitemizi ziyaretiniz ve kullanımınız sırasında internet sayfası sunucusu tarafından sabit sürücününüze 
iletilen küçük metin dosyaları ("<strong>Çerezler</strong>") aracılığıyla elde edilen kullanılan tarayıcı, IP adresi, internet bağlantınız, 
site kullanımlarınız hakkındaki bilgiler, bilgisayarınızdaki işletim sistemi ve benzeri <strong>kategorilerdeki kişisel 
verileriniz</strong>, internet sitesinin düzgün bir şekilde çalışabilmesi, ziyaret edilebilmesi ve özelliklerinden faydalanılması, 
internet sitesinde sayfalar arasında bilgileri taşıyabilmek ve bilgileri tekrardan girmek zorluluğunu ortadan 
kaldırmak <strong>amaçları ile</strong> işlenmektedir.
</p>

<h3 style="font-size: 14px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
3. Şirket tarafından işlenen kişisel verilerin kimlere ve hangi amaçla aktarılabileceği
</h3>

<p style="text-align: justify; margin-bottom: 15px;">
Kişisel verileriniz 2. maddede belirtilen amaçların yerine getirilebilmesi için Doktorumol hissedarları, iş ortakları, 
hizmet aldığı şirketler ile yetkili kamu kurum ve kuruluşlarına aktarılabilecektir.
</p>

<h3 style="font-size: 14px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
4. Kişisel veri toplamanın yöntemi ve hukuki sebebi
</h3>

<p style="text-align: justify; margin-bottom: 15px;">
Şirketimizin internet sitesi veya çağrı merkezi aracılığıyla, tamamen veya kısmen otomatik yollarla elde edilen kişisel 
verileriniz, kanunda açıkça öngörülmesi, Doktorumol ile aranızda kurulabilecek hukuki ilişkinin devamı için kişisel 
verilerinizin işlenmesinin gerekli olması, iletişim hakkının tesisi, kullanılması veya korunması için veri işlemenin 
zorunlu olması ve açık rızanız <strong>hukuki sebepleri</strong> ile toplanmaktadır.
</p>

<h3 style="font-size: 14px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
5. Kişisel verileriniz ile ilgili Kanun kapsamındaki haklarınız aşağıdaki şekildedir:
</h3>

<p style="text-align: justify; margin-bottom: 8px;">
<strong>(a)</strong> Kişisel verilerinizin işlenip işlenmediğini öğrenme, <strong>(b)</strong> Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme, <strong>(c)</strong> 
Kişisel verilerinizin işlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme, <strong>(ç)</strong> Yurt içinde 
veya yurt dışında kişisel verilerin aktarıldığı üçüncü kişileri bilme, <strong>(d)</strong> Kişisel verilerinizin eksik veya yanlış işlenmiş 
olması halinde bunların düzeltilmesini isteme, <strong>(e)</strong> Kişisel verilerinizin işlenmesini gerektiren sebeplerin ortadan 
kalkması halinde kişisel verilerinizin silinmesini veya yok edilmesini isteme, <strong>(f)</strong> (d) ve (e) bentleri uyarınca yapılan 
işlemlerin, kişisel verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme, <strong>(g)</strong> İşlenen verilerin münhasıran otomatik
</p>

</div>
`;

      // Geçici div oluştur
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = distanceSalesContent;
      tempDiv.style.width = '190mm'; // A4 width minus margins
      tempDiv.style.maxWidth = '190mm';
      tempDiv.style.padding = '20mm';
      tempDiv.style.backgroundColor = 'white';
      tempDiv.style.fontFamily = 'Arial, sans-serif';
      tempDiv.style.fontSize = '11px';
      tempDiv.style.lineHeight = '1.5';
      tempDiv.style.color = '#000';
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.top = '0';
      tempDiv.style.wordWrap = 'break-word';
      tempDiv.style.pageBreakInside = 'avoid';
      
      // Add CSS for better page breaks
      const style = document.createElement('style');
      style.textContent = `
        h1, h2, h3, h4 { 
          page-break-after: avoid; 
          margin-bottom: 10px; 
          margin-top: 15px;
        }
        p { 
          page-break-inside: avoid; 
          margin-bottom: 8px; 
        }
        ul, ol { 
          page-break-inside: avoid; 
          margin-bottom: 10px; 
        }
        li { 
          margin-bottom: 3px; 
        }
        .customer-info { 
          page-break-inside: avoid; 
          margin-bottom: 20px; 
        }
      `;
      document.head.appendChild(style);
      document.body.appendChild(tempDiv);

      try {
        const canvas = await html2canvas(tempDiv, {
          scale: 1.5,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          logging: false,
          width: tempDiv.scrollWidth,
          height: tempDiv.scrollHeight
        });
        
        const imgData = canvas.toDataURL('image/jpeg', 0.85);
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        const pageWidth = 210;
        const pageHeight = 297;
        const margin = 10;
        const contentWidth = pageWidth - (margin * 2);
        const imgHeight = (canvas.height * contentWidth) / canvas.width;
        
        // Calculate page breaks more carefully
        const pageContentHeight = pageHeight - (margin * 2);
        let currentPosition = 0;
        let pageNumber = 0;

        while (currentPosition < imgHeight) {
          if (pageNumber > 0) {
            pdf.addPage();
          }
          
          const remainingHeight = imgHeight - currentPosition;
          const heightForThisPage = Math.min(pageContentHeight, remainingHeight);
          
          // Position for this page
          const yPosition = margin - currentPosition;
          
          pdf.addImage(imgData, 'JPEG', margin, yPosition, contentWidth, imgHeight);
          
          currentPosition += heightForThisPage;
          pageNumber++;
        }
        
        document.head.removeChild(style);
        pdf.save(`mesafeli-satis-${order.customer_name.replace(/\s+/g, '-')}-${order.id.slice(0, 8)}.pdf`);
        
        toast({
          title: "Başarılı",
          description: "Mesafeli satış sözleşmesi PDF'i indirildi",
          variant: "default",
        });
      } finally {
        document.body.removeChild(tempDiv);
      }
    } catch (error) {
      console.error('PDF generation error:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : 'No stack trace',
        order: {
          id: order.id,
          customer_name: order.customer_name,
          package_name: order.package_name
        }
      });
      toast({
        title: "Hata",
        description: `PDF oluşturulurken hata oluştu: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`,
        variant: "destructive",
      });
    }
  };

  // Mevcut siparişler için sözleşme indirme
  const handleDownloadContract = async (order: Order, contractType: 'pre_info' | 'distance_sales') => {
    if (contractType === 'pre_info') {
      await downloadPreInfoPDF(order);
    } else {
      await downloadDistanceSalesPDF(order);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "cancelled":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "pending":
      default:
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "approved":
      case "completed":
        return "default";
      case "cancelled":
        return "destructive";
      case "pending":
      default:
        return "secondary";
    }
  };

  useLiveRefresh(["orders", "order_notes"], () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["orders"] }),
    queryClient.invalidateQueries({ queryKey: ["order_stats"] }),
    queryClient.invalidateQueries({ queryKey: ["order_notes"] }),
  ]));

  // Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  // Filtreleme useMemo'da yapılıyor, burada direkt orders kullanılıyor
  const isGarantiOrder = (o: Order) => /garanti/i.test(o.payment_method || '') || /^GC|garanti/i.test((o as any).payment_transaction_id || '');
  const paymentKind = (o: Order) => isGarantiOrder(o) ? 'garanti' : o.payment_method === 'credit_card' ? 'credit_card' : 'bank_transfer';
  const paymentLabel = (o: Order) => ({ garanti: 'Garanti BBVA', credit_card: 'Kredi Kartı', bank_transfer: 'Banka Havalesi' } as const)[paymentKind(o)];
  const needsInvoice = (o: Order) => ['approved', 'completed'].includes(o.status) && !o.invoice_number;
  const invoicePendingCount = orders.filter(needsInvoice).length;
  const filteredOrders = orders.filter((o) => (paymentChip === 'all' || paymentKind(o) === paymentChip) && (quickChip !== 'invoice' || needsInvoice(o)));
  const pct = (n?: number) => { const t = Number(orderStats?.total_count ?? 0); return t ? Math.round((Number(n ?? 0) / t) * 100) : 0; };
  const initials = (name: string) => (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toLocaleUpperCase('tr-TR');
  const exportOrdersCsv = (list: Order[]) => {
    const head = ['Durum', 'Ay', 'Ad Soyad', 'E-posta', 'Telefon', 'Adres', 'Şehir', 'Paket', 'Paket kodu', 'Tutar', 'Ödeme yöntemi', 'TC Kimlik No', 'Tarih', 'Fatura no'];
    const rows = list.map(o => [o.status, o.subscription_month ?? '', o.customer_name, o.customer_email, o.customer_phone ?? '', o.customer_address ?? '', o.customer_city ?? '', orderPackageDisplayName(o.package_name, o.amount), o.package_type ?? '', o.amount, paymentLabel(o), o.customer_tc_no ?? '', format(new Date(o.created_at), 'dd.MM.yyyy HH:mm'), o.invoice_number ?? '']);
    const csv = [head, ...rows].map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = `siparisler-${format(new Date(), 'yyyy-MM-dd')}.csv`; a.click(); URL.revokeObjectURL(url);
  };


  return (
    <div className="om-page">
      <div className="om-inner">
        <AdminBackButton />
        {userProfile?.is_approved && ['admin', 'staff'].includes(userProfile.role) && <LegacyOrderReviewDialog />}
        
        <div className="om-top">
          <div>
            <div className="om-crumb">Satış &amp; Ödemeler / Sipariş Yönetimi</div>
            <h1 className="om-title">Siparişler</h1>
          </div>
          <div className="om-top-actions">
            <button type="button" className="om-btn-ghost" onClick={() => exportOrdersCsv(filteredOrders)}>
              <Download className="w-4 h-4" /> Dışa aktar
            </button>
            <Link to="/divan_paneli/orders/new" className="om-btn-primary">
              <Plus className="w-4 h-4" /> Yeni Sipariş
            </Link>
          </div>
        </div>

        {!isStaff && (
          <div className="om-kpis">
            <button type="button" aria-label="Tüm siparişleri göster" onClick={() => { setQuickChip('all'); setStatusFilter('all'); }} className="om-kpi om-kpi-blue om-kpi-click">
              <div className="om-kpi-ic"><Users className="w-5 h-5" /></div>
              <div className="om-kpi-label">Toplam sipariş</div>
              <div className="om-kpi-val">{Number(orderStats?.total_count ?? 0).toLocaleString('tr-TR')}</div>
              <span className="om-kpi-tag">Tüm zamanlar</span>
            </button>
            <button type="button" aria-label="Onaylanan siparişleri göster" onClick={() => { setQuickChip('all'); setStatusFilter('approved'); }} className="om-kpi om-kpi-click">
              <div className="om-kpi-ic om-ic-green"><CheckCircle className="w-5 h-5" /></div>
              <div className="om-kpi-label">Onaylanan</div>
              <div className="om-kpi-val">{Number(orderStats?.approved_count ?? 0).toLocaleString('tr-TR')}</div>
              <span className="om-kpi-tag om-tag-green">%{pct(orderStats?.approved_count)}</span>
            </button>
            <button type="button" aria-label="Bekleyen siparişleri göster" onClick={() => { setQuickChip('all'); setStatusFilter('pending'); }} className="om-kpi om-kpi-click">
              <div className="om-kpi-ic om-ic-peach"><Clock className="w-5 h-5" /></div>
              <div className="om-kpi-label">Bekleyen</div>
              <div className="om-kpi-val">{Number(orderStats?.pending_count ?? 0).toLocaleString('tr-TR')}</div>
              <span className="om-kpi-tag om-tag-peach">%{pct(orderStats?.pending_count)}</span>
            </button>
            <button type="button" aria-label="Bekleyen tutardaki siparişleri göster" onClick={() => { setQuickChip('all'); setStatusFilter('pending'); }} className="om-kpi om-kpi-click">
              <div className="om-kpi-ic om-ic-purple"><DollarSign className="w-5 h-5" /></div>
              <div className="om-kpi-label">Bekleyen tutar</div>
              <div className="om-kpi-val">{Number(orderStats?.pending_amount ?? 0).toLocaleString('tr-TR')} ₺</div>
              <span className="om-kpi-tag om-tag-purple">{Number(orderStats?.pending_count ?? 0).toLocaleString('tr-TR')} siparişte</span>
            </button>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <div className="om-toolbar">
            <TabsList className="om-seg">
              <TabsTrigger value="orders" className="om-seg-btn">
                Siparişler <span className="om-seg-badge">{orderStats?.total_count ?? totalOrders}</span>
              </TabsTrigger>
              {!isStaff && (
                <TabsTrigger value="trash" className="om-seg-btn">
                  Çöp Kutusu <span className="om-seg-badge">{deletedOrders?.length ?? 0}</span>
                </TabsTrigger>
              )}
            </TabsList>
            <div className="om-search">
              <Search className="om-search-ic" />
              <Input
                placeholder="İsim, e-posta, telefon veya fatura no ile ara..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="om-search-input"
              />
              {isSearchLoadingAllResults && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent" />
                </div>
              )}
            </div>
            {activeTab === "orders" && (
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); if (quickChip === 'invoice') setQuickChip('all'); }}>
                <SelectTrigger className="om-select">
                  <Filter className="w-4 h-4 mr-2 text-gray-500" />
                  <SelectValue placeholder="Durum filtrele" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Durumlar</SelectItem>
                  <SelectItem value="pending">Bekleyen</SelectItem>
                  <SelectItem value="approved">Onaylanan</SelectItem>
                  <SelectItem value="completed">Tamamlanan</SelectItem>
                  <SelectItem value="cancelled">İptal Edilen</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
          {activeTab === "orders" && (
            <div className="om-chips">
              {([
                ['all', 'Tümü', orderStats?.total_count],
                ['approved', 'Onaylanan', orderStats?.approved_count],
                ['pending', 'Bekleyen', orderStats?.pending_count],
              ] as const).map(([key, label, count]) => {
                const active = quickChip !== 'invoice' && statusFilter === key;
                return (
                  <button key={key} type="button" className={`om-chip ${active ? 'is-active' : ''}`} onClick={() => {
                    setQuickChip('all'); setStatusFilter(key);
                  }}>
                    {label}{count != null && <span className="om-chip-n">{count}</span>}
                  </button>
                );
              })}
              {([['bank_transfer', 'Banka Havalesi', <Landmark className="w-3.5 h-3.5" />], ['credit_card', 'Kredi Kartı', <CreditCard className="w-3.5 h-3.5" />]] as const).map(([key, label, icon]) => (
                <button key={key} type="button" className={`om-chip om-chip-pay ${paymentChip === key ? 'is-active' : ''}`} onClick={() => setPaymentChip(paymentChip === key ? 'all' : key)}>
                  {icon}{label}
                </button>
              ))}
            </div>
          )}

        <TabsContent value="orders" className="space-y-6">
          {!isStaff && selectedOrderIds.length > 0 && (
            <div className="om-bulk" role="region" aria-label="Toplu işlemler">
              <span className="om-bulk-count">{selectedOrderIds.length} sipariş seçildi</span>
              <button type="button" className="om-bulk-btn" onClick={() => exportOrdersCsv(filteredOrders.filter(o => selectedOrderIds.includes(o.id)))}>
                <Download className="w-4 h-4" /><span>Dışa aktar</span>
              </button>
              <button type="button" className="om-bulk-btn om-bulk-danger" onClick={handleBulkSoftDelete} disabled={bulkSoftDeleteMutation.isPending}>
                <Trash2 className="w-4 h-4" /><span className="om-hide-xs">Çöp kutusuna taşı</span>
              </button>
              <button type="button" className="om-bulk-x" aria-label="Seçimi kapat" onClick={() => { setSelectedOrderIds([]); setSelectAll(false); }}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <Card className="om-listwrap">
            <CardHeader className="om-listhead">
              <CardTitle className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <span className="om-h2">Sipariş listesi</span>
                  <span className="om-count">{filteredOrders.length}</span>
                </div>
                <span className="om-muted">Son güncelleme: az önce</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isOrdersLoading && !hasLoadedActiveOrders ? (
                <div className="flex justify-center py-12">
                  <div className="flex items-center gap-3">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-200 border-t-blue-600"></div>
                    <span className="text-gray-600 font-medium">Yükleniyor...</span>
                  </div>
                </div>
              ) : ordersError && !hasLoadedActiveOrders ? (
                <div className="text-center py-12">
                  <div className="inline-block rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive">
                    Hata: {ordersError.message}
                  </div>
                </div>
              ) : (
                <div className="w-full space-y-4">
                  {ordersError && hasLoadedActiveOrders && (
                    <div className="px-6 pt-6">
                      <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
                        <span>Arama sırasında bazı kayıtlar yüklenemedi, bulunan siparişler gösteriliyor.</span>
                        {hasNextPage && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchNextPage()}
                            disabled={isFetchingNextPage}
                          >
                            {isFetchingNextPage ? "Yeniden deneniyor..." : "Tekrar Dene"}
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                  {filteredOrders && filteredOrders.length > 0 ? (
                    <div className="om-grid">
                      {filteredOrders.map((order) => (
                        <Card key={order.id} className={`om-card ${selectedOrderIds.includes(order.id) ? "is-selected" : ""}`}>
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                {!isStaff && (
                                  <Checkbox
                                    checked={selectedOrderIds.includes(order.id)}
                                    onCheckedChange={(checked) => handleSelectOrder(order.id, !!checked)}
                                  />
                                )}
                                <Badge variant="outline" className={`om-status om-st-${order.status}`}>
                                  {getStatusIcon(order.status)}
                                  {order.status === 'pending' ? 'Bekleyen' : 
                                   order.status === 'approved' ? 'Onaylanan' :
                                   order.status === 'completed' ? 'Tamamlanan' : 'İptal'}
                                </Badge>
                                {order.status === 'pending' && manualApprovals.data?.has(order.id) && <Badge variant="secondary">Manuel onaylı · Ödeme bekliyor</Badge>}
                                {order.payment_status === 'failed' && (
                                  <Badge variant="destructive" className="flex items-center gap-1 font-medium text-xs bg-red-600">
                                    <XCircle className="w-3 h-3" />
                                    Ödeme Başarısız
                                  </Badge>
                                )}
                              </div>
                              {order.subscription_month ? (
                                <span className="om-month">{order.subscription_month}. Ay</span>
                              ) : (
                                <Badge variant="secondary" className="font-medium text-xs">İlk</Badge>
                              )}
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            {/* Customer Info */}
                            <div className="om-cust">
                              <Avatar className="om-avatar">
                                <AvatarImage
                                  src={specialistPhotos?.get(order.customer_email?.trim().toLowerCase())}
                                  alt={`${order.customer_name} profil fotoğrafı`}
                                  className="object-cover"
                                />
                                <AvatarFallback className="rounded-[inherit] bg-transparent">{initials(order.customer_name)}</AvatarFallback>
                              </Avatar>
                              <div className="min-w-0">
                                <div className="om-name">{order.customer_name}</div>
                                <div className="om-sub"><Mail className="w-3 h-3" />{order.customer_email}</div>
                                <div className="om-sub"><Phone className="w-3 h-3" />{order.customer_phone || 'Telefon belirtilmemiş'}</div>
                              </div>
                            </div>

                            {/* Address Info */}
                            {order.customer_address && (
                              <div className="om-addr">
                                <MapPin className="om-addr-ic" />
                                <div className="min-w-0">
                                  <div className="text-sm text-gray-700">{order.customer_address}</div>
                                  {order.customer_city && (
                                    <div className="text-sm font-semibold text-gray-900 mt-0.5">{order.customer_city}</div>
                                  )}
                                </div>
                              </div>
                            )}

                            {(() => {
                              const partnerInfo = getPartnerInfo(order);
                              if (!partnerInfo) return null;
                              return (
                                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
                                  <span className="text-xs font-bold text-amber-700 uppercase tracking-wide">İşbirliği Kaydı</span>
                                  <span className="text-sm font-semibold text-amber-900">{partnerInfo.name}</span>
                                  {partnerInfo.code && (
                                    <span className="text-xs text-amber-700 font-mono bg-amber-100 px-2 py-0.5 rounded">{partnerInfo.code}</span>
                                  )}
                                </div>
                              );
                            })()}

                            {/* Package & Payment Info */}
                            <div className="space-y-2">
                              <div className="om-pkg">
                                <div className="om-pkg-ic"><Package className="w-5 h-5" /></div>
                                <div className="min-w-0 flex-1">
                                  <div className="font-semibold text-gray-900 truncate">{orderPackageDisplayName(order.package_name, order.amount)}</div>
                                  <div className="text-xs text-muted-foreground truncate">{order.package_type}</div>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="om-amount">{order.amount.toLocaleString('tr-TR')} ₺</div>
                                  <div className="om-pay">
                                    {paymentKind(order) === 'bank_transfer' ? <Landmark className="w-3 h-3" /> : <CreditCard className="w-3 h-3" />}
                                    {paymentLabel(order)}
                                  </div>
                                </div>
                              </div>
                              {getSubscriptionPriceAction(order) && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="w-full text-xs"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (getSubscriptionPriceAction(order) === 'order') {
                                      setEditingOrder({ ...order, amount: calculateTefeTufeAmount(Number(order.amount) || 0) });
                                      return;
                                    }
                                    setUpgradeOrder(order);
                                    setUpgradeAmount(String(calculateTefeTufeAmount(Number(order.amount) || 0)));
                                    setUpgradePeriod('NEXT_PERIOD');
                                  }}
                                >
                                  <DollarSign className="w-3.5 h-3.5 mr-1" />
                                  Abonelik Tutarını Güncelle (TEFE-TÜFE)
                                </Button>
                              )}
                            </div>


                            {/* TC & Date Info */}
                            <div className="om-info">
                              <div>
                                <div className="text-xs text-gray-500">TC Kimlik No</div>
                                <div className="text-gray-700">{order.customer_tc_no || 'Belirtilmemiş'}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-xs text-gray-500">Sipariş tarihi</div>
                                <div className="font-medium text-gray-900">
                                  {format(new Date(order.created_at), "dd MMM yyyy", { locale: tr })}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {format(new Date(order.created_at), "HH:mm", { locale: tr })}
                                </div>
                              </div>
                            </div>

                            {/* SMS Status Indicators */}
                            {(() => {
                              const smsStatuses = getOrderSmsStatus(order.id);
                              const pendingSms = smsStatuses.filter((s: any) => s.status === 'pending');
                              const sentSms = smsStatuses.filter((s: any) => s.status === 'sent');
                              return (
                                <>
                                  {pendingSms.length > 0 && (
                                    <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 px-2.5 py-1 rounded-md text-xs font-medium border border-amber-200">
                                      <Timer className="w-3.5 h-3.5" />
                                      SMS Planlandı ({format(new Date(pendingSms[0].scheduled_at), "dd.MM HH:mm", { locale: tr })})
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          if (confirm('Bu planlanmış SMS\'i iptal etmek istediğinize emin misiniz?')) {
                                            cancelScheduledSmsMutation.mutate(pendingSms[0].id);
                                          }
                                        }}
                                        className="ml-1 p-0.5 hover:bg-amber-200 rounded transition-colors"
                                        title="SMS'i İptal Et"
                                        disabled={cancelScheduledSmsMutation.isPending}
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  )}
                                  {sentSms.length > 0 && (
                                    <div className="flex items-center gap-1.5 bg-green-50 text-green-700 px-2.5 py-1 rounded-md text-xs font-medium border border-green-200">
                                      <CheckCheck className="w-3.5 h-3.5" />
                                      SMS Gönderildi
                                    </div>
                                  )}
                                </>
                              );
                            })()}

                            {/* Order Notes */}
                            {(() => {
                              const notes = getOrderNotes(order.id);
                              return notes.length > 0 ? (
                                <div className="w-full space-y-1">
                                  {notes.slice(0, 2).map((n: any) => (
                                    <div key={n.id} className="om-note">
                                      <StickyNote className="w-3 h-3 mt-0.5 shrink-0" />
                                      <div>
                                        <span className="font-medium">{n.created_by}:</span> {n.note}
                                        <span className="text-yellow-600 ml-1">({format(new Date(n.created_at), "dd.MM", { locale: tr })})</span>
                                      </div>
                                    </div>
                                  ))}
                                  {notes.length > 2 && (
                                    <span className="text-xs text-yellow-600">+{notes.length - 2} not daha</span>
                                  )}
                                </div>
                              ) : null;
                            })()}

                            {/* Add Note */}
                            {addingNote === order.id ? (
                              <div className="w-full flex gap-1.5">
                                <Input
                                  placeholder="Kısa not..."
                                  value={noteInput[order.id] || ''}
                                  onChange={(e) => setNoteInput(prev => ({ ...prev, [order.id]: e.target.value }))}
                                  className="h-8 text-xs flex-1"
                                  maxLength={200}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && noteInput[order.id]?.trim()) {
                                      addNoteMutation.mutate({ orderId: order.id, note: noteInput[order.id].trim() });
                                    }
                                  }}
                                />
                                <Button size="sm" className="h-8 px-2 text-xs" onClick={() => {
                                  if (noteInput[order.id]?.trim()) addNoteMutation.mutate({ orderId: order.id, note: noteInput[order.id].trim() });
                                }} disabled={addNoteMutation.isPending}>
                                  ✓
                                </Button>
                                <Button size="sm" variant="ghost" className="h-8 px-2 text-xs" onClick={() => setAddingNote(null)}>✕</Button>
                              </div>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setAddingNote(order.id)}
                                className="om-addnote"
                              >
                                <Plus className="w-3 h-3 mr-1" />
                                Not ekle
                              </Button>
                            )}

                            {/* Action Buttons */}
                            <div className="om-invoice">
                              {order.invoice_sent && (
                                <span className={order.invoice_number ? 'om-inv-ok' : 'om-inv-wait'}>
                                  {order.invoice_number ? `Fatura: ${order.invoice_number}` : 'Fatura teyidi bekleniyor'}
                                </span>
                              )}
                              {userProfile?.role === 'admin' && ['approved', 'completed'].includes(order.status) && order.invoice_sent && (
                                <Button variant="outline" size="sm" onClick={() => setReconciliationOrderId(order.id)} className="gap-1 text-xs">
                                  <Receipt className="h-3 w-3" />Fatura mutabakatı
                                </Button>
                              )}
                              {reconciliationOrderId === order.id && <InvoiceReconciliationDialog orderId={reconciliationOrderId} onClose={() => setReconciliationOrderId(null)} />}
                            </div>
                            <div className="om-actions">
                              
                              {!isStaff && (
                                <>
                                  {/* BirFatura Invoice Button - only for approved orders */}
                                  {(order.status === 'approved') && !order.invoice_sent && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleCreateInvoice(order.id)}
                                      disabled={createInvoiceMutation.isPending}
                                      className="flex items-center gap-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200 text-xs flex-1"
                                    >
                                      <Receipt className="w-3 h-3" />
                                      {createInvoiceMutation.isPending ? 'Sıraya alınıyor...' : 'Fatura aktarımı'}
                                    </Button>
                                  )}
                                  
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCopyOrder(order)}
                                    disabled={copyOrderMutation.isPending}
                                    title="Kopyala" aria-label="Kopyala"
                                    className="om-act om-act-blue"
                                  >
                                    <Copy className="w-4 h-4" />
                                  </Button>
                                  
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setEmailOrder(order)}
                                    title="Mail Gönder" aria-label="Mail Gönder"
                                    className="om-act om-act-peach"
                                  >
                                    <Mail className="w-4 h-4" />
                                  </Button>
                                  
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setSmsOrder(order);
                                      setSmsTemplate('havale');
                                      setSmsScheduleDate("");
                                      setSmsScheduleTime("");
                                      setSmsMessage(`Sayın ${order.customer_name},

Aylık ödemeniz bulunmaktadır. En kısa sürede ödemenizi tamamlamanızı rica ederiz.

DOKTORUM OL BİLGİ VE TEKNOLOJİ HİZMETLERİ

IBAN: TR95 0004 6007 2188 8000 3848 15`);
                                    }}
                                    disabled={!order.customer_phone}
                                    title="SMS Gönder" aria-label="SMS Gönder"
                                    className="om-act om-act-green"
                                  >
                                    <MessageSquare className="w-4 h-4" />
                                  </Button>
                                  
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCallCustomer(order)}
                                    disabled={!order.customer_phone || callingOrder === order.id}
                                    title={callingOrder === order.id ? 'Aranıyor...' : 'Ara'} aria-label="Ara"
                                    className="om-act om-act-purple"
                                  >
                                    <PhoneCall className={`w-4 h-4 ${callingOrder === order.id ? 'animate-pulse' : ''}`} />
                                  </Button>
                                  
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedOrder(order);
                                      setEditingOrder(order);
                                    }}
                                    className="om-edit"
                                  >
                                    Düzenle
                                  </Button>
                                </>
                              )}
                              
                              {/* Empty space for staff - no message */}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : ordersError && hasLoadedActiveOrders ? (
                    <div className="text-center py-12">
                      <div className="inline-block rounded-lg border border-border bg-muted/40 p-6 text-muted-foreground">
                        <Calendar className="mx-auto mb-4 h-12 w-12 opacity-60" />
                        <div className="mb-2 text-lg font-medium">Arama tamamlanamadı</div>
                        <div className="mb-4 text-sm">Bazı kayıtlar yüklenemediği için aradığınız sipariş henüz görünmüyor olabilir.</div>
                        {hasNextPage && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchNextPage()}
                            disabled={isFetchingNextPage}
                          >
                            {isFetchingNextPage ? "Yükleniyor..." : "Yeniden Dene"}
                          </Button>
                        )}
                      </div>
                    </div>
                  ) : isSearchLoadingAllResults ? (
                    <div className="flex justify-center py-12">
                      <div className="flex items-center gap-3">
                        <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-200 border-t-blue-600"></div>
                        <span className="text-gray-600 font-medium">Arama sonuçları yükleniyor...</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="p-6 bg-gray-50 text-gray-600 rounded-lg border-2 border-dashed border-gray-200 inline-block">
                        <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                        <div className="text-lg font-medium mb-2">Sipariş bulunamadı</div>
                        <div className="text-sm">Arama kriterlerinize uygun sipariş bulunmuyor.</div>
                      </div>
                    </div>
                  )}
                  
                  {/* Infinite scroll observer */}
                  {!isSearchMode && hasNextPage && (
                    <div ref={observerTarget} className="flex justify-center py-8">
                      {isFetchingNextPage && (
                        <div className="flex items-center gap-3">
                          <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-200 border-t-blue-600"></div>
                          <span className="text-gray-600 font-medium">Daha fazla yükleniyor...</span>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Loaded all message */}
                  {!hasNextPage && filteredOrders && filteredOrders.length > 0 && (
                    <div className="text-center py-6">
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 rounded-full border border-gray-200">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">Tüm siparişler yüklendi ({totalOrders})</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Edit Order Dialog */}
          <Dialog open={!!editingOrder} onOpenChange={(open) => !open && handleCancelEdit()}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Sipariş Düzenle</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                {editingOrder && (
                  <>
                    <div>
                      <Label htmlFor="customer_name">Müşteri Adı</Label>
                      <Input
                        type="text"
                        id="customer_name"
                        value={editingOrder.customer_name}
                        onChange={(e) => handleUpdateOrder(e, "customer_name")}
                      />
                    </div>
                    <div>
                      <Label htmlFor="customer_email">Müşteri Email</Label>
                      <Input
                        type="email"
                        id="customer_email"
                        value={editingOrder.customer_email}
                        onChange={(e) => handleUpdateOrder(e, "customer_email")}
                      />
                    </div>
                    <div>
                      <Label htmlFor="package_name">Paket Adı</Label>
                      <Input
                        type="text"
                        id="package_name"
                        value={editingOrder.package_name}
                        onChange={(e) => handleUpdateOrder(e, "package_name")}
                      />
                    </div>
                    <div>
                      <Label htmlFor="amount">Tutar</Label>
                      <Input
                        type="number"
                        id="amount"
                        value={editingOrder.amount}
                        onChange={(e) => handleUpdateOrder(e, "amount")}
                      />
                    </div>
                    <div>
                      <Label htmlFor="status">Durum</Label>
                      <Select
                        value={editingOrder.status}
                        onValueChange={(value) =>
                          setEditingOrder({ ...editingOrder, status: value as "pending" | "completed" | "cancelled" | "approved" })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={editingOrder.status} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Beklemede</SelectItem>
                          <SelectItem value="approved">Onaylandı</SelectItem>
                          <SelectItem value="completed">Tamamlandı</SelectItem>
                          <SelectItem value="cancelled">İptal Edildi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="customer_phone">Telefon</Label>
                      <Input
                        type="text"
                        id="customer_phone"
                        value={editingOrder.customer_phone || ''}
                        onChange={(e) => handleUpdateOrder(e, "customer_phone")}
                        placeholder="Telefon numarasını girin"
                      />
                    </div>
                    <div>
                      <Label htmlFor="customer_tc_no">TC Kimlik No</Label>
                      <Input
                        type="text"
                        id="customer_tc_no"
                        value={editingOrder.customer_tc_no || ''}
                        onChange={(e) => handleUpdateOrder(e, "customer_tc_no")}
                        placeholder="TC Kimlik numarasını girin"
                      />
                    </div>
                    <div>
                      <Label htmlFor="payment_method">Ödeme Yöntemi</Label>
                      <Select
                        value={editingOrder.payment_method}
                        onValueChange={(value) =>
                          setEditingOrder({ ...editingOrder, payment_method: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Ödeme yöntemi seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="credit_card">Kredi Kartı</SelectItem>
                          <SelectItem value="banka_havalesi">Banka Havalesi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="subscription_month">Sipariş Ayı</Label>
                      <Input
                        type="number"
                        id="subscription_month"
                        value={editingOrder.subscription_month || 1}
                        onChange={(e) => handleUpdateOrder(e, "subscription_month")}
                        min="1"
                      />
                    </div>
                    <div className="flex justify-end gap-2 md:col-span-2 pt-4">
                      <Button variant="ghost" onClick={handleCancelEdit}>
                        İptal
                      </Button>
                      <Button onClick={handleSaveOrder}>Kaydet</Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          handleSoftDeleteOrder(editingOrder.id);
                          setEditingOrder(null);
                        }}
                        disabled={softDeleteOrderMutation.isPending}
                      >
                        {softDeleteOrderMutation.isPending ? "Siliniyor..." : "Sil"}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="trash" className="space-y-6">
          {/* Bulk Actions for Trash */}
          {selectedOrderIds.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {selectedOrderIds.length} sipariş seçildi
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleBulkRestore}
                      disabled={bulkRestoreMutation.isPending}
                      className="flex items-center gap-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Toplu Geri Getir
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (confirm(`${selectedOrderIds.length} siparişi kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz!`)) {
                          bulkPermanentDeleteMutation.mutate(selectedOrderIds);
                        }
                      }}
                      disabled={bulkPermanentDeleteMutation.isPending}
                      className="flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Toplu Kalıcı Sil
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trash2 className="w-5 h-5" />
                Silinmiş Siparişler ({deletedOrders?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isDeletedOrdersLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </div>
              ) : deletedOrdersError ? (
                <div className="text-center py-8 text-red-600">
                  Hata: {deletedOrdersError.message}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">
                          <Checkbox
                            checked={selectAll}
                            onCheckedChange={() => handleSelectAll(deletedOrders || [])}
                          />
                        </TableHead>
                        <TableHead>Müşteri</TableHead>
                        <TableHead>Paket</TableHead>
                        <TableHead>Tutar</TableHead>
                        <TableHead>Silinme Tarihi</TableHead>
                        <TableHead className="text-right">İşlemler</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {deletedOrders?.map((order) => (
                        <TableRow key={order.id} className="hover:bg-gray-50">
                          <TableCell>
                            <Checkbox
                              checked={selectedOrderIds.includes(order.id)}
                              onCheckedChange={(checked) => handleSelectOrder(order.id, !!checked)}
                            />
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{order.customer_name}</div>
                              <div className="text-sm text-gray-500">{order.customer_email}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{orderPackageDisplayName(order.package_name, order.amount)}</div>
                          </TableCell>
                          <TableCell>
                            <div className="font-semibold">{order.amount.toLocaleString('tr-TR')} ₺</div>
                          </TableCell>
                          <TableCell>
                            {order.deleted_at && format(new Date(order.deleted_at), "dd MMM yyyy", { locale: tr })}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => restoreOrderMutation.mutate(order.id)}
                                disabled={restoreOrderMutation.isPending}
                                className="flex items-center gap-1"
                              >
                                <RotateCcw className="w-3 h-3" />
                                Geri Getir
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => permanentDeleteOrderMutation.mutate(order.id)}
                                disabled={permanentDeleteOrderMutation.isPending}
                              >
                                Kalıcı Sil
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>

      {/* Abonelik Tutarı Güncelleme (TEFE-TÜFE) Dialog */}
      <Dialog open={!!upgradeOrder} onOpenChange={(open) => !open && setUpgradeOrder(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Abonelik Tutarını Güncelle</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              {upgradeOrder?.customer_name} — mevcut tutar {Number(upgradeOrder?.amount || 0).toLocaleString('tr-TR')} ₺.
              İyzico aboneliği yeni plana taşınır, müşterinin kart bilgisini yeniden girmesi gerekmez.
            </div>
            <div className="space-y-2">
              <Label htmlFor="upgradeAmount">Yeni Aylık Tutar (KDV dahil ₺)</Label>
              <Input
                id="upgradeAmount"
                value={upgradeAmount}
                onChange={(e) => setUpgradeAmount(e.target.value)}
                placeholder="3889.01"
              />
            </div>
            <div className="space-y-2">
              <Label>Geçerlilik</Label>
              <Select value={upgradePeriod} onValueChange={(v) => setUpgradePeriod(v as 'NOW' | 'NEXT_PERIOD')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NOW">Hemen (bu dönemden itibaren)</SelectItem>
                  <SelectItem value="NEXT_PERIOD">Sonraki dönemden itibaren</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setUpgradeOrder(null)} disabled={isUpgrading}>
                Vazgeç
              </Button>
              <Button onClick={handleSubscriptionUpgrade} disabled={isUpgrading}>
                {isUpgrading ? 'Güncelleniyor...' : 'Güncelle'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Send Order Email Dialog */}
      <SendOrderEmailDialog
        order={emailOrder}
        open={!!emailOrder}
        onOpenChange={(open) => !open && setEmailOrder(null)}
      />

      {/* SMS Gönder Dialog */}
      <Dialog open={!!smsOrder} onOpenChange={(open) => !open && setSmsOrder(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-teal-600" />
              SMS Gönder
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {smsOrder && (
              <>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-sm font-medium text-gray-900">{smsOrder.customer_name}</div>
                  <div className="text-sm text-gray-600">{smsOrder.customer_phone}</div>
                </div>

                {/* Template Seçimi */}
                <div className="space-y-2">
                  <Label>Mesaj Şablonu</Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={smsTemplate === 'havale' ? 'default' : 'outline'}
                      size="sm"
                      className={smsTemplate === 'havale' ? 'bg-teal-600 hover:bg-teal-700 flex-1' : 'flex-1'}
                      onClick={() => {
                        setSmsTemplate('havale');
                        setSmsMessage(getHavaleTemplate(smsOrder.customer_name));
                      }}
                    >
                      Havale / EFT
                    </Button>
                    <Button
                      type="button"
                      variant={smsTemplate === 'kart' ? 'default' : 'outline'}
                      size="sm"
                      className={smsTemplate === 'kart' ? 'bg-teal-600 hover:bg-teal-700 flex-1' : 'flex-1'}
                      onClick={() => {
                        setSmsTemplate('kart');
                        setSmsMessage(getKartTemplate(smsOrder.customer_name));
                      }}
                    >
                      Kredi Kartı
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sms-message">Mesaj</Label>
                  <Textarea
                    id="sms-message"
                    value={smsMessage}
                    onChange={(e) => setSmsMessage(e.target.value)}
                    rows={6}
                    placeholder="SMS mesajınızı yazın..."
                    className="resize-none"
                    maxLength={400}
                  />
                  <div className="text-xs text-muted-foreground text-right">
                    {smsMessage.length}/400 karakter
                  </div>
                </div>

                {/* Planlama */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    SMS Planla (opsiyonel)
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      type="date"
                      value={smsScheduleDate}
                      onChange={(e) => setSmsScheduleDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="flex-1"
                    />
                    <Input
                      type="time"
                      value={smsScheduleTime}
                      onChange={(e) => setSmsScheduleTime(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                  {smsScheduleDate && smsScheduleTime && (
                    <p className="text-xs text-blue-600">
                      📅 SMS {smsScheduleDate} tarihinde saat {smsScheduleTime}'da gönderilecek
                    </p>
                  )}
                </div>

                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setSmsOrder(null)}
                    disabled={isSendingSms}
                  >
                    İptal
                  </Button>
                  <Button
                    onClick={handleSendSms}
                    disabled={isSendingSms || !smsMessage.trim()}
                    className="bg-teal-600 hover:bg-teal-700"
                  >
                    {isSendingSms ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                        {smsScheduleDate && smsScheduleTime ? 'Planlanıyor...' : 'Gönderiliyor...'}
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        {smsScheduleDate && smsScheduleTime ? 'Planla' : 'Gönder'}
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
};

export default OrderManagement;
