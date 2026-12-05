# Kayıt ekleme güvenliği: siteyi koruyarak düzeltme

## Amaç ve kapsam
İncelediğimiz izin, test, başvuru, istatistik, sipariş ve randevu kayıtlarında sahte veya yetkisiz işlem oluşturulmasını engellemek. Bu plan, diğer başlıklardaki tüm güvenlik taraması uyarılarını kapsamaz.

Ekrandaki “9 tablo” ile mevcut rapor aynı listeyi göstermiyor. Önce güncel tarama ve canlı erişim kuralları karşılaştırılarak kesin liste çıkarılacak; doğrulanamayan dokuzuncu tablo varsayılmayacak. Halka açık blog kategorileri gibi normal okuma izinleri kapatılmayacak.

## Nasıl düzelteceğiz?

### 1. İzin kayıtları — ilk öncelik
- “Bu kişi izin verdi” kaydını yalnız doğrulanmış kişi veya tek kullanımlık sunucu işlemi oluşturabilecek.
- Ziyaretçi, başka bir kullanıcı adına izin kaydı veya güvenilir sunucu kaynağı etiketi yazamayacak.
- Reklam ölçümü, dışarıdan yazılabilen bir etikete değil doğrulanmış izin kanıtına dayanacak; kanıt yoksa kişisel verili reklam gönderimi yapılmayacak. Ödeme ve kayıt bundan etkilenmeyecek.
- Eski mobil uygulamanın kullandığı kayıt yolu, yeni yol doğrulanmadan bütünüyle kapatılmayacak. Geçiş sırasında eski kayıtlar güvenilir yeni izin kanıtı sayılmayacak.
- Geçmiş izin kayıtları değiştirilmeyecek; yeni işlem güvenliği geçmiş izinlerin geçerliliği olarak sunulmayacak.

### 2. Test sonuçları — ikinci öncelik, ayrı yayın kararı
- Sonuç, doğrulanmış danışan, test, uzman ve işlemle sunucuda bağlanacak; başka hesaba veya uzmana sahte sonuç yazılamayacak.
- Hazırlanmış güvenli test akışı yeniden incelenip kullanılacak; aynı sistem yeniden yazılmayacak.
- İzin vermeyen, iznini geri çeken veya süresi dolan işlemler sonuç kaydedemeyecek. Tekrarlanan gönderim ikinci sonuç oluşturmayacak.
- Test cevapları alınmadan önce ayrı aydınlatma/sağlık izni ve doğrulanmış kişi şartı korunacak.
- Onaylı belge metinleri, gerekli hukuki dayanak ve eski mobil sürüm kabul testleri tamamlanmadan güvenli test geçişi canlıda açılmayacak. Eksik koşullar açıkça bildirilecek; sessiz sonuç kaybı yaratılmayacak.

### 3. Kayıt ve ziyaret istatistikleri
- Tarayıcıdan gelen ziyaret bilgileriyle sunucunun doğruladığı kayıt/hesap bilgileri ayrılacak.
- Bir ziyaretçi başka bir oturumun verisini değiştiremeyecek; yalnız oturum adını bilmek yetki sayılmayacak.
- Kayıt tamamlandı, hesap eşleşti gibi doğrulanmış bilgiler ziyaretçinin gönderdiği değerlerle oluşturulmayacak.
- Reklam kaynağı, kayıt adımları ve mevcut raporlar korunacak; tarihsel istatistikler yeniden yazılmayacak.

### 4. Uzman ve kariyer başvuruları
- Giriş yapmadan başvuru gönderme devam edecek.
- Başvuran yalnız kendi form bilgilerini gönderebilecek; yönetici notu, işlem durumu ve yönetim tarihleri sunucu/yetkili personel tarafından belirlenecek.
- Geçerli başvurular, yönetimin durum değiştirme işlemleri ve mevcut bildirimler korunacak.

### 5. Sipariş ve randevular
- Giriş yapmadan sipariş ve telefon doğrulamalı randevu başlatma korunacak; herkes için giriş zorunluluğu getirilmeyecek.
- Mevcut sunucu korumaları korunarak açık ekleme kuralları yalnız izin verilen başlangıç durumlarına daraltılacak.
- Ziyaretçi ödeme, fatura veya randevu onayı veremeyecek; başka kişinin hesabına işlem bağlayamayacak.
- Garanti tahsilatı, 12 aylık abonelik/kalan ay hesapları, havale onayı, faturalandırma ve yönetici ön onayı değiştirilmeyecek.

## Uygulama ve onay sırası
1. Kesin envanter ve mevcut güvenlik hazırlıkları gözden geçirilecek.
2. Yukarıdaki her grup için küçük değişiklik paketi, test sonucu, kullanıcıya etkisi ve geri dönüş yöntemi hazırlanacak.
3. Her paketin canlı erişim/işlem değişikliği ayrıca onaya sunulacak. Bu planın onayı, tüm veritabanı değişikliklerinin topluca yayımlanması anlamına gelmez.
4. Onaylanan paket uygulanıp ilgili işlem doğrulanacak; doğrulanamayan web/mobil adımlar ayrıca belirtilecek.
5. Son tarama tekrar yapılacak. Gerçekten kapanan bulgular kapatılacak; normal kamuya açık erişimler gerekçesiyle ayrılacak. Uyarılar sadece görünmesin diye gizlenmeyecek.

## Kontrol edeceğimiz somut durumlar
- Başka kullanıcı adına ve sahte kaynak etiketiyle izin yazma reddediliyor.
- Sahte izin reklam gönderimine izin vermiyor; geçerli izin doğru okunuyor.
- Yanlış danışan/uzman, süresi dolmuş veya geri çekilmiş test işlemi reddediliyor; geçerli işlem yalnız bir sonuç oluşturuyor.
- Başka oturumun istatistikleri değiştirilemiyor.
- Başvuran yönetici notu/durumunu belirleyemiyor; normal başvuru ve yetkili yönetim işlemi çalışıyor.
- Ziyaretçi onaylı/ödenmiş sipariş veya onaylı randevu oluşturamıyor; normal başlangıç işlemleri çalışıyor.
- Personel saat sınırı, panel kod kapısı ve rol görünürlükleri korunuyor.

## Teknik güvenlik sınırları
- Mevcut Supabase bağlantısı korunur; yeni proje veya branch oluşturulmaz.
- Hazırlıklar onay gelene kadar uygulamanın ve otomatik yayımlanan işlevlerin dışında tutulur.
- Yetki ve SQL davranışı sentetik verili izole yerel PostgreSQL testleriyle doğrulanır; tarihsel migration dosyaları topluca çalıştırılmaz.
- Gerçek müşterilerle test kaydı, SMS, e-posta veya ödeme yapılmaz. Yerel test, gerçek mobil/üretim uçtan uca doğrulaması diye sunulmaz.
- Geçmiş sağlık, izin, sipariş, ödeme, sözleşme, hukuki delil ve yedek kayıtları silinmez veya geriye dönük değiştirilmez.
- Geri dönüş, önceki güvenlik korumalarını kaldırmadan hazırlanır; sağlık ve reklam işlemlerinde doğrulanamayan işlem izinli kabul edilmez.