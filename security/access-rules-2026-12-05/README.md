# Kayıt ekleme güvenliği — aday paketler, canlı değil

## Kapsam ve kesin envanter
5 Aralık 2026 salt-okunur canlı kontrolünde, service_role'a özel kurallar hariç koşulsuz INSERT bulunan sekiz tablo:

| Tablo | Alan | Aday / durum |
|---|---|---|
| user_consent_logs | İzin beyanları | 01-consent.sql + capiConsent.ts |
| test_results | Sağlık testi sonuçları | Var olan health-live paketini kullan; ayrı belge/mobil kabul kapısı |
| registration_analytics | Kayıt istatistikleri | 03-analytics.sql + analyticsTransport.ts; web geçişi olmadan yayımlama |
| website_analytics | Ziyaret istatistikleri | Aynı capability paketi |
| specialist_applications | Uzman başvurusu | 02-applications.sql |
| career_applications | Kariyer başvurusu | 02-applications.sql |
| orders | Sipariş başlangıcı | 04-order-appointment-policies.sql; mevcut onay/fiyat trigger'ları korunur |
| appointments | Randevu başlangıcı | Aynı politika paketi; mevcut telefon/ön onay trigger'ları korunur |

Halka açık SELECT: blog_categories, blog_post_categories, test_questions. Bunlar bu yazma düzeltmesinin kapsamında kapatılmaz. Ekran görüntüsündeki dokuzuncu tablo mevcut rapor/kurallarla eşleştirilemedi; tahmin edilmedi.

## Paket 1 — izin kaydı ve reklam kanıtı
- Yeni doğrulanmış kayda aynı transaction içinde service-only receipt oluşturulur; etiket tek başına kanıt olmaz.
- Eski mobilin üç izin türü için INSERT korunur. Anonim kayıt `user_id=NULL`, `source=legacy_unverified`, doğrulanmamış metadata ile tutulur; kayıt kaybolmaz ama doğrulanmış hesap izni sayılmaz. Oturumlu kayıtta başka hesap reddedilir, e-posta sunucudan alınır.
- Reklam iznini ziyaretçi doğrudan yazamaz. Receipt olmadan CAPI gönderimi bekler. Geçmiş kayıtlar backfill edilmez.
- Geçmiş source=record_consent etiketleri yeni receipt sayılmaz. Mevcut gerçek reklam izinleri varsa kullanıcıdan yeniden doğrulanmış izin isteme etkisi doğabilir; yayın öncesi yalnız toplu sayımla değerlendirilmeli.
- 01 SQL ile helper değişimi ayrı canlı onaydan sonra birlikte yayımlanmalı. Helper tüketicileri: meta-capi-event, meta-ad-intelligence. Yeni receipt/grant/withdrawal gerçek onaylı akıştan okunmadan canlı kapanış yapılmaz.
- Bu paket tam mobil/kayıt hukuki geçişini tamamlamaz; anonim beyanlar hâlâ doğrulanmamıştır. Eski mobil INSERT tamamen kapatılmadığından ilgili uyarıyı sadece gizlemek amacıyla kapatma.

## Paket 2 — başvurular
- Uzman başvurusu `yeni`, kariyer başvurusu `new` başlar. Yönetim notu, ele alan kişi/durum alanları yalnız yetkili panel kullanıcısından gelebilir.
- Mevcut UPDATE/SELECT/DELETE ve bildirimler değişmez. Trigger yalnız yeni halka açık INSERT'lerde zamanı sunucuda belirler.
- Ayrı canlı onay gerekir. Yayın sonrası normal başvuru ve yetkili durum değişimi gerçek kullanımda doğrulanmalı.

## Paket 3 — istatistikler
- Raporlarda görünen session_id yetki değildir. Yeni 256-bit token sunucuda üretilir, yalnız SHA-256 saklanır; açma/güncelleme RPC'leri service-only'dir.
- Kayıt tamamlanması doğrulanmış hesap + ilgili capability gerektirir; client completed/user_id yazamaz.
- İstemci trafik/tıklama değerleri kimlik veya gerçek insan kanıtı değildir; bu paket bot trafik üretimini tamamen engellediğini iddia etmez.
- Eski doğrudan INSERT/UPDATE ve iki eski RPC, ancak yeni taşıma yolu/RegistrationAnalyticsTracker/AnalyticsTracker ve signup completion entegrasyonu aynı sürümde hazır olunca kapatılır. Yeni transport henüz deployed handler veya web import'u değildir.
- Metadata, UTM, click ve time raporlarının anlamı doğrulanmalı; eski oturumlara token backfill yapılmaz. Eski açık sekmeler yeni oturum açar; geçmiş raporlar silinmez.
- Bu grup web entegrasyonu ve ayrı canlı onay beklediği için henüz yayın-ready değildir.

## Paket 4 — sipariş/randevu
- İlk kayıt politikaları sunucu başlangıç durumlarına daraltıldı. Mevcut işlevler/tetikleyiciler/ödeme sağlayıcıları değişmez.
- baseline existing-guards.sql, salt-okunur canlı tanım kopyasıdır; yalnız sentetik fixture'da çalıştırılır. Canlıya tekrar uygulanmaz.
- Yerel testler fiyat/onay trigger'larıyla politika birleşimini test eder; telefon OTP/provider transport'u, Garanti gerçek callback'i, fatura, panel saatinin gerçek sunucu zamanı ve gerçek personel oturumu bu fixture ile doğrulanmış değildir.
- Ayrı canlı onay ve gerçek kullanım doğrulaması gerekir.

## Sağlık/test grubu
- Var olan security/health-live-2026-11-12 akışı yeniden test edilir; klinik skor/risk metni eklenmez, sonuç/izin tabloları yeniden yazılmaz.
- Yayın kapalıyken eski yolun açık kaldığı kabul edilir. Bu açık kapandı denmez.
- Exact belge hash onayı, hukuki yayın/dayanak kararı, gerçek eski/yeni mobil cihaz kabulü ve kullanıcı geçişi olmadan enabled=true veya doğrudan INSERT revoke uygulanmaz.

## Geri dönüş ve kabul
- Her SQL dosyası ayrı migration onayıyla uygulanır; öncesinde güncel tanımlar ve grant/politika kapsamı yeniden karşılaştırılır. Buradaki dosyalar supabase/migrations değildir, otomatik uygulanmaz.
- İzin helper'ı/RPC hatasında reklam gönderimi held kalır; eski yalnız etiket kontrolüne geri dönülmez. Receipt ve doğrulanmış deliller silinmez.
- Başvuru ve sipariş/randevu politikalarının önceki tanımlarına dönüş, mevcut BEFORE trigger'ları ve personel/panel kısıtlarını kaldırmaz. İzin korumaları kaldırılmaz.
- İstatistik geçişi sorunu ticari kaydı/ödemeyi engellememeli; collector durdurulup mevcut rapor okumaları sürdürülür. Açık yazma politikaları sessizce geri açılmaz; uyumluluk kararı ayrıca gerekir.
- Sağlık yayınında sorun varsa release kapatılır, sorular/veri toplama açılmaz; doğrulanmamış legacy sağlık yoluna otomatik dönüş yapılmaz.
- Sadece yerel test sonucu canlı/gerçek mobil kabul değildir. Canlı paket onayları ve işlem okuma doğrulaması olmadan bulgular fixed işaretlenmez.

## Yerel doğrulama komutları
PostgreSQL yalnız /tmp/access-rules-pg/socket, 55453 Unix soketinde ve listen_addresses='' ile çalışmalıdır. Testler ayrı rastgele veritabanı oluşturup siler, PG* credentials devralmaz.

```text
python3 security/access-rules-2026-12-05/validate.py
python3 security/access-rules-2026-12-05/validate_existing_health.py
bun test security/access-rules-2026-12-05/capiConsent.test.ts security/access-rules-2026-12-05/analyticsTransport.test.ts
```