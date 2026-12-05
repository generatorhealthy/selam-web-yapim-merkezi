# İlk canlı güvenlik paketi: SMS ile uzman girişi

## Onay kapsamı
Yalnız SMS ile uzman girişinin hesap eşleştirme ve tek kullanımlık kod güvenliği canlıya uygulanacak. Blog, Garanti, sağlık ve diğer güvenlik paketleri bu onayla yayımlanmayacak.

## Değişiklik
- Değiştirilebilir profil e-postası ham arama sorgusuna katılmayacak; profil yalnız kendi uzman hesabıyla eşleşecek.
- Doğrulamada telefonla yeni hesap aramak yerine SMS kodunda kayıtlı hesabın kimliği kullanılacak; giriş e-postası Auth sisteminden okunacak.
- Tek işlemle kilitlenen kod verme/doğrulama işlevleri: 10 dakikada en fazla 3 kod, 5 yanlış deneme, 5 dakika geçerlilik ve tek kullanım. Eşzamanlı çağrılar sınırı aşamayacak.
- SMS aktarımı mevcut servise, proje anahtarı + sunucu gizli yetkisiyle yapılacak; service-role anahtarı çağıran token olarak aktarılmayacak. Başarısız veya belirsiz teslim başarılı sayılmayacak ve kör tekrar yapılmayacak.
- Mevcut uzman/müşteri telefon eşleştirmesi, e-posta/parola girişi ve yanıt biçimi korunacak. Kimliği eksik eski kod yeniden istenecek. Sipariş, ödeme, üyelik, personel saatleri, Authenticator ve geçmiş kayıtlar değişmeyecek.

## Yapılan testler
14 giriş/SMS testi ve yerel sentetik PostgreSQL'de 11 kontrol grubu geçti; kod şeması canlıda yalnız okunarak doğrulandı. Gerçek kişiye SMS gönderilmedi; başarılı gerçek oturum veya eski cihaz kabulü henüz doğrulanmadı.

## Canlı uygulama ve kontrol
Onay sonrası aday SQL yalnız migration aracıyla uygulanacak; handler ve SMS adapter birlikte entegre edilip dağıtılacak. Canlı anonim doğrudan RPC erişiminin kapalı olduğu, ilgili işlevlerin varlığı ve deploy sonucu kontrol edilecek. Gerçek SMS/giriş kabulü sizin gerçek kullanım teyidinizle ayrıca kaydedilecek; test için müşteriye mesaj gönderilmeyecek.

## Güvenli geri dönüş
Bir sorun görülürse riskli eski hesap eşleştirmesi geri açılmayacak. SMS ile giriş kontrollü geçici kapatılıp e-posta/parola girişi korunacak; yeni kod işlemleri güvenli biçimde düzeltilecek. Veri silme, eski migrationları tekrar çalıştırma veya geçmiş mali/sağlık kayıtlarını geri yazma yok.

## Sıradaki işler
Blogların DOMPurify ile yayına hazırlanması, Garanti güvenliği, havale/fatura, panel ve veritabanı, iletişim, mobil/altyapı ve kapanış denetimi ana planda açık kalıyor; her biri ayrı canlı onayla ilerleyecek.