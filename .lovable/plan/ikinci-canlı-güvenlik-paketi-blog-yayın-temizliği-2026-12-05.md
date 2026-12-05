# İkinci canlı güvenlik paketi: Blog yayın temizliği

## Kapsam
Yalnız blog yazılarının yayına hazırlanan HTML'inin güvenlik temizliği değişecek; yazıların veritabanı içeriği silinmeyecek veya yeniden yazılmayacak. SMS giriş paketi zaten ayrı onayla canlıya uygulandı; diğer güvenlik işleri açık kalıyor.

## Uygulanacak düzeltme
- Yalnız çift tırnaklı zararlı alanları ayıklayan eski regex yerine projede zaten kullanılan DOMPurify ile gerçek DOM tabanlı temizleme kullanılacak.
- Tek/çift/tırnaksız event alanları, script/iframe/object/SVG gibi aktif içerikler ve javascript bağlantıları temizlenecek.
- Başlıklı tikli listeler, açıklamalar, tablolar, normal bağlantı/görseller ve mevcut biçimler korunacak. Yazıların kendi H1'i mevcut düzende H2'ye dönüştürülecek; sayfa başlığı, canonical, paylaşım görseli ve sitemap değişmeyecek.
- Yayın hazırlığında zaten kurulan Chromium yalnız yerel boş sayfada temizleme için kullanılacak; dış istekler engellenecek. Yazılar 20'şer gruplarla işlenecek, tarayıcı iş sonunda kapatılacak.
- Temizleme başarısızsa yayın duracak; güvenlik için regex'e geri dönüş yapılmayacak. 14 günlük eski dosya saklama ve FTP yayın sırası korunacak.

## Kanıt ve canlı sınır
5 tarayıcı güvenlik testi ve Node adapter ile 43 sentetik yazı testi geçti. Sandbox'taki Node browser sürümü bulunmadığı için Node testi, ortamda kurulu Chromium'a localhost üzerinden bağlanan wrapper ile çalıştırıldı; CI'da mevcut browser hazırlama adımı kullanılacak. Gerçek Hostinger yayınının tamamlanması ayrı doğrulanacak; bu onay GitHub erişimi sağlamaz.

## Uygulama ve geri dönüş
Onay sonrası temizleme dosyaları scripts dizinine taşınıp prerender akışına entegre edilecek; testler gerçek entegre dosyaları kullanacak. Güvenlik testleri ve mevcut SEO/yayın regresyonları çalıştırılacak. Sorunda eksik/temizlenmemiş sürüm yayımlanmayacak, son başarılı canlı sürüm korunacak. Eski güvensiz temizleyici yeniden etkinleştirilmeyecek; veritabanı ve geçmiş yazılar değiştirilmeyecek.

## Açık kalanlar
Garanti sahiplik/imza/tutar/atomik ödeme, havale/fatura, panel/RPC, iletişim, analitik/RLS/özel dosya, sağlık/eski mobil, bağımlılık/CSP/source map ve son güvenlik taraması sonraki ayrı paketlerdir. SMS gerçek oturum kabulü, banka protokolü, eski cihaz ve dış sağlayıcı paneli kontrolleri ayrıca bekliyor.