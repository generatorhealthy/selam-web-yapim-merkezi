import { describe, expect, it } from "vitest";
import { orderAnnouncementText } from "./orderAnnouncer";
describe("orderAnnouncementText", () => {
  it("müşterinin adını ve soyadını söyler", () => {
    expect(orderAnnouncementText("  Ayşe   Yılmaz ")).toBe("Yeni sipariş. Ayşe Yılmaz sipariş geçti.");
  });
  it("isim yoksa genel duyuru yapar", () => {
    expect(orderAnnouncementText(null)).toBe("Yeni sipariş geçti.");
  });
});
