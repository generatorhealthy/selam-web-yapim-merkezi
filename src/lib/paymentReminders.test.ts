import { test } from "node:test";
import assert from "node:assert/strict";
import { overdueOrder } from "./paymentReminders.ts";

const now = new Date("2026-11-30T09:00:00+03:00");
test("ödeme günü geçmeyen bekleyen sipariş uyarı çıkarmaz", () => {
  assert.equal(overdueOrder([{ status: "pending", created_at: "2026-11-30T08:00:00+03:00" }], now), null);
});
test("ödeme gününden 1 gün sonra ödenmemişse uyarı çıkar", () => {
  assert.notEqual(overdueOrder([{ status: "pending", created_at: "2026-11-29T23:30:00+03:00" }], now), null);
});
test("onaylanmış sipariş uyarı çıkarmaz", () => {
  assert.equal(overdueOrder([{ status: "approved", created_at: "2026-11-01T10:00:00+03:00" }], now), null);
});
