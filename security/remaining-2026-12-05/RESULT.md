# Kalan güvenlik işleri — ilk hazırlık sonucu

## Durum
**SMS ile uzman girişi paketi ayrı onayla canlıya uygulandı; blog temizliği ayrı onayla yayın kaynaklarına entegre edildi; bütün açıklar giderilmiş değildir.** Blogların yeni Hostinger yayını henüz doğrulanmadı; diğer canlı paketler için onay kuralı korunuyor.

### Blog paketinin entegrasyon doğrulaması
- `scripts/blog-html.mjs` / `blog-sanitizer.mjs`, gerçek `prerender-blog.mjs` akışına eklendi; eski regex temizleyici kaldırıldı. Tüm blog gövdeleri sayfalara yazılmadan önce gerçek DOMPurify ile 20'şer gruplarda temizlenir; hata halinde yayın durur ve tarayıcı kapanır.
- 5 tarayıcı testi, 43 içerikli gerçek Node adapter testi ve **gerçek prerender akışında 60 sentetik blog/75 URL üretim testi** geçti. Dış veri portları enjekte edildi; gerçek müşteri veya DB yazısı yok. Tikli başlık/açıklama, tablo ve H1→H2 koruması test edildi.
- 10 mevcut opening/deadline testi, 3 retained-release ve 3 verify-seo-release testi geçti. Sonuncunun test çıktısında “live acceptance” denmesi gerçek Hostinger kabulü değildir: test yerel sentetik HTTP fixture kullanır.
- Sandbox Node browser binary sürümü bulunmadığından yerel test wrapper'ı mevcut Python Chromium'a localhost CDP üzerinden bağlandı; CI mevcut browser kurulum adımını kullanır. GitHub/Hostinger yayını ve tüm gerçek sitemap URL kabulü henüz doğrulanmadı.

### Partner ek paketinin salt okunur bulgusu
`partner_commission_payments` yönetim politikası ve `link_partner_user` RPC'si hala staff kabul ediyor; önceki partners/partner_referrals düzeltmesi bu iki yolu kapsamamış. 11 sentetik PostgreSQL kontrolünden sonra ayrı onayla canlıya uygulandı; canlı politika admin-only, işlev admin+panel kapısı ve anonim çalıştırma kapalı olarak doğrulandı. Gerçek partner işlemi denenmedi. Admin yönetimi, partnerin yalnız kendi ödeme kaydını görmesi, panel/saat kuralları korunur.

### SMS paketinin canlı doğrulaması
- `issue_specialist_otp` / `consume_specialist_otp` migration'ı başarılı. Canlı metadata'da anon ve authenticated çalıştırma yetkisi false, service_role true; sabit search_path doğrulandı. otp_codes mevcut RLS/panel/saat kuralları değiştirilmedi.
- `specialist-otp` gerçek handler ve `otpSms.ts` birlikte dağıtıldı. 14 test artık canlı kaynak dosyalarını enjekte edilen portlarla çalıştırır; 11 SQL kontrol grubu tekrar geçti.
- Canlı malformed send çağrısı 400, `Geçersiz istek` döndü; kod veya mesaj üretilmedi. Son derleme başarılı. Başarılı gerçek SMS ve oturum kabulü **doğrulanmadı**; müşteri testi yapılmadı.
- 164 önceki veritabanı danışmanı bildirimi migration tarafından oluşturulmadı; bu paket onları kapatmış sayılmaz.
- Sonraki blog adapter adayı 43 sentetik içerikle Node + ortamda kurulu Chromium üzerinden geçti. Node paketinin kendi browser executable'ı sandbox'ta bulunmadığından ilk doğrudan Node denemesi başlayamadı; yerel wrapper kurulu Python Chromium'a yalnız localhost üzerinden bağlanarak aynı gerçek adapter testini çalıştırdı. CI browser kurulumu/yayını ayrı kabul gerektirir.

## Doğrulanan kritik kaynaklar
- `specialist-otp`: değiştirilebilir profil e-postasının ham `.or()` sorgusuna katılması ve doğrulamada kayıtlı OTP `user_id` yerine telefonla yeniden hesap çözülmesi güncel kaynakta mevcut.
- `scripts/prerender-blog.mjs`: regex temizliği yalnız çift tırnaklı event attribute'larını kaldırıyor; tek tırnaklı/tırnaksız event ve javascript URI riski sürüyor. React blog temizliği DOMPurify kullanıyor; prerender henüz kullanmıyor.
- Yeni taramada partner komisyon ödeme tablosu ve kullanıcı eşleme RPC'si ayrıca işaretlenmiş; önceki partners/partner_referrals düzeltmesinin bunları da çözdüğü varsayılmadı.

## Hazırlanan aday paket
- OTP gönderiminde profil e-postasını sorgu dili olarak kullanma kaldırıldı; aktif uzman kendi user_id'siyle eşleşir. Mevcut sunucu-okumalı automatic_orders telefon fallback'i korunur. Auth e-postası getUserById ile sunucudan alınır.
- OTP tüketiminde kayıtlı Auth kimliği esas alınır. Atomik SQL aynı telefon için issue/consume kilidi kullanır, 10 dakikada en fazla 3 kod, 5 yanlış deneme ve tek tüketim uygular. Expired/inactive/missing identity reddedilir.
- SMS adapter service-role anahtarını çağıran token yapmaz: mevcut anonim proje anahtarı ve server CRON_SECRET kullanır. Yanlış içerik/origin/eksik yetki reddedilir; bilinmeyen teslimde otomatik tekrar yok.
- Blog temizleme adayı gerçek DOMPurify ister; event attribute'ları, aktif etiketler ve tehlikeli URI'leri kaldırır; başlıklı tikli listeler/tablo biçimi korunur. Node DOM adapter ve build entegrasyonu henüz yapılmadı.

## Kanıt
- `bun test .../otp.test.ts .../otpSms.test.ts`: **14 test geçti**. Gerçek aday işleyici, enjekte edilen Auth/DB/SMS portlarıyla çalıştırıldı; dış mesaj veya hesap oluşturulmadı.
- `python3 .../otp_sql_test.py`: **11 kontrol grubu geçti**; yalnız sentetik local Unix socket PostgreSQL. Anon/authenticated RPC reddi, paralel tüketim, replay, 5 yanlış deneme, eşzamanlı 3/10 dakika gönderim sınırı, expiry ve inactive denetlendi.
- `python3 .../blog_html_test.py`: **5 test geçti**, gerçek Chromium ve projedeki DOMPurify; tüm dış istekler engellendi. Çift/tek/tırnaksız event, javascript entity/control karakterleri, script/SVG/iframe/object, biçim koruma ve eksik sanitizer reddi sınandı.
- Mevcut yayın koruma testleri: retained-release **3 test**, deploy-deadlines **2 test** geçti. Bu testler GitHub'ın canlıda tamamlandığı anlamına gelmez; görüntüdeki eski iş yeni süre sınırlarını alamaz.
- Canlı metadata: otp_codes gerekli sütun/default/nullability şeması yalnız SELECT ile doğrulandı. CRON_SECRET'in yapılandırıldığı yalnız ad listesinden doğrulandı; hiçbir sır değeri alınmadı.
- Son gözlenen derleme başarılı. Ayrı onaylı OTP handler/transport ve blog build temizliği etkin kaynaklara entegre edildi; partner ve diğer adaylar halen dışarıda.

## Canlı kabul ve geri dönüş
İlk OTP migration + SMS adapter + handler birlikte ve ayrı açık onayla uygulandı. Mevcut eski kodlar 5 dakika içinde sona erer; yeni doğrulama eski OTP'de kayıtlı user_id varsa bunu kullanır, kimliksiz legacy kod için yeni kod gerekir. Gerçek SMS, Auth oturumu, recovery/telefon değişikliği ve eski müşteri yolu burada doğrulanmadı. Sorunda açık ham e-posta sorgusuna dönülmez: OTP yolu kontrollü geçici kapatılır, e-posta/parola girişi korunur; geçmiş kayıtlar geri yüklenmez veya silinmez.

## Henüz yapılmayanlar / engeller
Garanti sahiplik/imza/tutar/atomik mutabakat, havale/fatura yetki ve tekillik, panel/RPC/yedek kapıları, iletişim alıcı/içerik yetkileri, analitik/RLS/özel dosya geçişi, sağlık/eski mobil, bağımlılık/CSP/source map ve son tarama açık kalır. Her canlı paket ayrıca onaylanmalı. Sağlık için onaylı belgeler/eski cihaz; banka için doğrulanmış protokol; gerçek kabul için yetkili hesap/cihaz gerekir. GitHub/Hostinger ve dış sağlayıcı paneli anahtar/talimatları bu ortamdan doğrulanmadı.

Hiçbir güvenlik veya Project monitoring bulgusu bu aday testlerine dayanarak kapatılmadı. Son kayıtlı tarama sayıları yinelenen/eski bulgu içerebilir; tam güncel benzersiz açık sayısı iddia edilmez.