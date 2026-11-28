export const applicationOffer = {
  regularPrice: 8500,
  monthlyPrice: 5000,
  packageUrl: "https://doktorumol.com.tr/kayit-linki",
} as const;

export function buildMessage(fullName: string, branch?: string | null) {
  const firstName = (fullName || "").trim().split(" ")[0] || "Değerli Uzmanımız";
  const branchLine = branch ? `🩺 Branşınız: *${branch}*\n\n` : "";

  return (
    `👋 Merhaba *${firstName}*,\n\n` +
    `*Doktorumol.com.tr* uzman başvurunuz için teşekkür ederiz! 🌿\n` +
    `${branchLine}` +
    `⚡ *HEMEN ONLİNE KAYIT*\n` +
    `━━━━━━━━━━━━━━━\n\n` +
    `Profilinizi hemen oluşturmak için:\n` +
    `🔗 https://doktorumol.com.tr/kayit-ol\n\n` +
    `Kayıt işleminiz sonrası uzman ekibimiz profilinizi aktif hale getirecektir.\n\n` +
    `En kısa sürede uzman danışmanlarımız sizi arayarak detaylı bilgi verecektir.\n\n` +
    `👑 *Expert OS – Profesyonel Uzman Yönetim Yazılımı*\n` +
    `━━━━━━━━━━━━━━━\n\n` +
    `💰 Normal Fiyat: ~${applicationOffer.regularPrice.toLocaleString("tr-TR")} TL~\n` +
    `🔥 *Aylık Paket Fiyatı: ${applicationOffer.monthlyPrice.toLocaleString("tr-TR")} TL (KDV dahil)*\n` +
        `📅 *12 Aylık Abonelik*\n` +
    `🔗 Paket detayları: ${applicationOffer.packageUrl}\n\n` +
    `✅ *PAKET İÇERİĞİ*\n` +
    `━━━━━━━━━━━━━━━\n\n` +
    `🎯 Her Ay Danışan Yönlendirme Garantisi\n` +
    `👨‍⚕️ Uzman Profili\n` +
    `📋 Detaylı Profil\n` +
    `📞 İletişim Bilgileri\n` +
    `📍 Adres ve Konum\n` +
    `🎥 Video Yayınlama\n` +
    `⭐ Danışan Görüşleri\n` +
    `🔍 Uzman Sayfasına Özgün SEO Çalışması\n` +
    `📅 Online Randevu Takimi\n` +
    `🤖 Yapay Zeka Destekli Blog Sayfası\n` +
    `📱 Sosyal Medya Paylaşımları\n` +
    `👥 Danışan Takibi\n` +
    `🧠 Yapay Zeka Destekli Testler\n` +
    `🔔 SMS Hatırlatıcısı\n` +
    `☎️ Dahili Hat Tanımlama\n\n` +
    `🛡️ *DANIŞAN YÖNLENDİRME GARANTİSİ*\n` +
    `━━━━━━━━━━━━━━━\n\n` +
    `Her ay düzenli olarak yeni danışanlar tarafınıza yönlendirilir.\n` +
    `❗ *Herhangi bir ay danışan yönlendirilmediği takdirde, o aya ait ödemeniz tarafınıza iade edilir.*\n` +
    `Bu bizim size verdiğimiz *yazılı garantidir.* ✍️\n\n` +
    `📞 Sorularınız için bu numara üzerinden bize yazabilirsiniz.\n` +
    `Sağlıklı günler dileriz 🌿\n\n` +
    `_Doktorumol.com.tr_`
  );
}
