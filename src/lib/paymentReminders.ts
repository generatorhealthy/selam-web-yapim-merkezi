/** Subscription payment reminder rules shared by the specialist panel. */
export const BANK_ACCOUNT = { holder: "DOKTORUM OL BİLGİ VE TEKNOLOJİ HİZMETLERİ", iban: "TR95 0004 6007 2188 8000 3848 15" };

const istanbulDay = (d: Date) => new Date(d.toLocaleString("en-US", { timeZone: "Europe/Istanbul" })).setHours(0, 0, 0, 0);

/** A pending monthly order is overdue once at least one full day has passed since its payment day (Istanbul calendar). */
export function overdueOrder<T extends { status?: string | null; created_at?: string | null; deleted_at?: string | null }>(orders: T[], now = new Date()): T | null {
  const today = istanbulDay(now);
  return orders.filter(o => o.status === "pending" && !o.deleted_at && o.created_at)
    .find(o => today - istanbulDay(new Date(o.created_at as string)) >= 86400000) ?? null;
}
