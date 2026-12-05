import { test } from "node:test";
import assert from "node:assert/strict";
import { dashboardDays, dashboardRows, loadDashboardMetrics, registeredOrderingSeries } from "./adminDashboardMetrics";

test("daily metrics start at Istanbul midnight, not UTC midnight", () => {
  const days = dashboardDays(new Date("2026-11-28T21:15:00Z"));
  assert.deepEqual(days[6], { day: "2026-11-29", start: "2026-11-28T21:00:00.000Z", end: "2026-11-29T21:00:00.000Z" });
});

test("recent registrations with orders today count each person once", () => {
  const days = dashboardDays(new Date("2026-11-28T14:22:00Z"));
  const registrations = [
    { email: "new@example.test", created_at: "2026-11-27T21:00:00Z" },
    { email: "old@example.test", created_at: "2026-11-27T20:59:59Z" },
    { email: "no-order@example.test", created_at: "2026-11-28T10:00:00Z" },
  ];
  const orders = [
    { customer_email: "NEW@example.test", created_at: "2026-11-28T10:00:00Z" },
    { customer_email: "new@example.test", created_at: "2026-11-28T11:00:00Z" },
    { customer_email: "old@example.test", created_at: "2026-11-28T10:00:00Z" },
  ];
  assert.equal(registeredOrderingSeries(days, registrations, orders)[6], 2);
});

test("a sign-up from last night ordering today counts; one older than 7 days does not", () => {
  const days = dashboardDays(new Date("2026-12-05T12:00:00Z"));
  const registrations = [
    { email: "nurhayat@example.test", created_at: "2026-12-04T17:12:00Z" },
    { email: "veteran@example.test", created_at: "2026-11-20T10:00:00Z" },
  ];
  const orders = [
    { customer_email: "nurhayat@example.test", created_at: "2026-12-05T11:36:00Z" },
    { customer_email: "veteran@example.test", created_at: "2026-12-05T09:00:00Z" },
  ];
  assert.equal(registeredOrderingSeries(days, registrations, orders)[6], 1);
});

async function metricsFixture() {
  const calls: { table: string; filters: unknown[][] }[] = [];
  const client = { from(table: string) {
    const call = { table, filters: [] as unknown[][] };
    calls.push(call);
    const chain = {
      select() { return chain; },
      eq(...args: unknown[]) { call.filters.push(["eq", ...args]); return chain; },
      neq(...args: unknown[]) { call.filters.push(["neq", ...args]); return chain; },
      is(...args: unknown[]) { call.filters.push(["is", ...args]); return chain; },
      gte(...args: unknown[]) { call.filters.push(["gte", ...args]); return chain; },
      lt(...args: unknown[]) { call.filters.push(["lt", ...args]); return chain; },
      order() { return chain; }, range() { return chain; },
      then(resolve: (value: unknown) => unknown) { return Promise.resolve({ count: 12, data: [], error: null }).then(resolve); },
    };
    return chain;
  } };
  const metrics = await loadDashboardMetrics(client as unknown as Parameters<typeof loadDashboardMetrics>[0], new Date("2026-11-28T14:22:00Z"));
  return { calls, metrics };
}

test("daily referrals count only real referred clients using referred_at", async () => {
  const { calls, metrics } = await metricsFixture();
  assert.equal(metrics.referralsToday, 12);
  const referrals = calls.filter((c) => c.table === "client_referrals");
  assert.equal(referrals.length, 7);
  assert.ok(referrals.every((c) => c.filters.some((f) => JSON.stringify(f) === JSON.stringify(["eq", "is_referred", true]))));
  assert.ok(referrals.every((c) => c.filters.some((f) => f[0] === "gte" && f[1] === "referred_at")));
});

test("new expert applications match the new leads card without a date restriction", async () => {
  const { calls, metrics } = await metricsFixture();
  assert.equal(metrics.newApplications, 12);
  const apps = calls.filter((c) => c.table === "uzman_basvurulari");
  assert.equal(apps.length, 8);
  assert.ok(apps.every((c) => c.filters.some((f) => JSON.stringify(f) === JSON.stringify(["eq", "status", "new"]))));
  assert.equal(apps.filter((c) => !c.filters.some((f) => f[0] === "gte")).length, 1);
});

test("payment pending counts all unpaid nondeleted orders regardless of date or payment method", async () => {
  const { calls, metrics } = await metricsFixture();
  assert.equal(metrics.pendingOrders, 12);
  const pending = calls.find((c) => c.table === "orders" && c.filters.some((f) => f[1] === "status" && f[2] === "pending") && !c.filters.some((f) => f[0] === "gte"));
  assert.ok(pending);
  assert.ok(pending.filters.some((f) => JSON.stringify(f) === JSON.stringify(["is", "deleted_at", null])));
  assert.ok(!pending.filters.some((f) => f[1] === "payment_method"));
});

test("registration and order reads continue beyond 1000 rows and fail closed on errors", async () => {
  const ranges: number[][] = [];
  const rows = await dashboardRows<number>(async (from, to) => {
    ranges.push([from, to]);
    return { data: from === 0 ? Array.from({ length: 1000 }, (_, i) => i) : [1000], error: null };
  });
  assert.equal(rows?.length, 1001);
  assert.deepEqual(ranges, [[0, 999], [1000, 1999]]);
  assert.equal(await dashboardRows(async () => ({ data: null, error: "unavailable" })), null);
});