import { assertEquals, assertRejects } from "jsr:@std/assert@1";
import { buildXml, type XmlReq } from "../_shared/garantiXml.ts";

const fixture: XmlReq = {
  mode: "TEST", provUser: "PROVAUT", password: "synthetic-only", terminalId: "123456",
  merchantId: "synthetic", orderId: "fixture", type: "orderinq", amount: "100",
  currency: "949", ip: "127.0.0.1", email: "fixture@example.invalid",
};

Deno.test("bank XML cannot create refunds or sales, even with a forged runtime type", async () => {
  for (const type of ["refund", "sales", "void"]) {
    await assertRejects(() => buildXml({ ...fixture, type } as XmlReq), Error, "Only bank queries");
  }
});

Deno.test("bank order and recurring-history queries remain supported", async () => {
  for (const type of ["orderinq", "orderhistoryinq"] as const) {
    const xml = await buildXml({ ...fixture, type });
    assertEquals(xml.includes(`<Type>${type}</Type>`), true);
    assertEquals(xml.includes("<ListPageNum>0</ListPageNum>"), true);
  }
});

Deno.test("refund endpoint rejects before authentication, database writes or bank traffic", async () => {
  const originalServe = Deno.serve;
  const originalFetch = globalThis.fetch;
  let handler: ((request: Request) => Promise<Response>) | undefined;
  let calls = 0;
  // Isolated synthetic URL/key only; never use a real account or provider.
  Deno.env.set("SUPABASE_URL", "https://fixture.example.invalid");
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "synthetic-only");
  Deno.serve = ((callback: typeof handler) => { handler = callback; return {}; }) as typeof Deno.serve;
  globalThis.fetch = (() => { calls++; throw new Error("Network forbidden"); }) as typeof fetch;
  try {
    await import("./index.ts");
    if (!handler) throw new Error("Payment handler not registered");
    const response = await handler(new Request("https://fixture.example.invalid", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "refund", kind: "subscription", id: "11111111-1111-4111-8111-111111111111", amount: 1, confirm: true }),
    }));
    assertEquals(response.status, 400);
    assertEquals(calls, 0);
  } finally {
    Deno.serve = originalServe;
    globalThis.fetch = originalFetch;
  }
});