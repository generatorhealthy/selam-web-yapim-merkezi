import { approvedActor, body, deliver, json, methodResponse, uuid, type Actor, type Delivery } from "./authority";

export type Referral = { id: string; specialistId: string; isReferred: boolean; clientName: string; clientSurname: string; clientContact: string; consultationType: "online" | "face_to_face" };
export type Specialist = { id: string; name: string; phone: string; profileOnly: boolean };
export type ReferralPorts = Delivery & {
  actor: (req: Request) => Promise<Actor | null>;
  // Read under this actor's current RLS; not an unscoped service-role lookup.
  referral: (id: string, actor: Actor) => Promise<Referral | null>;
  specialist: (id: string, actor: Actor) => Promise<Specialist | null>;
  whatsapp: (payload: { phone: string; text: string }) => Promise<void>;
};
const phone = (raw: string) => {
  const v = raw.replace(/\D/g, "");
  if (/^905\d{9}$/.test(v)) return v;
  if (/^05\d{9}$/.test(v)) return `9${v}`;
  if (/^5\d{9}$/.test(v)) return `90${v}`;
  return null;
};
export function referralHandler(p: ReferralPorts) {
  return async (req: Request) => {
    const method = methodResponse(req); if (method) return method;
    const a = await p.actor(req).catch(() => null);
    if (!a || !approvedActor(a) || !uuid(a.id)) return json(403, { error: "authority_required" });
    const b = await body(req, ["referralId"]);
    if (!b || !uuid(b.referralId)) return json(400, { error: "referral_required" });
    const r = await p.referral(b.referralId, a).catch(() => null);
    if (!r || r.id !== b.referralId || !r.isReferred || !uuid(r.specialistId)) return json(403, { error: "referral_unavailable" });
    const s = await p.specialist(r.specialistId, a).catch(() => null);
    if (!s || s.id !== r.specialistId || s.profileOnly || !s.name || !r.clientName || !r.clientContact) return json(403, { error: "specialist_unavailable" });
    const to = phone(s.phone);
    if (!to) return json(409, { error: "recipient_unavailable" });
    return deliver(p, "referral_whatsapp", r.id, a.id, () => p.whatsapp({ phone: to,
      text: `${s.name} merhaba,\n\nTarafınıza yeni bir danışan yönlendirmesi yapılmıştır.\nAd Soyad: ${r.clientName} ${r.clientSurname}\nİletişim: ${r.clientContact}\nDanışmanlık Türü: ${r.consultationType === "face_to_face" ? "Yüz Yüze Danışmanlık" : "Online Danışmanlık"}\n\nDoktorum Ol`,
    }));
  };
}