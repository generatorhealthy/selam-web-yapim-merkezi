# Güvenlik çalışması — ara rapor v3
**5 Aralık 2026 — Çalışma bitmedi.**

## Yeni tarama
Ayrıntılı tarama tamamlandı: **1 kritik + 56 uyarı**, hızlı veritabanı taraması **3 uyarı**. Toplam **60 bulgu**. Önceki 37 sayısı güncel değildir. Yeni tarama daha fazla yol bildirdi; sayı artışı bu tur yeni açık oluşturulduğunu kanıtlamaz. Tarama 8959d0fa sürümünde başladı; sonraki CSV/günlük düzenlemelerini bütünüyle değerlendirmemiş olabilir. Supabase danışmanındaki 164 bildirim ayrı kapsamdır; bu sayılar benzersiz açık toplamı diye birleştirilmez.

Kalan kritik: yönetici onaylı olsa bile toplu e-postada alıcı ve içerik serbest. Diğer uyarıların her biri ayrıca kaynak/iş akışı üzerinden doğrulanacak; tek seferde yetkileri kaldırmak yapılmadı.

## Bu aşamada hazırlanan ilk paket
Bu adaylar **security dizini içinde**, uygulama ithalatlarının ve yayımlanan işlevlerin dışında tutuldu. Canlıya uygulanmadı; mevcut hesap, sağlık, ödeme ve mesaj kayıtlarına dokunmadı.

- **Aydınlatma e-postası:** doğrulanmış hesap + o hesaba bağlı gerçek sunucu belge-gösterim makbuzu + aynı sürüm/hashte yayımlanmış belge. Alıcı/ad/tarih istemciden alınmaz. Gösterim makbuzu açık rıza onayı diye adlandırılmaz.
- **Yönlendirme WhatsApp:** kayıtlı yönlendirme → o kaydın uzmanı → kayıtlı danışan bilgileri; çağıran mevcut personel/admin yetkisi, panel kapısı ve saat kuralıyla okunur. Profil-only uzmanlara gönderim yok. Serbest telefon/gövde reddedilir.
- **Meta kayıt olayları:** yalnız doğrulanmış hesaba bağlı gerçek uzman kaydı için Lead veya CompleteRegistration kuyruğu. Olay zamanı sunucu kaydından. İzin makbuzu yoksa bekletilir. Purchase gibi ödeme olayları tarayıcı beyanıyla üretilemez. Mevcut gönderilmiş kuyruk satırı değiştirilmez.
- **Toplu e-posta:** yönetici tarafından sunucuda kaydedilen, onaylı ve değişmez alıcı/konu/içerik paketini gönderen aday. Serbest alıcı listesi doğrudan gönderme çağrısında kabul edilmez. Gönderim hazırlama ekranı ve gerçek panel onayı henüz bağlanmadı.
- **Tekil gönderim defteri:** servis erişimli atomik claim. Gönderimden önce claim alınır; belirsiz sağlayıcı sonucunda unknown kalır. Otomatik tekrar gönderim yapılmaz. Yeni tabloların açık GRANT, RLS, personel saati ve panel kapısı kuralları adayda mevcut.

## Doğrulama
**45 test geçti, 0 hata** (5 test dosyası). Ek olarak yerel, yalnız Unix-socket erişimli sentetik PostgreSQL'de **8 kabul grubu** geçti:
1. Anon/personel doğrudan ayrıcalıklı claim, toplu paket ve reklam kuyruğu işlemini çağıramıyor.
2. 20 eşzamanlı claim: tek tüketim.
3. Belirsiz teslimin claim'i sıfırlanmıyor ve tekrar gönderilemiyor.
4. Başkasının kaydı ve sahte Purchase reddediliyor.
5. 20 reklam olayı: tek satır, gerçek kayıt zamanı.
6. Gönderilmiş kuyruk satırı korunuyor, geri çekilmiş izin yeni olayı engelliyor.
7. Yalnız onaylı ve doğrulanmış admin geçerli toplu paketi kaydedebiliyor.
8. Yeni iki tablonun servis grant'leri, personel saati ve panel kapıları mevcut.

Önizleme son hata kontrolü: build OK. Testler gerçek müşteriye mesaj, arama, ödeme veya fatura göndermedi. **Authenticated path: UNVERIFIED** — sentetik kimlikler gerçek harici Supabase oturumu değildir. Gerçek mobil/mağaza kabulü yok.

## Şu anda ilerlemeyi engelleyen karar
Mevcut danışan kayıt ekranı bir kutu gösteriyor fakat bu kutu için doğrulanmış belge-gösterim makbuzu üretmiyor; yalnız kayıt sonrası ad/e-posta/tarih gönderiyor. Bu yüzden hazırlanan güvenli e-posta adayı mevcut kayıt ekranına doğrudan takılırsa e-posta gönderimi durur. İki davranış arasında açık içerik/akış kararı gerekir:
- Doğrulanmış belge işlemi geçişi hazırlanana kadar bu e-postayı güvenle durdurmak (üyelik kaydı devam eder).
- Kayıt sonrasında yalnız nötr bilgilendirme nüshası göndermek; hiçbir onay iddiası üretmemek ve ayrı yeni kayıt/teslim yetkisi kullanmak.
Bu karar mevcut hukuki metin veya sağlık iznini değiştirmez; geniş canlı geçiş ayrıca onaylanır.

## Henüz yapılmayanlar
- Adayların gerçek Supabase adaptörleri ve ekran geçişi; Meta işçisinde atomik claim ve önceden hazırlanmış kişisel yüklerin güvenilirlik ayrımı; tüm ödeme/yönlendirme yazıcılarının kabulü.
- Yeni taramadaki bütün uyarıların kaynak/rol/görev envanteri ve kalan canlı paketler.
- Sağlık/test eski cihaz geçişi: onaylı belge ve gerçek cihaz kabulü gerektirir; eski mobil yazımı kör şekilde kapatılmadı.
- Gerçek hesapla olumlu iletişim/ödeme/özel dosya kabulü ve santral makinesi ağ kontrolü.

## Geri dönüş ve yayın
Adaylar henüz canlı davranış değiştirmediğinden geri dönüş, adayları uygulama dışında tutmaktır. Canlıya alınacak her paket için entegrasyon, test, ayrı onay ve güvenliği zayıflatmayan geri dönüş gerekir. Eski anonim ödeme/mesaj yetkisi yeniden açılmaz; ödenmiş/gönderilmiş kayıtlar korunur.

## Yeni tarama envanteri
Aşağıda taramadaki teknik başlıklar aynen saklandı; bu liste düzeltildi veya kaynak incelendi anlamına gelmez.

| Kimlik | Derece | Taramanın başlığı |
|---|---|---|
| `lov_finding_0496d001d7771f5c_8a841cd3` | Uyarı | Approved staff can send unverified SMS blog alerts |
| `lov_finding_0950835016ded82e` | Uyarı | Any specialist can see patient phone numbers in the console |
| `lov_finding_0c91c63b1e3dbad1` | Uyarı | Anyone can look up recent patient signups and trigger notices |
| `lov_finding_154f3b6076935c65_3be70c29` | Uyarı | Anyone can check who recently registered |
| `lov_finding_18d138829d6389b6_f0cc164c` | Uyarı | Any signed-in user can place markup in support alerts |
| `lov_finding_2ddeda846b05d4d7` | Uyarı | Staff can redirect the bulk email to arbitrary addresses |
| `lov_finding_347b59374cb8fa7b` | Uyarı | Caller-selected push recipients and message content |
| `lov_finding_349073e5b5e39bf1` | Uyarı | Another user can see cached contracts |
| `lov_finding_3a483012e9cf9289` | Uyarı | Staff can send the WhatsApp welcome message to any number |
| `lov_finding_408c9bb41185b2da` | Uyarı | Any admin or staff member can expose client contact details |
| `lov_finding_43d8fcbacfd02c0d` | Uyarı | Approved staff can send unverified WhatsApp blog alerts |
| `lov_finding_46e22e0919de85ff` | Uyarı | Any signed-in panel user can email customers arbitrary text |
| `lov_finding_51d960ca9d405f1a` | Uyarı | Staff can send welcome messages to arbitrary numbers |
| `lov_finding_5243f6da9894584a` | Uyarı | Anyone can reset another specialist’s password by phone |
| `lov_finding_5495f45868eb38f7` | Uyarı | Anyone can start payment for any pending order |
| `lov_finding_5d86bbbc9273b63a` | Uyarı | Staff and accounting teammates can see bank transfer alerts |
| `lov_finding_5de2f18b82f10527_5f6da76f` | Uyarı | Imported sheet can select WhatsApp recipients |
| `lov_finding_5de2f18b82f10527_b4b52cea` | Uyarı | Admin-selected sheet controls connector fetch target |
| `lov_finding_63050d3b8aa66d17` | Kritik | Approved admins can email arbitrary people |
| `lov_finding_64fc927688158e9c` | Uyarı | Specialists can send arbitrary SMS text to their patients |
| `lov_finding_675305db83439848` | Uyarı | Any signed-in user can claim another visitor's signup record |
| `lov_finding_70df47f97894e77f` | Uyarı | Any signed-in user can claim another visitor's signup activity |
| `lov_finding_765bde0e94eaa30e` | Uyarı | Any admin or staff member can expose WhatsApp contact numbers |
| `lov_finding_7a874ac5187073d7` | Uyarı | Staff can redirect bulk SMS to arbitrary phone numbers |
| `lov_finding_7fa8f1074a7d6630_3be70c29` | Uyarı | Anyone can open the voice bridge connection |
| `lov_finding_7fc53f9c77a40bee` | Uyarı | Specialists can send arbitrary SMS text to their patients |
| `lov_finding_8c7ef6ba7b039090` | Uyarı | Anyone can rewrite another visitor’s marketing attribution |
| `lov_finding_8eeb7cc4d135b290` | Uyarı | Another user can see cached payment history |
| `lov_finding_9e56ebd9c955abcc` | Uyarı | Any admin can expose specialists’ phone and email addresses |
| `lov_finding_9efb4d1e3c0f3e48` | Uyarı | Anyone can read unpublished test questions |
| `lov_finding_a055daa808969852` | Uyarı | A former administrator can still view pending profile videos |
| `lov_finding_a43080d1e0882f01_4a6c6e35` | Uyarı | Any signed-in panel user can send misleading order emails |
| `lov_finding_a4a47eb75eed5d2f` | Uyarı | Anyone can keep viewing videos after a specialist is deactivated |
| `lov_finding_a5849507a1a438ec` | Uyarı | Anyone can check whether a phone belongs to a specialist |
| `lov_finding_a718b81f51ddd054` | Uyarı | Any referral admin can see specialists’ phone numbers |
| `lov_finding_a97d11290ba89e9a` | Uyarı | Unauthenticated requests can mark pending payments failed |
| `lov_finding_ad725b1041f852d4` | Uyarı | Any staff member can inflate partner commissions |
| `lov_finding_c1272631810fab7f` | Uyarı | Any signed-in team member can keep watching reels videos |
| `lov_finding_c43994680432b082` | Uyarı | Approved staff or admins can send WhatsApp messages to anyone |
| `lov_finding_c793d0d6fd35dd76` | Uyarı | Former staff can still view share records |
| `lov_finding_c8e90af16e02834a` | Uyarı | Request-controlled referral message sent to selected specialists |
| `lov_finding_cb86600ecf5bd08e` | Uyarı | Anyone can start payment for any pending order |
| `lov_finding_cf655602faca0c75` | Uyarı | Unbounded sheet selection sends WhatsApp messages |
| `lov_finding_da0e9ad67226b504` | Uyarı | Bot test mode sends to a caller-chosen number |
| `lov_finding_db18590140e99890_048b5c0c` | Uyarı | Staff can direct branded SMS messages to arbitrary numbers |
| `lov_finding_db18590140e99890_5068ded3` | Uyarı | Staff can direct branded WhatsApp messages to arbitrary numbers |
| `lov_finding_db18590140e99890_73d59e38` | Uyarı | Staff can send referral WhatsApp messages to any number |
| `lov_finding_db18590140e99890_8c64376a` | Uyarı | Staff can direct branded WhatsApp messages to arbitrary numbers |
| `lov_finding_dea48695a8463174` | Uyarı | Any admin can expose customers’ phone numbers in diagnostics |
| `lov_finding_e129e7e3270c4dca` | Uyarı | Someone with a saved link can still open accounting files |
| `lov_finding_f059d853d720f848` | Uyarı | Any signed-in panel user can make calls to any number |
| `lov_finding_f46babaecb8a5bf2_6503d3ea` | Uyarı | Staff can publish arbitrary posts through LinkedIn |
| `lov_finding_f46babaecb8a5bf2_8b9867e3` | Uyarı | Staff can publish arbitrary posts through Tumblr |
| `lov_finding_f46babaecb8a5bf2_bc7871f2` | Uyarı | Staff can publish arbitrary posts through X |
| `lov_finding_f46babaecb8a5bf2_d28e1b53` | Uyarı | Request text can be published publicly to LinkedIn |
| `lov_finding_fa148bd2b072cef5` | Uyarı | Specialists can send arbitrary SMS text to appointment patients |
| `lov_finding_fa28a14092d85785` | Uyarı | Anyone can start a card payment for another customer's order |
| `lov_db_function_definer_executable_v1_09158617335e80be` | Uyarı | Caller input shapes the commands a database function runs |
| `lov_db_function_definer_executable_v1_ed891ce8f73a5af0` | Uyarı | Caller input shapes the commands restore_from_backup runs |
| `lov_db_rls_tautology_permissive_v1_6b2486cb09b6ac24` | Uyarı | Anyone can add any record to test_results |
