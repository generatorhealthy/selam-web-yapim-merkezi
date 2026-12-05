// Sık kullanılanlar listesi role göre seçilir: yönetici ile personel farklı modüller görür.
export const ADMIN_FAVORITES = [
  "/divan_paneli/hedef",
  "/divan_paneli/alinan-kayitlar",
  "/divan_paneli/orders",
  "/divan_paneli/specialists",
  "/divan_paneli/contracts",
  "/divan_paneli/legal-proceedings",
  "/divan_paneli/uzman-basvurulari",
  "/divan_paneli/client-referrals",
  "/divan_paneli/meta-leads",
  "/divan_paneli/client-calendar",
];

export const STAFF_FAVORITES = [
  "/divan_paneli/uzman-basvurulari",
  "/divan_paneli/client-referrals",
  "/divan_paneli/client-calendar",
  "/divan_paneli/meta-leads",
  "/divan_paneli/quick-register",
  "/divan_paneli/alinan-kayitlar",
];

export const favoritesFor = (role: string | undefined | null): string[] =>
  role === "staff" ? STAFF_FAVORITES : ADMIN_FAVORITES;
