# Onaylı eski ödeme temizliği — 5 Aralık 2026

## Sonuç
Kullanıcının üç kararı kapsamında Aşama 1 uygulandı ve Garanti iade başlatma yolu kaldırıldı. Bu, güvenlik programının tamamlandığı veya Garanti ödeme güvenliğinin tüm bulgularının kapandığı anlamına gelmez.

## Yapılanlar
- İyzico'nun ödeme oluşturma, callback, kart değişimi, yükseltme, başarısız ödeme tekrarı ve otomatik onay işlevleri ile eski cayma bedeli kart tahsilatı: 8 Edge Function kaynakları aktif dizinden offline güvenlik arşivine taşındı ve canlı Supabase'den silindi.
- Dokuz bilinen eski adres (yukarıdaki sekiz + hoppa-subscription) canlı POST isteğinde 404 döndü. Hoppa silme aracı adresi silemedi; ayrıca HTTP kontrolü mevcut olmadığını doğruladı.
- Altı eski İyzico görev kaydı pasif: beşi bu işlem öncesinde aktifti. Görevler silinmedi; Garanti görevi değiştirilmedi.
- Eski İyzico yönetim sayfası/rotası, tutar yükseltme ve karttan cayma bedeli çekme düğmeleri kaldırıldı. Cayma bedeli kayıtları, mevcut hesaplama/borç/fesih işlemleri korunur.
- Web/mobil eski kart-değişimi query parametresi başarı bildirimi kaldırıldı. Garanti kart değişimi, kalan ay hesabı, Garanti satışları ve havale seçenekleri korunur.
- İyzico ortak kaynakları ve testleri offline arşive taşındı; aktif app/functions tarafından import edilmez.
- iyzico_settings, hoppa_subscriptions, hoppa_charges yazma izinleri anon/authenticated/service_role için kapatıldı. Yönetici okuması ve panel/saat kısıtlayıcı kuralları korundu. Eski settle_iyzico_payment RPC çalıştırılamaz; gövdesi de yan etkisiz ret verir.
- IYZICO_API_KEY, IYZICO_SECRET_KEY, IYZIPAY_URI silindi; son isim listesinde yoklar. Hoppa anahtarları önceki temizlikte kaldırılmıştı, bu turda isim listesinde yoktu. Hiçbir gizli değer okunmadı/raporlanmadı.
- Garanti iade eylemi istek şemasından/işleyicisinden kaldırıldı, panelde İade/Tam iade düğmeleri kaldırıldı. Ortak XML yardımcısı yalnız orderinq/orderhistoryinq kabul eder; refund/sales/void reddeder. Geçmiş iade göstergeleri ve banka sorguları korunur.
- Kalan tekrar sayısını yeniden açılan ödeme formunda korumak için mevcut abonelik sorgusuna total_payments alanı dahil edildi; arşiv eylemi tür kontrolü düzeltildi.

## Korunan veriler
Önce/sonra iyzico_settings 2 satır; hoppa_subscriptions 8 satır; hoppa_charges 0 satır. Bu migration sipariş, abonelik, fatura, sözleşme, hukuki kanıt veya geçmiş ödeme satırlarını güncellemedi/silmedi. Ön envanterde İyzico referanslı 266 onaylı ve 26 bekleyen sipariş görüldü; bunlar sağlayıcıda hâlâ tahsilat talimatı olduğunun kanıtı değildir.

## Doğrulama
- Yerel sentetik PostgreSQL: eski görev kapalı/Garanti görev korunmuş, 3 tarihsel fixture okunur, 36 tablo yazma denemesi reddedilmiş, panel gate korunmuş, 4 legacy RPC çağırıcısı reddedilmiş.
- 7 uygulama kural testi geçti: sipariş kaydı öncesi ödeme başlatılmaz, server onayı şart, ikinci yıl havale tutar düzenlemesi korunur, eski kart aboneliği yükseltilmez.
- 6 Garanti test: sahte hash, yalnız onaylı satışları sayma, refund/sales/void XML reddi, sorgu XML'leri ve refund isteğinin ağ/DB çağrısı olmadan 400 reddi.
- 5 kalan ay testi: 8. ay → 5 çekim; 2. ay → 11; 12. ay → 1; 13. ay → 12; geçersiz ay → 0.
- garanti-payment canlı dağıtıldı. Canlı refund isteği 400; availability Expert OS/Plus true.
- /aktif-odeme 1280 ve 390 genişliklerinde kart/havale seçenekleri görünür, taşma ve runtime hatası yok. Gerçek sipariş, mesaj, kart tahsilatı veya banka sorgusu testi yapılmadı.
- Son preview derleme kaydı build OK.

## Açık sınırlar ve sonraki işler
1. GitHub Secrets ve sağlayıcı panelindeki anahtar/webhook/otomatik tahsilat talimatlarını buradan okuyup iptal edemiyorum. Eski sağlayıcı talimatları kendi kendine devam edebilir; uygulama uç noktalarının kapanması bunları iptal etmez. Kullanıcı sağlayıcı panelinde doğrulamalı; kontrolsüz iptal/geçiş yapılmadı.
2. Tam canlı Edge Function listeleme yetkisi bu araç setinde yok; kaynak, DB fonksiyon/trigger/cron bağımlılıkları ve bilinen dokuz canlı adres kontrol edildi. Kaynak dışındaki farklı isimli legacy dağıtımların yokluğu genel envanterle ayrıca doğrulanmalı.
3. Gerçek admin/uzman oturumlu kabul bu harici Supabase projesinde oturum üretilemediğinden yapılamadı. Native mağaza paketi yeniden derlenip yayımlanmalı; yüklü eski mobil uygulama kodu bu değişiklikle kendiliğinden güncellenmez.
4. Garanti sipariş sahipliği/hash/tutar/atomik kesinleştirme iyileştirmeleri ayrı Aşama 2 kabulü/yayını gerektirir; bu tur yalnız iade yolunu kapatır. Gerçek Garanti ödeme veya BirFatura otomatik fatura uçtan uca testi yapılmadı.
5. 164 mevcut veritabanı danışman bildirimi bu migration öncesindendi; bu turda yeni bildirim oluşmadı, bunlar kapatılmış sayılmaz. Aşama 3–8 ayrı çalışma/onay kapsamıdır.
6. Hukuki sürüm ve imzalı metinler değiştirilmedi; arşiv belgelerde eski sağlayıcı adı kalabilir. Yeni alt işleyen metni ancak ayrı hukuk/yayın onayıyla güncellenir.
7. GARANTI_REFUND_PASSWORD saklı kaldı: onay yalnız iyzico/Hoppa anahtarlarını kapsıyordu. Artık uygulama bu şifreyi okumuyor; ayrı onayla silinebilir.
8. Web ekranlarının Hostinger yayını henüz doğrulanmadı; yayınlanmadan eski ekranların düğmeleri kaldırılmış uç noktalara gidebilir.

## Geri alma
Kaynaklar offline arşivde ve git geçmişinde korunur. Eski sağlayıcıları tekrar açmak otomatik geri alma değildir: kullanıcı tekrar onayı, yeni anahtarlar, güvenli dağıtım ve talimat mutabakatı gerekir. Bu işlemde para hareketi veya mali satır değişikliği olmadığı için veri geri yüklemesi gerekmez. Görevleri/izinleri eski geniş durumuna otomatik döndürmeyin. Garanti değişikliği gerektiğinde önce sadece mevcut sorgu/satış davranışını koruyan düzeltme yapılmalı; kaldırılan iade yolu açılmamalı.
