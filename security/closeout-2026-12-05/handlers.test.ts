import { test, expect } from "bun:test";
import { readFileSync } from "node:fs";

type Handler = (req: Request) => Promise<Response>;
const compile = (path: string) => new Bun.Transpiler({ loader: "ts" }).transformSync(
  readFileSync(path, "utf8").replace(/^import .*?;\s*$/gm, "").replace(/^export /gm, ""),
);
const env = { SUPABASE_URL: "https://example.invalid", SUPABASE_ANON_KEY: "synthetic-anon", SUPABASE_SERVICE_ROLE_KEY: "synthetic-service", BREVO_API_KEY: "synthetic-brevo", META_CAPI_ACCESS_TOKEN: "synthetic-meta" };
const query = (result: unknown) => {
  const chain: Record<string, unknown> = {};
  for (const key of ["select", "eq", "ilike", "gte", "not", "limit", "order"]) chain[key] = () => chain;
  chain.maybeSingle = () => Promise.resolve(result);
  chain.then = (ok: (r: unknown) => unknown, fail: (e: unknown) => unknown) => Promise.resolve(result).then(ok, fail);
  return chain;
};
const auth = (client: (...args: unknown[]) => unknown) => new Function("Deno", "createClient", "staffWindowOpen", "panelGateOk",
  compile("supabase/functions/_shared/adminAuth.ts") + ";return verifyAdminOrCron;")(
    { env: { get: (key: keyof typeof env) => env[key] } }, client, () => true, async () => true,
  );
const load = (name: string, ports: Record<string, unknown>) => {
  let handler: Handler | undefined;
  const serve = (h: Handler) => { handler = h; };
  const values = {
    Deno: { env: { get: (key: keyof typeof env) => env[key] }, serve }, serve,
    createClient: () => ({}), verifyAdminOrCron: auth(() => ({})),
    ...(name === "send-disclosure-consent-email" ? { escapeHtml: (s: string) => s.replace(/</g, "&lt;") } : {}),
    hasAdvertisingConsent: async () => false, HELD_REASON: "held", classifyCapiResponse: () => ({}),
    fetch: () => { throw new Error("Unexpected outbound request"); }, ...ports,
  };
  new Function(...Object.keys(values), compile(`supabase/functions/${name}/index.ts`))(...Object.values(values));
  if (!handler) throw new Error("Handler was not captured");
  return handler;
};
const request = (body: unknown = {}, headers: Record<string, string> = {}) => new Request("https://example.invalid", {
  method: "POST", headers, body: JSON.stringify(body),
});

test("staff cannot reach bulk provider: actual handler and authorization helper", async () => {
  let sends = 0;
  const client = () => ({ auth: { getUser: async () => ({ data: { user: { id: "staff" } } }) },
    from: () => query({ data: { role: "staff", is_approved: true } }) });
  const handler = load("send-bulk-email", { verifyAdminOrCron: auth(client), fetch: () => { sends++; } });
  const res = await handler(request({ recipients: [{ email: "test@example.invalid" }], subject: "test", htmlContent: "test" }, { Authorization: "Bearer staff-session" }));
  expect(res.status).toBe(403); expect(sends).toBe(0);
});
test("missing CRON_SECRET never opens settlement to anonymous callers", async () => {
  const handler = load("auto-approve-iyzico-orders", {});
  expect((await handler(request())).status).toBe(401);
});
test("internal scheduler token must pass the actual service-only verification", async () => {
  let calls = 0;
  const verify = auth(() => ({ rpc: async (name: string) => { calls++; expect(name).toBe("verify_internal_cron_token"); return { data: true, error: null }; } }));
  expect(await verify(request({}, { "x-internal-cron-token": "a".repeat(64) }))).toEqual({ ok: true });
  expect(calls).toBe(1);
});
test("PBX read-only test requires authentication before diagnostics", async () => {
  const handler = load("freepbx-create-extension", {});
  expect((await handler(request({ action: "test" }))).status).toBe(401);
});
test("unknown recipient cannot trigger disclosure email", async () => {
  let sends = 0;
  const handler = load("send-disclosure-consent-email", {
    createClient: () => ({ from: () => query({ data: null, count: 0 }) }), fetch: () => { sends++; },
  });
  const res = await handler(request({ email: "unknown@example.invalid", fullName: "Forged", consentedAt: "2000-01-01" }));
  expect((await res.json()).skipped).toBe(true); expect(sends).toBe(0);
});
test("forged Meta identity creates no record and no outbound event", async () => {
  let writes = 0, sends = 0;
  const handler = load("meta-capi-event", { createClient: () => ({
    auth: { getUser: async () => ({ data: { user: null } }) },
    from: () => { writes++; throw new Error("Unexpected write"); },
  }), fetch: () => { sends++; } });
  const res = await handler(request({ external_id: "11111111-1111-4111-8111-111111111111" }, { Authorization: "Bearer invalid" }));
  expect((await res.json()).held).toBe(true); expect(writes).toBe(0); expect(sends).toBe(0);
});
test("unregistered referral phone is rejected before WhatsApp transport", async () => {
  let sends = 0;
  const handler = load("send-referral-whatsapp", {
    verifyAdminOrCron: async () => ({ ok: true }),
    createClient: () => ({ from: () => query({ data: [{ phone: "05320000001" }] }) }), fetch: () => { sends++; },
  });
  const res = await handler(request({ specialistName: "Synthetic", specialistPhone: "05320000002", clientName: "Synthetic", clientContact: "05320000003" }));
  expect(res.status).toBe(403); expect(sends).toBe(0);
});