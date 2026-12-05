// Meta CAPI izin kapısı: kişisel verili olay yalnız sunucunun aynı işlemde
// oluşturduğu doğrulanmış izin kanıtı (consent_write_receipts) varsa gönderilir.
// source etiketi tek başına kanıt sayılmaz. Kanıt yoksa olay "held" kalır;
// sipariş/ödeme/kayıt etkilenmez.
export async function hasAdvertisingConsent(admin: any, userId: string | null | undefined): Promise<boolean> {
  if (!userId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(userId))) return false;
  try {
    const { data, error } = await admin.rpc("has_receipted_advertising_consent", { p_user: userId });
    return !error && data === true; // fail-closed
  } catch { return false; }
}

export const HELD_REASON = "held_no_verified_advertising_consent";
