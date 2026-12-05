import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { hasAdvertisingConsent, HELD_REASON } from "./capiConsent.ts";

const uid = "11111111-1111-1111-1111-111111111111";
function stub(data: unknown, error: unknown = null) {
  const calls: unknown[] = [];
  return { calls, rpc: (n: string, a: unknown) => { calls.push([n, a]); return Promise.resolve({ data, error }); } };
}

Deno.test("anonymous or malformed user id is never consented", async () => {
  assertEquals(await hasAdvertisingConsent(stub(true), null), false);
  assertEquals(await hasAdvertisingConsent(stub(true), "not-a-uuid"), false);
});

Deno.test("only the receipted advertising decision allows sending", async () => {
  const s = stub(true);
  assertEquals(await hasAdvertisingConsent(s, uid), true);
  assertEquals(s.calls[0], ["has_receipted_advertising_consent", { p_user: uid }]);
  assertEquals(await hasAdvertisingConsent(stub(false), uid), false);
  assertEquals(await hasAdvertisingConsent(stub(null), uid), false);
});

Deno.test("unreadable consent evidence fails closed", async () => {
  assertEquals(await hasAdvertisingConsent(stub(true, { message: "boom" }), uid), false);
});

Deno.test("held reason is stable for audit", () => {
  assertEquals(HELD_REASON, "held_no_verified_advertising_consent");
});
