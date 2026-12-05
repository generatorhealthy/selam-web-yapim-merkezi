/** Candidate only: no application imports or deployed entrypoints. */
export type User = { id: string; email: string; emailVerified: boolean };
export type Actor = User & { role: "admin" | "staff"; approved: boolean; hoursOpen: boolean; gateOpen: boolean };
export type Claim = { id: string } | null;
export type Delivery = {
  claim: (action: string, resource: string, actor: string) => Promise<Claim>;
  finish: (id: string, state: "sent" | "unknown") => Promise<void>;
};
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info" };
export const json = (status: number, body: unknown) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json" },
});
export const methodResponse = (req: Request): Response | null => req.method === "OPTIONS"
  ? new Response("ok", { headers: cors }) : req.method !== "POST" ? json(405, { error: "method" }) : null;
export const uuid = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
export const email = (v: unknown): v is string => typeof v === "string" && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const hash = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
export const approvedActor = (a: Actor | null) => !!a && a.emailVerified && a.approved && a.gateOpen && (a.role === "admin" || (a.role === "staff" && a.hoursOpen));
export const escapeHtml = (v: string) => v.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));

export async function body(req: Request, allowed: readonly string[]): Promise<Record<string, unknown> | null> {
  try {
    const text = await req.text();
    if (text.length > 4096) return null;
    const b: unknown = JSON.parse(text);
    if (!b || typeof b !== "object" || Array.isArray(b)) return null;
    if (Object.keys(b).some(k => !allowed.includes(k))) return null;
    return b as Record<string, unknown>;
  } catch { return null; }
}

/** SQL claim must commit before any provider call; uncertainty never releases it. */
export async function deliver(p: Delivery, action: string, resource: string, actor: string, send: () => Promise<void>) {
  let claimed: Claim;
  try { claimed = await p.claim(action, resource, actor); } catch { return json(503, { error: "claim_unavailable", retryable: false }); }
  if (!claimed) return json(200, { success: false, consumed: true, retryable: false });
  try {
    await send();
    await p.finish(claimed.id, "sent");
    return json(200, { success: true });
  } catch {
    await p.finish(claimed.id, "unknown").catch(() => undefined);
    return json(503, { error: "delivery_unknown", retryable: false });
  }
}