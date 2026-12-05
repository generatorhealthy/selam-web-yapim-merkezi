# Yerel kabul sonucu — 5 Aralık 2026

- 36 sentetik PostgreSQL kontrolü geçti: izin kaynağı/kimliği, receipt, geri çekme, açık reklam izni reddi, başvuru yönetim alanları, oturum capability, doğrulanmış tamamlanma, mevcut fiyat/onay korumaları ve restrictive kural birleşimi.
- 10 TypeScript testi geçti: RPC hatası/istisnasında reklam gönderimini bekletme, capability hash, sunucudan doğrulanmış hesap, anonim tamamlanma ve istemci user_id reddi.
- Mevcut sağlık paketinin 11 kontrol grubu geçti; ek olarak süresi dolmuş işlem reddi doğrulandı. 20 eşzamanlı istek en fazla iki test işçisiyle çalıştırıldı.
- Yerel PostgreSQL listen_addresses boş; sadece sabit Unix socket kullanıldı. Testler kendi rastgele veritabanlarını oluşturup sildi. Gerçek müşteri, mesaj, ödeme veya canlı INSERT kullanılmadı.
- Uygulama/deployed functions, canlı migration, RLS, release flag ve gerçek kayıtlar değiştirilmedi. Son önizleme derleme sinyali build OK.
- Baseline kod tanımları salt-okunur alınarak sentetik fixture'a yüklendi; canlı tanımlar tekrar uygulanmadı. Telefon OTP/provider, Garanti callback/fatura, gerçek sunucu saatinde staff oturumu ve gerçek mobil kabul bu fixture ile doğrulanmadı.

## Açık işler ve engeller
1. İzin/reklam paketi canlı onayı; öncesinde güncel tanım ve eski doğrulanmış reklam kaydı etkisi toplu sayımla değerlendirilecek. Anonim mobil beyanları receipt sayılmadığı için tam kimlik/izin geçişi kapanmış değildir.
2. Başvuru ve sipariş/randevu ayrı canlı onayları.
3. İstatistik web collector/signup entegrasyonu ve koordineli yayın onayı; taslak transport otomatik yayımlanan işlev değildir. Doğrudan yollar bu geçişten önce kapatılmayacak.
4. Sağlık: exact belge hash onayı, hukuki yayın/dayanak kararı, eski/yeni gerçek cihaz kabulü; mevcut live release kapalı bırakıldı.
5. Her yayın sonrası gerçek akış okuma doğrulaması ve son tarama. Hiçbir bulgu fixed/ignored yapılmadı.