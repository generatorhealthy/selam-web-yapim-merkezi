/** Delete only the selected tracking row; RLS remains the authoritative permission check. */
export async function deleteStaffRegistration(client, id, role) {
  if (role !== "admin") throw new Error("Bu işlem yalnız yönetici içindir.");
  if (typeof id !== "string" || !id.trim()) throw new Error("Kayıt seçilmedi.");
  const { data, error } = await client.from("staff_registrations").delete().eq("id", id).select("id");
  if (error || !Array.isArray(data) || data.length !== 1 || data[0].id !== id) {
    throw new Error("Kayıt silinemedi; yetkinizi ve kaydın hâlâ mevcut olduğunu kontrol edin.");
  }
}