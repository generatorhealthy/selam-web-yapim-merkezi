import { approvedActor, body, deliver, email, json, methodResponse, uuid, type Actor, type Delivery } from "./authority";

export type Batch = { id: string; approvedBy: string; approved: boolean; subject: string; html: string; recipients: { email: string; name?: string }[] };
export type BulkPorts = Delivery & {
  actor: (req: Request) => Promise<Actor | null>;
  batch: (id: string, actorId: string) => Promise<Batch | null>;
  mail: (payload: { sender: string; recipient: string; name?: string; subject: string; html: string }) => Promise<void>;
};
export function bulkHandler(p: BulkPorts) {
  return async (req: Request) => {
    const method = methodResponse(req); if (method) return method;
    const a = await p.actor(req).catch(() => null);
    if (!a || !approvedActor(a) || a.role !== "admin" || !uuid(a.id)) return json(403, { error: "admin_required" });
    const b = await body(req, ["batchId"]);
    if (!b || !uuid(b.batchId)) return json(400, { error: "approved_batch_required" });
    const batch = await p.batch(b.batchId, a.id).catch(() => null);
    if (!batch || batch.id !== b.batchId || batch.approvedBy !== a.id || !batch.approved) return json(403, { error: "batch_unavailable" });
    if (!batch.subject.trim() || batch.subject.length > 250 || !batch.html.trim() || batch.html.length > 200000
      || !Array.isArray(batch.recipients) || batch.recipients.length < 1 || batch.recipients.length > 500
      || batch.recipients.some(r => !email(r.email) || (r.name !== undefined && r.name.length > 200))) return json(400, { error: "invalid_batch" });
    const recipients = new Map(batch.recipients.map(r => [r.email.trim().toLowerCase(), r]));
    return deliver(p, "bulk_email", batch.id, a.id, async () => {
      for (const [to, r] of recipients) {
        await p.mail({ sender: "info@doktorumol.com.tr", recipient: to, name: r.name, subject: batch.subject, html: batch.html });
      }
    });
  };
}