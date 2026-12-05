# Güvenlik bulgularını kesintisiz kapatma

## Hedef ve mevcut durum
Kritik ve Warning bulgularını tek tek doğrulayıp gerçek açıkları düzeltmek; çalışan kayıt, ödeme, mesaj ve mobil akışlarını korumak. Bir bulguyu listeden kaldırmak tek başına düzeltme kanıtı sayılmayacak.

İlk kontroller uygulandı; 26 yerel test geçti. **Çalışma bitmedi:** kayıtlı listede 37 açık bulgu, ayrıca 164 veritabanı danışman bildirimi var. E-posta, Meta ve yönlendirme WhatsApp korumaları kısmi; tam sahiplik ve tekil gönderim için tamamlanacak. Ayrıntılı yeniden tarama sürüyor.

## Değişmeyecek sınırlar
- Mevcut proje ve bağlantı korunur; yeni proje/branch açılmaz.
- Ödenmiş siparişler, faturalar, gönderilmiş mesajlar, sözleşmeler, sağlık kayıtları ve hukuki deliller değiştirilmez.
- Fiyat, abonelik dönemi, personel saatleri ve panel güvenlik kapısı korunur.
- Gerçek müşteriye test mesajı/arama veya test tahsilatı gönderilmez.
- Her geniş canlı paket için önceki ayrı onay kuralı korunur. Bu plan hazırlık/test sırasını onaylar; sağlık toplama veya tüm canlı paketleri birden açmaz.

## Uygulama sırası
### 1. Kısmi düzeltmeleri tamamlamak
- Aydınlatma e-postasında alıcıyı doğrulanmış hesaba ve ilgili belge işlemine bağlamak. Kayıt tarihi bir onay tarihi gibi kullanılmayacak; mevcut hukuki metinler sessizce değiştirilmez. Eşzamanlı çağrılarda tek gönderim, belirsiz teslimde kör tekrar olmaması.
- Meta olayında kimlik yanında e-posta/telefon, olay türü ve olay kimliğini de sunucudaki gerçek işlemden almak; izinsiz veya sahte olay dışarı çıkmayacak. Eski gönderilmiş olaylar değişmez.
- Yönlendirme WhatsApp'ında yalnız kayıtlı telefon kontrolü yerine kayıtlı yönlendirme → doğru uzman → doğru danışan bağı. Tekil gönderim ve yanlış uzman reddi.
- Toplu e-posta için admin yetkisi korunur; alıcı listesi ve gönderim talimatı sunucuda doğrulanır. Var olan yönetici işlevi gereksizce kaldırılmaz.

### 2. Mesajlar ve dış hizmetler
Blog bildirimleri, başvuru/hoş geldin mesajları, danışan bildirimleri, üç SMS aktarımı, WAHA, bot/arama testleri, sosyal paylaşım ve Google Sheets aktarımında aynı kural: **kişi yalnız yetkili olduğu kayıt/işlem için mesaj gönderebilir.**
- Web, mobil, zamanlanmış görev ve sunucu çağrıları ayrı ayrı okunur; mevcut meşru alıcı ve mesaj seçenekleri korunur.
- Blog bildirimleri gerçek yayınlanmış yazı ve sahibiyle eşleşir; sosyal paylaşım gerçek yazıdan oluşur.
- Test numaraları ile Sheet kaynağı sunucudaki onaylı yapılandırmaya bağlanır; bağlantı veya çağrı sırasında santral yeniden başlatılmaz.
- Kişisel veri ve sağlayıcı yanıtları ham günlüklerden çıkarılır; bilinmeyen teslim otomatik yeniden gönderilmez.

### 3. Yetki kaldırma, havale ve komisyon
- Muhasebe, havale bildirimleri, yönlendirme ve ortaklık komisyonunda ekrandaki yetki ile veriye doğrudan erişim karşılaştırılır. Kullanıcının verdiği roller değiştirilmez; gerçek yetki sınırı sunucuda uygulanır.
- Dosya/video erişiminde her istekte güncel onay/sahiplik kontrolü tasarlanır. Beş dakika veya bir saatlik eski bağlantıların kalan erişimi ayrı kabul konusu olur; sırf süre kısaltmak çözüm diye gösterilmez.
- Yedekleme ve geri yükleme canlı tanımlarındaki yönetici kapıları, tanımlayıcı kaçışları ve parametre listeleri sentetik yerel PostgreSQL'de test edilir; çalışan yedekleme bozulmaz.

### 4. Garanti ödeme sahipliği
- Girişsiz satın alma korunarak ödeme başlatmayı siparişe özel sunucu doğrulamasına bağlamak; rastgele sipariş numarası tek başına yetki sayılmaz.
- Uzmanın kart değişiminde sahiplik, kalan dönem, aynı isteğin tekrarı ve banka dönüşü birlikte doğrulanır. Ödenmiş/iade edilmiş kayıt ve banka talimatı geriye dönük değiştirilmez.
- Eski ödeme formu ve geçiş davranışı kabul edilmeden yeni kontrol canlı açılmaz; gerçek deneme tahsilatı yapılmaz.

### 5. Analitik ve sağlık/mobil geçişi
- Analitik oturumları sunucu tarafından verilen kanıtla bağlamak; sahipsiz eski oturumlar kullanıcıya mal edilmez.
- Daha önce hazırlanan paket 02–04 adayları ve sağlık adaylarının testleri kullanılır; kör toplu politika kaldırma yapılmaz.
- Test sonuçları için doğrulanmış kişi/işlem ve onaylı belge şartı; eski mobil sürümde sessiz veri kaybı olmadan geçiş. Belge ve gerçek cihaz kabulü eksikse canlı kapı değiştirilmez.

### 6. Veritabanı danışmanı ve kapanış
- 164 bildirimi fonksiyon imzası/rol/yazıcı/kullanım yerine göre ayırmak. Kamuya gerekli profil, arama ve randevu işlevleri yanlışlıkla kapatılmaz.
- Değişebilir arama yolu ve extension bağımlılıkları dar kapsamlı adaylarda çözülür; public extension taşınması aramayı bozmayacak şekilde test edilir.
- Her bulgu için: doğrulandı ve düzeltildi / kanıtlı yanlış pozitif / engel nedeniyle açık ayrımı. Kritik yanlış pozitif yalnız kullanıcı onayıyla yok sayılır; belirsiz bulgular açık kalır.
- Son raporda ilk/son sayılar, yapılan değişiklik, test, canlı kabul, geri dönüş ve açık engeller yer alır. Project monitoring'in beş işlevsel bulgusu güvenlik sayısına karıştırılmaz; ödeme kabulünde ilgili olanlar ayrıca doğrulanır.

## Teknik doğrulama ve yayın
Her paket: gerçek kaynak ve canlı politika envanteri → dış bağlantısız işleyici testleri → gerekli yerde yerel sentetik PostgreSQL rol/eşzamanlılık testleri → değişiklik ve güvenliği zayıflatmayan geri dönüş özeti → ayrı canlı onay → gerçek yetkili doğal işlem kabulü → yeniden tarama.

Yerel sahte oturum testi gerçek uzman/personel kabulü yerine geçmez. Bu ortamda harici Supabase olumlu oturumu ve santral makinesi erişimi sağlanmadığı için bu kabul adımları açık tutulur.