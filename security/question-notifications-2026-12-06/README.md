# Onay sonrası soru bildirimi

Yalnız yeni onay geçişleri, ilgili aktif uzmana genel SMS ve içeriksiz panel bildirimi oluşturur. Eski onaylı sorulara toplu mesaj gönderilmez. SMS mevcut beş dakikalık gönderim kuyruğundan gider; kuyruk yoğunluğu ve sağlayıcı teslim süresi ayrıca geçerlidir. Soru içeriği, soran kişinin adı ve telefonu bildirime/SMS'e konmaz. Sorunun kendisi mevcut onaylı Gelen Sorular ekranında kalır.

Bildirim tablosuna yalnız sistem kayıt ekler; aktif sahibi okuyup okundu işaretleyebilir. Personel çalışma saatleri ve panel güvenlik kapısı korunur. Aynı soru yeniden onaylansa bile ikinci kuyruk kaydı oluşturulmaz. Mevcut SMS taşıma yöntemi ve diğer bildirimler değişmez.

## Doğrulama
`python3 security/question-notifications-2026-12-06/test_notifications.py` yalnız geçici yerel PostgreSQL ve sentetik kişiler kullanır; gerçek SMS göndermez.

## Geri alma
Ayrı onaylı migration ile `notify_approved_specialist_question` tetikleyicisi devre dışı bırakılır; panel bildirim gösterimleri geri alınır. Bildirim geçmişi/sorular korunur. Henüz gönderilmemiş SMS'ler yalnız bu tablodaki sms_id eşleşmeleri üzerinden iptal edilir; diğer SMS kuyrukları değiştirilmez. Gönderilmiş SMS geri alınamaz.