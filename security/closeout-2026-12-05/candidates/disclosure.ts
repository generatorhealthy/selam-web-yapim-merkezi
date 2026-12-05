import { body, deliver, email, escapeHtml, hash, json, methodResponse, uuid, type Delivery, type User } from "./authority";

export type Receipt = { id: string; userId: string; type: string; action: string; accepted: boolean; documentHash: string; version: string; shownAt: string; serverVerified: boolean };
export type Document = { hash: string; version: string; published: boolean; html: string };
export type DisclosurePorts = Delivery & {
  user: (req: Request) => Promise<User | null>;
  receipt: (id: string, userId: string) => Promise<Receipt | null>;
  document: (hash: string, version: string) => Promise<Document | null>;
  mail: (payload: { sender: string; to: string; subject: string; html: string }) => Promise<void>;
};
export function disclosureHandler(p: DisclosurePorts) {
  return async (req: Request) => {
    const method = methodResponse(req); if (method) return method;
    const u = await p.user(req).catch(() => null);
    if (!u || !u.emailVerified || !uuid(u.id) || !email(u.email)) return json(401, { error: "verified_identity_required" });
    // Never parse legacy caller-supplied recipient, name, date or document text.
    const b = await body(req, ["consentLogId"]);
    if (!b || !uuid(b.consentLogId)) return json(400, { error: "receipt_required" });
    const r = await p.receipt(b.consentLogId, u.id).catch(() => null);
    if (!r || r.id !== b.consentLogId || r.userId !== u.id || !r.serverVerified || !r.accepted
      || r.type !== "disclosure" || r.action !== "disclosure_shown" || !hash(r.documentHash)
      || !Number.isFinite(Date.parse(r.shownAt))) return json(403, { error: "verified_disclosure_required" });
    const d = await p.document(r.documentHash, r.version).catch(() => null);
    if (!d || !d.published || d.hash !== r.documentHash || d.version !== r.version) return json(409, { error: "document_unavailable" });
    const recipient = u.email.trim().toLowerCase();
    return deliver(p, "disclosure", r.id, u.id, () => p.mail({
      sender: "info@doktorumol.com.tr", to: recipient,
      subject: "Aydınlatma metni bilgilendirmesi — Doktorum Ol",
      // A presentation receipt is not an express-consent approval.
      html: `<p>Aydınlatma metninin kayıtlarınıza yönelik nüshasıdır.</p><p>Gösterim zamanı: ${escapeHtml(r.shownAt)}</p><p>E-posta: ${escapeHtml(recipient)}</p>${d.html}`,
    }));
  };
}