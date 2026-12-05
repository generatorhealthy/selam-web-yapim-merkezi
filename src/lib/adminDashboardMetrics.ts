import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export const NEW_APPLICATION_STATUS = "yeni";
export const NEW_EXPERT_LEAD_STATUS = "new";
export const PENDING_ORDER_STATUS = "pending";

export function istanbulDay(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(date);
}

export function dashboardDays(now = new Date()) {
  const today = istanbulDay(now);
  const midnight = new Date(`${today}T00:00:00+03:00`).getTime();
  return Array.from({ length: 7 }, (_, i) => {
    const start = new Date(midnight + (i - 6) * 86400000);
    return { day: istanbulDay(start), start: start.toISOString(), end: new Date(start.getTime() + 86400000).toISOString() };
  });
}

type Registration = { email: string | null; created_at: string };
type Order = { customer_email: string; created_at: string };
const emailKey = (email: string | null) => email?.trim().toLowerCase() ?? "";

// A new registrant counts on the day they place an order if they signed up within the previous 7 days
// (someone who registers late at night and orders the next morning is still a new sign-up).
export const NEW_REGISTRANT_WINDOW_MS = 7 * 86400000;
export function registeredOrderingSeries(days: ReturnType<typeof dashboardDays>, registrations: Registration[], orders: Order[]) {
  const registeredAt = new Map<string, number>();
  for (const r of registrations) {
    const key = emailKey(r.email);
    if (key) registeredAt.set(key, Math.max(registeredAt.get(key) ?? 0, new Date(r.created_at).getTime()));
  }
  return days.map(({ day }) => new Set(orders.filter((o) => {
    const key = emailKey(o.customer_email);
    const at = new Date(o.created_at).getTime();
    const reg = registeredAt.get(key);
    return istanbulDay(new Date(o.created_at)) === day && reg !== undefined && reg <= at && at - reg <= NEW_REGISTRANT_WINDOW_MS;
  }).map((o) => emailKey(o.customer_email))).size);
}

// Read only narrow fields, and page until exhausted rather than trusting the 1,000-row API limit.
export async function dashboardRows<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[] | null> {
  const result: T[] = [];
  for (let from = 0; ; from += 1000) {
    const response = await page(from, from + 999);
    if (response.error) return null;
    const rows = response.data ?? [];
    result.push(...rows);
    if (rows.length < 1000) return result;
  }
}

export async function loadDashboardMetrics(client: Pick<SupabaseClient<Database>, "from">, now = new Date()) {
  const days = dashboardDays(now);
  const firstDay = days[0];
  const today = days[6];
  if (!firstDay || !today) throw new Error("Gün aralığı oluşturulamadı");
  const count = async (query: PromiseLike<{ count: number | null; error: unknown }>) => {
    const result = await query;
    return result.error ? null : result.count ?? 0;
  };
  const dailyCounts = (query: (start: string, end: string) => PromiseLike<{ count: number | null; error: unknown }>) =>
    Promise.all(days.map((day) => count(query(day.start, day.end)))).then((values) => values.some((v) => v === null) ? null : values as number[]);

  const [referrals, apps, newApplications, pendingOrders, pendingSeries, registrations, orders] = await Promise.all([
    dailyCounts((start, end) => client.from("client_referrals").select("id", { count: "exact", head: true }).eq("is_referred", true).gte("referred_at", start).lt("referred_at", end)),
    dailyCounts((start, end) => client.from("uzman_basvurulari").select("id", { count: "exact", head: true }).eq("status", NEW_EXPERT_LEAD_STATUS).gte("created_at", start).lt("created_at", end)),
    count(client.from("uzman_basvurulari").select("id", { count: "exact", head: true }).eq("status", NEW_EXPERT_LEAD_STATUS)),
    count(client.from("orders").select("id", { count: "exact", head: true }).eq("status", PENDING_ORDER_STATUS).is("deleted_at", null)),
    dailyCounts((start, end) => client.from("orders").select("id", { count: "exact", head: true }).eq("status", PENDING_ORDER_STATUS).is("deleted_at", null).gte("created_at", start).lt("created_at", end)),
    dashboardRows<Registration>((from, to) => client.from("user_profiles").select("email,created_at").eq("role", "specialist").gte("created_at", new Date(new Date(firstDay.start).getTime() - NEW_REGISTRANT_WINDOW_MS).toISOString()).lt("created_at", today.end).order("id").range(from, to)),
    dashboardRows<Order>((from, to) => client.from("orders").select("customer_email,created_at").is("deleted_at", null).neq("status", "cancelled").gte("created_at", firstDay.start).lt("created_at", today.end).order("id").range(from, to)),
  ]);
  const newCustomers = registrations && orders ? registeredOrderingSeries(days, registrations, orders) : null;
  return { referrals, referralsToday: referrals?.[6] ?? null, apps, newApplications, pendingOrders, pendingSeries, newCustomers, newCustomersToday: newCustomers?.[6] ?? null };
}