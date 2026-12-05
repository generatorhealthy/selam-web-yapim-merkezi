import { test, expect } from "bun:test";
import { disclosureHandler, type DisclosurePorts, type Receipt } from "./candidates/disclosure";
import { referralHandler, type ReferralPorts } from "./candidates/referral";
import { registrationHandler, type RegistrationPorts } from "./candidates/registrationEvent";
import { bulkHandler, type BulkPorts } from "./candidates/bulkEmail";
import type { Actor, Delivery } from "./candidates/authority";

const userId = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const resource = "33333333-3333-4333-8333-333333333333";
const docHash = "a".repeat(64);
const actor: Actor = { id: userId, email: "owner@example.invalid", emailVerified: true, role: "admin", approved: true, gateOpen: true, hoursOpen: true };
const req = (value: unknown) => new Request("https://example.invalid", { method: "POST", body: JSON.stringify(value) });
const ledger = () => {
  const keys = new Set<string>(); const state = new Map<string, string>();
  const ports: Delivery = {
    claim: async (a, r) => { const key = `${a}:${r}`; if (keys.has(key)) return null; keys.add(key); state.set(key, "claimed"); return { id: key }; },
    finish: async (id, s) => { if (state.get(id) === "claimed") state.set(id, s); },
  };
  return { ports, state };
};
const receipt: Receipt = { id: resource, userId, type: "disclosure", action: "disclosure_shown", accepted: true, documentHash: docHash, version: "approved", shownAt: "2026-12-05T12:00:00Z", serverVerified: true };
const disclosure = (overrides: Partial<DisclosurePorts> = {}) => {
  const l = ledger(); const sent: unknown[] = [];
  const p: DisclosurePorts = { ...l.ports, user: async () => actor, receipt: async () => receipt,
    document: async () => ({ hash: docHash, version: "approved", published: true, html: "<p>Approved exact document</p>" }),
    mail: async payload => { sent.push(payload); }, ...overrides };
  return { handler: disclosureHandler(p), sent, state: l.state };
};
test("disclosure rejects anonymous users without reading evidence", async () => {
  let reads = 0; const d = disclosure({ user: async () => null, receipt: async () => { reads++; return receipt; } });
  expect((await d.handler(req({ consentLogId: resource }))).status).toBe(401); expect(reads).toBe(0); expect(d.sent.length).toBe(0);
});
test("disclosure ignores no forged recipient or date: strict body rejects them", async () => {
  const d = disclosure(); expect((await d.handler(req({ consentLogId: resource, email: "victim@example.invalid", consentedAt: "2000-01-01" }))).status).toBe(400); expect(d.sent.length).toBe(0);
});
test("another account's receipt is never mailed", async () => {
  const d = disclosure({ receipt: async () => ({ ...receipt, userId: other }) });
  expect((await d.handler(req({ consentLogId: resource }))).status).toBe(403); expect(d.sent.length).toBe(0);
});
test("unverified historical declaration cannot become notice evidence", async () => {
  const d = disclosure({ receipt: async () => ({ ...receipt, serverVerified: false }) });
  expect((await d.handler(req({ consentLogId: resource }))).status).toBe(403); expect(d.sent.length).toBe(0);
});
test("unpublished document cannot be sent", async () => {
  const d = disclosure({ document: async () => ({ hash: docHash, version: "approved", published: false, html: "candidate" }) });
  expect((await d.handler(req({ consentLogId: resource }))).status).toBe(409); expect(d.sent.length).toBe(0);
});
test("20 concurrent disclosure calls deliver once to the verified account", async () => {
  const d = disclosure(); await Promise.all(Array.from({ length: 20 }, () => d.handler(req({ consentLogId: resource }))));
  expect(d.sent.length).toBe(1); expect(d.sent[0]).toMatchObject({ sender: "info@doktorumol.com.tr", to: "owner@example.invalid" });
});
test("uncertain provider outcome stays consumed with no automatic resend", async () => {
  let attempts = 0; const d = disclosure({ mail: async () => { attempts++; throw new Error("timeout"); } });
  expect((await d.handler(req({ consentLogId: resource }))).status).toBe(503);
  await d.handler(req({ consentLogId: resource })); expect(attempts).toBe(1); expect([...d.state.values()]).toEqual(["unknown"]);
});
const referral = (overrides: Partial<ReferralPorts> = {}) => {
  const l = ledger(); const sent: { phone: string; text: string }[] = [];
  const p: ReferralPorts = { ...l.ports, actor: async () => actor,
    referral: async () => ({ id: resource, specialistId: other, isReferred: true, clientName: "Stored", clientSurname: "Client", clientContact: "05320000003", consultationType: "online" }),
    specialist: async () => ({ id: other, name: "Stored Specialist", phone: "05320000001", profileOnly: false }),
    whatsapp: async payload => { sent.push(payload); }, ...overrides };
  return { handler: referralHandler(p), sent };
};
test("referral sends only server-read recipient and client fields", async () => {
  const r = referral(); expect((await r.handler(req({ referralId: resource }))).status).toBe(200);
  expect(r.sent[0]?.phone).toBe("905320000001"); expect(r.sent[0]?.text).toContain("Stored Client");
});
test("referral rejects caller-overridden specialist and client", async () => {
  const r = referral(); expect((await r.handler(req({ referralId: resource, specialistPhone: "05320000002", clientName: "Forged" }))).status).toBe(400); expect(r.sent.length).toBe(0);
});
test("wrong specialist mapping is rejected", async () => {
  const r = referral({ specialist: async () => ({ id: userId, name: "Wrong", phone: "05320000002", profileOnly: false }) });
  expect((await r.handler(req({ referralId: resource }))).status).toBe(403); expect(r.sent.length).toBe(0);
});
test("withdrawn staff approval or closed server-hours cannot send", async () => {
  for (const a of [{ ...actor, approved: false }, { ...actor, role: "staff" as const, hoursOpen: false }, { ...actor, gateOpen: false }]) {
    const r = referral({ actor: async () => a }); expect((await r.handler(req({ referralId: resource }))).status).toBe(403); expect(r.sent.length).toBe(0);
  }
});
test("profile-only specialists cannot receive referral notices", async () => {
  const r = referral({ specialist: async () => ({ id: other, name: "Stored", phone: "05320000001", profileOnly: true }) });
  expect((await r.handler(req({ referralId: resource }))).status).toBe(403); expect(r.sent.length).toBe(0);
});
test("20 concurrent referral requests cannot duplicate WhatsApp", async () => {
  const r = referral(); await Promise.all(Array.from({ length: 20 }, () => r.handler(req({ referralId: resource })))); expect(r.sent.length).toBe(1);
});
const registration = (overrides: Partial<RegistrationPorts> = {}) => {
  const calls: unknown[] = [];
  const p: RegistrationPorts = { user: async () => actor, registration: async () => ({ id: resource, userId, createdAt: "2026-12-05T12:00:00Z" }),
    enqueue: async (...args) => { calls.push(args); return "created"; }, ...overrides };
  return { handler: registrationHandler(p), calls };
};
test("Meta cannot accept personal fields, external identity or a Purchase claim", async () => {
  for (const extra of [{ email: "victim@example.invalid" }, { external_id: other }, { eventName: "Purchase" }]) {
    const r = registration(); expect((await r.handler(req({ registrationId: resource, eventName: "Lead", ...extra }))).status).toBe(400); expect(r.calls.length).toBe(0);
  }
});
test("Meta cannot enqueue another user's registration", async () => {
  const r = registration({ registration: async () => ({ id: resource, userId: other, createdAt: "2026-12-05T12:00:00Z" }) });
  expect((await r.handler(req({ registrationId: resource, eventName: "Lead" }))).status).toBe(403); expect(r.calls.length).toBe(0);
});
test("missing advertising receipt remains held; signed-in flow is not called sent", async () => {
  const r = registration({ enqueue: async () => "held" });
  const res = await r.handler(req({ registrationId: resource, eventName: "CompleteRegistration" }));
  expect(await res.json()).toMatchObject({ success: false, held: true, queued: false });
});
const bulk = (overrides: Partial<BulkPorts> = {}) => {
  const l = ledger(); const sent: unknown[] = [];
  const p: BulkPorts = { ...l.ports, actor: async () => actor,
    batch: async () => ({ id: resource, approvedBy: userId, approved: true, subject: "Stored", html: "Stored body", recipients: [{ email: "approved@example.invalid" }] }),
    mail: async payload => { sent.push(payload); }, ...overrides };
  return { handler: bulkHandler(p), sent };
};
test("bulk send requires stored admin approval, not a client recipient list", async () => {
  const b = bulk(); expect((await b.handler(req({ batchId: resource, recipients: [{ email: "victim@example.invalid" }] }))).status).toBe(400); expect(b.sent.length).toBe(0);
});
test("staff and another admin's batch cannot be used", async () => {
  const b = bulk({ actor: async () => ({ ...actor, role: "staff" }) });
  expect((await b.handler(req({ batchId: resource }))).status).toBe(403); expect(b.sent.length).toBe(0);
  const otherBatch = bulk({ batch: async () => ({ id: resource, approvedBy: other, approved: true, subject: "test", html: "test", recipients: [{ email: "approved@example.invalid" }] }) });
  expect((await otherBatch.handler(req({ batchId: resource }))).status).toBe(403); expect(otherBatch.sent.length).toBe(0);
});
test("bulk approval is consumed once under 20 concurrent requests", async () => {
  const b = bulk(); await Promise.all(Array.from({ length: 20 }, () => b.handler(req({ batchId: resource })))); expect(b.sent.length).toBe(1);
});