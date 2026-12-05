# İki personel yetkisi düzeltmesi

Kullanıcının 5 Aralık 2026 14:35 UTC talimatıyla iki bağımsız koruma canlıya uygulandı.

- `partners` ve `partner_referrals` yönetim politikaları mevcut `is_admin_user()` kontrolüne daraltıldı. Canlı fonksiyon onaylı admin koşulunu içeriyor. Partnerin kendi kayıt okuma politikası ve saat/panel kapıları değiştirilmedi.
- `automatic_orders.amount` değişikliği admin veya güvenilir service/DB otomasyonu dışında trigger ile reddedilir. Diğer personel güncellemeleri değişmedi.
- Eski kayıtlar, banka talimatları, ödeme ve üyelik durumu değiştirilmedi. Yerel 10 sentetik kontrol geçti; canlı tanımlar salt okunur doğrulandı. Gerçek hesapla değişiklik/ödeme testi yapılmadı.
- Migration sonucu yeni linter bulgusu yok; 164 eski danışman bildirimi kapsam dışıdır. Tarama henüz yenilenmedi, ekrandaki eski bulgular hemen kaybolmayabilir.

Geri alma yalnız ayrı onaylı migration ile: iki yönetim politikasını önceki `is_admin_or_staff()` koşuluna döndürmek ve yeni tutar trigger/fonksiyonunu kaldırmak. Bu işlem açıkları yeniden açar; otomatik yapılmaz. Veri geri yüklemesi gerekmez.