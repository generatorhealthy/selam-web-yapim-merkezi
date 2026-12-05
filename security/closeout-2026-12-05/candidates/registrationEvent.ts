import { body, email, json, methodResponse, uuid, type User } from "./authority";

export type Registration = { id: string; userId: string; createdAt: string };
export type RegistrationPorts = {
  user: (req: Request) => Promise<User | null>;
  registration: (id: string, userId: string) => Promise<Registration | null>;
  // Service-only SQL derives the time and verifies receipted consent inside the INSERT transaction.
  enqueue: (userId: string, registrationId: string, name: "Lead" | "CompleteRegistration") => Promise<"created" | "duplicate" | "held">;
};
export function registrationHandler(p: RegistrationPorts) {
  return async (req: Request) => {
    const method = methodResponse(req); if (method) return method;
    const u = await p.user(req).catch(() => null);
    if (!u || !u.emailVerified || !uuid(u.id) || !email(u.email)) return json(401, { error: "verified_identity_required" });
    const b = await body(req, ["registrationId", "eventName"]);
    if (!b || !uuid(b.registrationId) || !["Lead", "CompleteRegistration"].includes(String(b.eventName))) return json(400, { error: "registration_event_required" });
    const r = await p.registration(b.registrationId, u.id).catch(() => null);
    if (!r || r.id !== b.registrationId || r.userId !== u.id || !Number.isFinite(Date.parse(r.createdAt))) return json(403, { error: "registration_unavailable" });
    try {
      const state = await p.enqueue(u.id, r.id, b.eventName as "Lead" | "CompleteRegistration");
      return json(200, { success: state !== "held", queued: state === "created", duplicate: state === "duplicate", held: state === "held" });
    } catch { return json(503, { error: "queue_unavailable" }); }
  };
}