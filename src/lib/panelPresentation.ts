import { safeCsv } from "./safeCsv";

export function exportPanelCsv(filename: string, rows: readonly (readonly unknown[])[]) {
  const url = URL.createObjectURL(new Blob(["\uFEFF", safeCsv(rows, ";")], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function profileSections(profile: Record<string, unknown>) {
  const hasText = (value: unknown) => typeof value === "string" && value.trim().length > 0;
  const hasItems = (value: unknown) => Array.isArray(value) && value.length > 0;
  return [
    { label: "Hakkında ve biyografi", tab: "about", complete: hasText(profile.name) && hasText(profile.bio) },
    { label: "Sertifikalar", tab: "certifications", complete: hasText(profile.certifications) },
    { label: "Adres", tab: "address", complete: hasText(profile.address) },
    { label: "Sık sorulan sorular", tab: "faq", complete: hasText(profile.faq) && profile.faq !== "[]" },
    { label: "İletişim", tab: "contact", complete: hasText(profile.email) && hasText(profile.phone) },
    { label: "Randevu saatleri", tab: "contact", complete: hasItems(profile.available_time_slots) },
    { label: "İlgi alanları", tab: "about", complete: hasItems(profile.interests) },
    { label: "Profil videosu", tab: "about", complete: Number(profile.video_count) > 0 },
  ];
}

export function legalStage(status: string) {
  if (status === "İCRA_TAMAMLANDI") return 4;
  if (["KESİNLEŞTİ", "ÖDEME_BEKLENİYOR", "HACİZ_YAPILDI", "TAHSİLAT"].includes(status)) return 3;
  if (["İTİRAZ_ETTİ", "İTİRAZ_DAVASI_AÇILDI", "ARABULUCULUK_SÜRECİNDE", "DAVA_AÇILDI"].includes(status)) return 2;
  if (status === "İCRA_AÇILDI") return 1;
  return 0;
}

export function paymentMethodLabel(method: string) {
  if (["bank_transfer", "banka_havalesi", "eft"].includes(method)) return "Banka Havalesi";
  if (["credit_card", "kredi_karti", "iyzico", "hoppa", "garanti"].includes(method)) return "Kredi Kartı";
  return method || "Belirtilmemiş";
}