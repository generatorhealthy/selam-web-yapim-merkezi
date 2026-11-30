import { test } from "node:test";
import assert from "node:assert/strict";
import { orderAnnouncementText } from "./orderAnnouncer.ts";
test("müşterinin adını ve soyadını söyler", () => {
  assert.equal(orderAnnouncementText("  Ayşe   Yılmaz "), "Yeni sipariş. Ayşe Yılmaz sipariş geçti.");
});
test("isim yoksa genel duyuru yapar", () => {
  assert.equal(orderAnnouncementText(null), "Yeni sipariş geçti.");
});
