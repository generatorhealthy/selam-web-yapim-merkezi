// 2027–2029 büyüme planı (Doktorum Ol strateji belgesi, 05.12.2026).
// Kapanış = açılış + yeni ücretli kayıt − kayıp; kayıp = açılış × %10 (0,5 yukarı yuvarlanır).
export const PLAN_TARGET = 1000;
export const PLAN_START = { month: "2026-12", closing: 100 };
export const PACKAGE_PRICE = 5000;
export const CHURN_RATE = 0.1;
export const STAFF = ["Fatih", "İrem", "Sema", "Songül"];

export function plannedNew(ym) {
  const [y, m] = ym.split("-").map(Number);
  if (y === 2027) return m <= 3 ? 40 : m <= 6 ? 55 : m <= 9 ? 70 : 85;
  if (y === 2028) return m <= 3 ? 100 : m <= 6 ? 115 : 130;
  if (y === 2029) return 130;
  return 0;
}

const nextMonth = (ym) => { const [y, m] = ym.split("-").map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; };
export const churnOf = (opening, rate = CHURN_RATE) => Math.floor(opening * rate + 0.5);

/** Ay ay plan satırları: {month, opening, new, loss, net, closing, revenue} */
export function buildPlan(newFor = plannedNew, start = PLAN_START, until = "2029-12") {
  const rows = []; let open = start.closing; let ym = start.month;
  while (ym !== until) {
    ym = nextMonth(ym);
    const n = newFor(ym); const loss = churnOf(open); const closing = open + n - loss;
    rows.push({ month: ym, opening: open, new: n, loss, net: n - loss, closing, revenue: closing * PACKAGE_PRICE });
    open = closing;
  }
  return rows;
}

export const PLAN = buildPlan();
export const SCENARIOS = {
  "35 kayıt/ay": buildPlan(() => 35),
  "40 kayıt/ay": buildPlan(() => 40),
  "Kademeli plan": PLAN,
};
export const targetMonth = (rows = PLAN, target = PLAN_TARGET) => rows.find((r) => r.closing >= target)?.month ?? null;

/** Live portfolio mix prices forecasts; missing amounts never fall back to the document's price. */
export function pricePlanFromPortfolio(rows, portfolio) {
  const revenue = Number(portfolio?.revenue);
  const matched = Number(portfolio?.matched);
  const average = Number.isFinite(revenue) && revenue > 0 && Number.isInteger(matched) && matched > 0
    ? revenue / matched : null;
  return { average, rows: rows.map((row) => ({ ...row, revenue: average === null ? null : row.closing * average })) };
}

/** Görüşme ihtiyacı: %15 dönüşüm, 22 iş günü. */
export const meetingsFor = (n, conv = 0.15) => ({ month: Math.round(n / conv), day: Math.round(n / conv / 22) });

export const TASKS = {
  "2027-01": "CRM’de aktif/ödeyen tanımını sabitle; kayıp nedenlerini kodla.",
  "2027-02": "Satış görüşme metnini ve teklif takibini standartlaştır.",
  "2027-03": "İlk 7 gün uzman aktivasyon akışını ölç; Nisan kapasitesini onayla.",
  "2027-04": "Ek satış kapasitesini devreye al; kanal bazlı CAC ölç.",
  "2027-05": "Ödeme hataları için otomatik takip ve yeniden tahsilat akışı kur.",
  "2027-06": "Kayıp nedenlerini incele; reklam bütçesini veriye göre düzenle.",
  "2027-07": "Satış kanalında kontrollü ölçekleme; çağrı kalitesi denetimi.",
  "2027-08": "Uzman başına yönlendirme ve randevu dönüşümünü raporla.",
  "2027-09": "Yeni ekip kapasitesini ve hizmet seviyesini test et.",
  "2027-10": "Yenileme yaklaşan uzmanlara 60/30 günlük takip başlat.",
  "2027-11": "Kârlı kanalları büyüt; verimsiz kampanyaları durdur.",
  "2027-12": "Yıllık kapanış: sözleşme, tahsilat ve portföy mutabakatı.",
  "2028-01": "100 kayıt kapasitesini doğrula; ekip rollerini netleştir.",
  "2028-02": "Destek taleplerinde çözüm süresi ve iş yükünü ölç.",
  "2028-03": "KVKK ve güvenlik aksiyonlarının kapanışını kontrol et.",
  "2028-04": "115 kayıt kapasitesini test et; ödeme başarısını izle.",
  "2028-05": "Müşteri segmentlerine göre kayıp ve kârlılık raporu hazırla.",
  "2028-06": "130 kayıt hedefi için satış ve operasyon kapasitesini onayla.",
  "2028-07": "130 kayıt kapasitesini aç; danışan talebini eş zamanlı büyüt.",
  "2028-08": "Yeni uzmanların 30 günlük aktivasyon sonuçlarını incele.",
  "2028-09": "Kanal bazında CAC geri ödeme süresini kontrol et.",
  "2028-10": "Kurucuya bağlı işleri süreç ve sorumlularla devret.",
  "2028-11": "Yenileme tahminini ve vadesi geçmiş ödemeleri kontrol et.",
  "2028-12": "Yıllık finansal kapanış; satışa hazırlık veri odası başlat.",
  "2029-01": "Kohort bazlı 3/6/12 aylık tutundurma analizini tamamla.",
  "2029-02": "Hedef portföyde hizmet kalitesi kapasitesini denetle.",
  "2029-03": "Fikri mülkiyet, kaynak kod ve üçüncü taraf lisanslarını listele.",
  "2029-04": "İşletme kârını kurucu ücreti ve tek seferlik giderlere göre düzelt.",
  "2029-05": "Potansiyel alıcı kategorilerini ve gizlilik sürecini belirle.",
  "2029-06": "Hedef portföyün altı aylık sürdürülebilirliğini değerlendir.",
  "2029-07": "Hedef portföyü koru; tahsilat ve müşteri kaybını haftalık izle.",
  "2029-08": "Kurucu olmadan operasyon testini yürüt ve sonuçlarını yaz.",
  "2029-09": "Bağımsız finansal ve hukuki incelemeye hazırlık yap.",
  "2029-10": "Satış dosyası için gelir kalitesi ve müşteri kohortlarını güncelle.",
  "2029-11": "Alıcı görüşmeleri için anonim şirket tanıtım dosyası hazırla.",
  "2029-12": "Yıl sonu: 6–12 aylık istikrarı değerlendir; satış kararı al.",
};

/** Liderlik sıralaması: tamamlanan kayıtları personel bazında sayar, çoktan aza. */
export function leaderboard(rows, staff = STAFF) {
  const c = Object.fromEntries(staff.map((s) => [s, 0]));
  for (const r of rows) if (r.status !== "draft" && r.staff_name in c) c[r.staff_name] += 1;
  return staff.map((name) => ({ name, count: c[name] })).sort((a, b) => b.count - a.count || staff.indexOf(a.name) - staff.indexOf(b.name));
}
