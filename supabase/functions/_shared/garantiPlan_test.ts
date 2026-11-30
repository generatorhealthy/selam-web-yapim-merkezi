import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { remainingPayments } from "./garantiPlan.ts";
Deno.test("7. ay ödendi, 8. ay ödeniyor → 5 çekim", () => assertEquals(remainingPayments(8), 5));
Deno.test("2. ay ödeniyor → 11 çekim", () => assertEquals(remainingPayments(2), 11));
Deno.test("12. ay ödeniyor → 1 çekim", () => assertEquals(remainingPayments(12), 1));
Deno.test("13. ay yeni yıl → 12 çekim", () => assertEquals(remainingPayments(13), 12));
Deno.test("geçersiz ay → 0", () => assertEquals(remainingPayments(0), 0));
