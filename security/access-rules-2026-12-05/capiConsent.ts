// Replacement candidate for _shared/capiConsent.ts. NOT imported/deployed.
type ConsentPort = {
  rpc(name: string, args: { p_user: string }): PromiseLike<{ data: unknown; error: unknown }>;
};
export async function hasAdvertisingConsent(admin: ConsentPort, userId: string | null | undefined): Promise<boolean> {
  if (!userId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) return false;
  try {
    const { data, error } = await admin.rpc('has_receipted_advertising_consent', { p_user: userId });
    return !error && data === true;
  } catch { return false; }
}
export const HELD_REASON = 'held_no_verified_advertising_consent';