# Güvenlik çalışması — ara durum raporu v2
**Tarih:** 5 Aralık 2026. **Durum: Tamamlanmadı; bütün kritik ve Warning bulguları kapanmış değildir.**

Bu rapor önceki rapordaki fazla geniş güvence ifadelerini düzeltir. Yeni tarama sonuçları gelmeden tüm sistemin güvenli olduğu söylenemez.

## 1. Uygulanan değişiklikler
| Alan | Değişiklik | Doğrulama ve sınır |
|---|---|---|
| Toplu e-posta | Personel yetkisi yerine yalnız onaylı admin kontrolü | Gerçek işleyici ve ortak yetki yardımcısı sentetik personeli 403 ile reddetti. Serbest alıcı ve mesaj için ayrı kritik bulgu hâlâ açık. |
| iyzico otomatik onay | Gizli anahtar eksik olsa da kimlik kontrolü zorunlu | Canlı anonim çağrı 401. Görev 54 anahtarlı ve aktif; yinelenen görev 27 pasif, silinmedi. Görev 54 son başlangıcı 13:00 UTC; HTTP yanıtı ve başarılı mutabakat doğrulanmadı. |
| FreePBX teşhis | Test işlemi de giriş kontrolüne alındı | Canlı anonim çağrı 401; sentetik gerçek işleyici testi geçti. Yetkili teşhis uçtan uca denenmedi. |
| Aydınlatma e-postası | Yakın zamanda kayıtlı danışan ve önceki gönderim kontrolü; ad ve tarih sistemden | Rastgele alıcı atlandı; yeterli çözüm değil: alıcı Auth kimliği/gerçek belge kanıtına bağlı değil ve kontrol atomik değil. |
| Meta reklam olayı | Kullanıcı kimliği doğrulanmış oturumla eşleştirildi | Geçersiz kimlik sentetik testte kayıt/gönderim oluşturmadı. İletilen kişisel alanlar ve olay türleri hâlâ istemciden geliyor; tam çözüm için sunucu olay kaydı ve atomik işlem gerekir. |
| Yönlendirme WhatsApp'ı | Alıcı telefonunun uzman kayıtlarında bulunması kontrolü | Kayıtsız numara sentetik testte 403. Kayıtlı telefon tek başına yönlendirme yetkisi değildir; danışan/yönlendirme/uzman bağı ve tekil gönderim eksik. Liste sorgusu varsayılan satır limitine takılabilir. |
| Sosyal paylaşım kayıtları | Okuma/ekleme/değiştirmede güncel onay | Canlı üç politika yeniden okundu, is_approved=true şartı mevcut. Gerçek geri çekilmiş personel oturumuyla kabul testi yapılmadı. |
| Günlükler | iyzico onayı, sözleşme sorgusu, Verimor upload ve WhatsApp hat bulunamadı satırlarında kişisel veri azaltıldı | İlgili satırlar kaynakta kontrol edildi. Bütün hata/sağlayıcı yanıtları tamamen temizlenmiş değildir. |
| Tarayıcı SMS günlükleri | Uzman ekranında danışan telefonu; ortak SMS yardımcısında telefon, mesaj ve ham yanıt kaldırıldı | İlgili kaynak satırları okundu; SMS gönderim yöntemleri değiştirilmedi. |
| Sipariş CSV | Ortak safeCsv yardımcısı; boşluk/kontrol karakterinden sonra gelen formüller de metne çevrilir | 10 mevcut yardımcı testi geçti; kayıtlı siparişler değişmedi. |

## 2. Test sonucu
**26 test geçti, 0 başarısız.** Gerçek işleyici kaynakları sahte Auth/veritabanı/taşıma portlarıyla yüklenir; testler müşteri verisine veya dış sağlayıcılara bağlanmaz.

Çalıştırılanlar:
- security/closeout-2026-12-05/handlers.test.ts: 7 kontrol.
- src/lib/safeCsv.test.ts: 10 kontrol.
- security/access-rules-2026-12-05/capiConsent.test.ts: 5 kontrol.
- security/warnings-2026-11-14/live.test.ts: 4 mevcut regresyon kontrolü.

Son önizleme kontrolü: build OK. Gerçek ödeme, fatura, SMS veya WhatsApp denemesi yapılmadı.

**Authenticated path: UNVERIFIED.** Sentetik kimlikler gerçek kullanıcı oturumu kabulü değildir. **Guest path:** yalnız belirtilen olumsuz çağrılar kontrol edildi; gerçek misafir satın alma akışı doğrulanmadı. Gerçek mobil/mağaza kabulü yok.

## 3. Tarama durumu
- İlk listede 53 bulgu vardı; mevcut kayıtlı listede **37 açık bulgu (1 Critical, 36 Warning)** kaldı.
- Bu sayı tam çözüm sayısı değildir: aydınlatma e-postası, Meta ve yönlendirme WhatsApp bulguları önceki işlemde kapatıldı ama yukarıdaki inceleme ek koruma gerektirdiğini gösteriyor. Riskler bu raporda açıkça tutuldu.
- Hızlı veritabanı taraması: 3 aktif uyarı (yedekleme, geri yükleme, test sonuçları).
- Supabase danışmanı: 164 bildirim; 4 bilgi + 160 uyarı. 70 anonim/88 girişli ayrıcalıklı fonksiyon erişimi, 1 değişebilir arama yolu, 1 public extension. Bunlar 37 bulguyla aynı liste değildir; toplamlar birbirine eklenerek benzersiz açık sayısı söylenemez.
- Ayrıntılı yeniden tarama başladı; henüz sonucu yok. Başlangıç commit'i 8959d0fa; son CSV/günlük düzenlemeleri bu taramada yer almayabilir.
- Hiçbir açık sırf sayıyı azaltmak için yok sayılmadı.

## 4. Önceki rapordaki önemli düzeltmeler
1. Yeni danışan kaydı, aydınlatmanın kabul edildiğini veya alıcının e-posta sahibini kanıtlamaz. Kontrol-et-sonra-gönder bir kez gönderim garantisi vermez.
2. Kayıtlı uzman telefonu, belirli danışan yönlendirmesini o uzmana iletme yetkisi değildir.
3. Garanti sipariş numarasının rastgele olması sahiplik kontrolü yerine geçmez; girişsiz ödeme korunurken ayrı ödeme yetkisi gerekir.
4. Tüm video linkleri 5 dakika değildir: kamu profil videosu kodunda 1 saatlik link de var. Kısa süreli link erişim kaldırılınca anında kesilmez.
5. Personelin günlük iş aracı olması serbest mesaj, alıcı, kişisel veri veya komisyon değişikliğini kendiliğinden güvenli yapmaz.
6. Yedekleme ve geri yükleme canlı tanımlarında yönetici kontrolleri ve tanımlayıcı kaçışları mevcut. Dinamik komut görünmesi tek başına istismar kanıtı değildir; yetki/parametre matrisinin sentetik doğrulaması bitmeden güvenli veya hatalı ilan edilmez.

## 5. Kalan işlerin envanteri
Aşağıdaki tablo son kayıtlı listedeki her bulguyu içerir. Ayrıntıları taramadan alındı; 'inceleme bekliyor' yazılanların ilgili kaynağı bu aşamada uçtan uca okunup çalıştırılmış sayılmaz.

| Bulgu | Öncelik | Durum / sıradaki işlem |
|---|---|---|
| Blog SMS bildirimi gerçek yazıyla eşleştirilmiyor (`lov_finding_0496d001d7771f5c_8a841cd3`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Blog WhatsApp bildirimi gerçek yazıyla eşleştirilmiyor (`lov_finding_0496d001d7771f5c_db8f050a`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Danışan telefonu tarayıcı günlüğüne yazılıyor (`lov_finding_0950835016ded82e`) | Uyarı | Kaynak düzeltildi; yeniden tarama bekleniyor. |
| Destek e-postasına zararlı biçimlendirme eklenebiliyor (`lov_finding_18d138829d6389b6_f0cc164c`) | Uyarı | Mevcut destek işleyicisinde kaçış ve sahiplik koruması okundu; giriş noktası ve tarama kanıtı karşılaştırılacak. |
| Başvuru WhatsApp alıcısı kayda bağlanmıyor (`lov_finding_3a483012e9cf9289`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Havale bildiriminde ekran ve veri yetkisi farklı (`lov_finding_5d86bbbc9273b63a`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| İçe aktarılan tablo WhatsApp alıcısını belirliyor (`lov_finding_5de2f18b82f10527_5f6da76f`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| İçe aktarımda tablo kaynağı serbest seçiliyor (`lov_finding_5de2f18b82f10527_b4b52cea`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Toplu e-postada alıcı ve mesaj serbest (`lov_finding_63050d3b8aa66d17`) | Kritik | Admin kontrolü uygulandı; serbest alıcı/içerik için ayrı işlem yetkisi gerekiyor. |
| SMS metni sınırlandırılmıyor — ilk aktarım (`lov_finding_64fc927688158e9c`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Başkasının ziyaret oturumu kayıt yapan hesaba bağlanabiliyor (`lov_finding_675305db83439848`) | Uyarı | Canlı tanım okundu; oturum sahipliği geçiş paketi gerekiyor. |
| Ses köprüsüne kimlik kontrolsüz bağlanılabiliyor (`lov_finding_7fa8f1074a7d6630`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| SMS metni sınırlandırılmıyor — statik aktarım (`lov_finding_7fc53f9c77a40bee`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Başkasının reklam atfı değiştirilebiliyor (`lov_finding_8c7ef6ba7b039090`) | Uyarı | Canlı tanım okundu; oturum sahipliği geçiş paketi gerekiyor. |
| Yönetici onayı kaldırılınca eski video linki açık kalıyor (`lov_finding_a055daa808969852`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Uzman pasifleştirilince eski kamu video linki açık kalıyor (`lov_finding_a4a47eb75eed5d2f`) | Uyarı | Her erişimde yetki doğrulama ve eski link kabulü ayrıca tasarlanacak. |
| Yönlendirme ekranında uzman telefonları görülebiliyor (`lov_finding_a718b81f51ddd054`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Personel ortaklık komisyonunu artırabiliyor (`lov_finding_ad725b1041f852d4`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Ekipten çıkarılınca eski Reels linki açık kalıyor (`lov_finding_c1272631810fab7f`) | Uyarı | Her erişimde yetki doğrulama ve eski link kabulü ayrıca tasarlanacak. |
| WAHA mesaj alıcısı kayıtla sınırlandırılmıyor (`lov_finding_c43994680432b082`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Onayı kaldırılan personel paylaşım kayıtlarını okuyabiliyor (`lov_finding_c793d0d6fd35dd76`) | Uyarı | Kaynak düzeltildi; yeniden tarama bekleniyor. |
| Başkasının bekleyen siparişiyle Garanti başlatılabiliyor (`lov_finding_cb86600ecf5bd08e`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Uzman aday aktarımı WhatsApp alıcısını serbest belirliyor (`lov_finding_cf655602faca0c75`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| WhatsApp telefonları sunucu günlüğüne yazılıyor (`lov_finding_d7ff6b916ab367d5`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Bot test alıcısı serbest seçiliyor (`lov_finding_da0e9ad67226b504`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Danışan SMS alıcısı kayıtla sınırlandırılmıyor (`lov_finding_db18590140e99890_048b5c0c`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Danışan WhatsApp alıcısı kayıtla sınırlandırılmıyor (`lov_finding_db18590140e99890_8c64376a`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Sipariş mesajlarında müşteri bilgisi görülebiliyor (`lov_finding_dea48695a8463174`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Aday karşılama mesajında alıcı serbest (`lov_finding_e0e8a1700026eab7`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Muhasebe yetkisi kaldırılınca eski dosya linki açık kalıyor (`lov_finding_e129e7e3270c4dca`) | Uyarı | Her erişimde yetki doğrulama ve eski link kabulü ayrıca tasarlanacak. |
| Arama testinde numara serbest seçiliyor (`lov_finding_f059d853d720f848`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| LinkedIn paylaşımı gerçek blogla sınırlandırılmıyor (`lov_finding_f46babaecb8a5bf2_6503d3ea`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Tumblr paylaşımı gerçek blogla sınırlandırılmıyor (`lov_finding_f46babaecb8a5bf2_8b9867e3`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| X paylaşımı gerçek blogla sınırlandırılmıyor (`lov_finding_f46babaecb8a5bf2_bc7871f2`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Sipariş dışa aktarımında hücre formülü çalışabiliyor (`lov_finding_f53a3e26da692e19`) | Uyarı | Kaynak düzeltildi; yeniden tarama bekleniyor. |
| Randevu SMS metni sınırlandırılmıyor — doğrudan aktarım (`lov_finding_fa148bd2b072cef5`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Başkasının siparişiyle Garanti aboneliği oluşturulabiliyor (`lov_finding_fa28a14092d85785`) | Uyarı | İnceleme bekliyor; mevcut iş akışı ve gerçek yetki sınırı doğrulanacak. |
| Yedekleme komutlarında parametre/yetki incelemesi (`lov_db_function_definer_executable_v1_09158617335e80be`) | Uyarı | Canlı tanım okundu; yönetici kapısı mevcut, yerel rol/parametre testi gerekiyor. |
| Geri yükleme komutlarında parametre/yetki incelemesi (`lov_db_function_definer_executable_v1_ed891ce8f73a5af0`) | Uyarı | Canlı tanım okundu; yönetici kapısı mevcut, yerel rol/parametre testi gerekiyor. |
| Test sonuçlarında koşulsuz ekleme kuralı (`lov_db_rls_tautology_permissive_v1_6b2486cb09b6ac24`) | Uyarı | Eski mobil uyumluluğu ve onaylı sağlık belge/işlem geçişi bekleniyor. |

## 6. Ayrı izleme bulguları
Project monitoring ayrıca 5 işlevsel bulgu bildiriyor. Güvenlik taramasıyla aynı değildir; ödeme tekrar denemesi, Garanti bekleyen listesi ve kart değişimi dönüş ekranı gibi akışlar ayrıca doğrulanmalıdır. Bu aşamada kaynağı doğrulanmamış veya düzeltilmiş sayılmadı.

## 7. Sistemi koruyan sınırlar ve kalan engeller
Ödenmiş, gönderilmiş, iade edilmiş, kapanmış ve hukuki/sağlık kayıtları geriye dönük değiştirilmez. Yeni proje/branch veya gerçek müşteriye test mesajı yok. Mevcut ödeme tutarı/dönemi, çalışan izin kapıları ve santral görüşmeleri korunur.

Geniş değişiklikler için önceki paket başına canlı onay kuralı korunur. Bu tur uygulanmış değişikliklerin dışında kalan paketler otomatik canlıya çıkarılmadı. Sağlık paketi için onaylı belge ve gerçek eski cihaz kabulü; mesaj/ödeme/özel dosya için gerçek yetkili oturum kabulü; santral için kullanıcı makinesindeki ağ erişimi gerekiyor.

## 8. Geri dönüş
Uygulama günlük/CSV düzenlemeleri dosya bazında önceki sürüme alınabilir; kayıtlar değişmez. Yetki kontrolleri kaldırılarak eski açık davranışa dönülmez. Görev sorunu varsa kimlik doğrulamalı yeni komut düzeltilir; anonim görev yeniden açılmaz. Sosyal paylaşım kuralları eski rol-only erişime döndürülmez. Her kalan paketin ayrı, güvenliği zayıflatmayan geri dönüş adımı hazırlanacaktır.
