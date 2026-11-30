import { assertEquals, assertNotEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { buildInvoice, ettnFor, validTaxNo } from "./birfaturaInvoice.ts";
Deno.test("same order gives same ETTN, different order differs", async () => {
  assertEquals(await ettnFor("a"), await ettnFor("a"));
  assertNotEquals(await ettnFor("a"), await ettnFor("b"));
});
Deno.test("5000 TL incl. KDV splits to 4166.67 + 20%", () => {
  const b = buildInvoice({ orderId: "o", orderDate: "2026-11-30", invoiceDate: "2026-11-30", name: "A", address: "x", city: "y", taxNo: "12345678901", amount: 5000, productName: "Expert OS", paymentType: "Kredi Kartı" }, "e");
  assertEquals(b.invoice.totalPaidTaxExcluding, 4166.67);
  assertEquals(b.invoice.totalPaidTaxIncluding, 5000);
});
Deno.test("placeholder TC rejected", () => { assertEquals(validTaxNo("11111111111"), false); assertEquals(validTaxNo("123"), false); });
