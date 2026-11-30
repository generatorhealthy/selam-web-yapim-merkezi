import { test } from "node:test";
import assert from "node:assert/strict";
import { legalStage, profileSections, paymentMethodLabel } from "./panelPresentation.ts";

test("profil gücü boş kaynakları tamamlanmış saymaz", () => {
  assert.equal(profileSections({}).filter(s => s.complete).length, 0);
  assert.equal(profileSections({ name: "Uzman", bio: "Biyografi", faq: "[]" }).filter(s => s.complete).length, 1);
});
test("hukuki süreç görünümü mevcut durumu izler", () => {
  assert.deepEqual(["YENİ_İCRA_TALEBİ", "İCRA_AÇILDI", "İTİRAZ_ETTİ", "KESİNLEŞTİ", "İCRA_TAMAMLANDI"].map(legalStage), [0, 1, 2, 3, 4]);
  assert.equal(legalStage("ARABULUCULUK_SÜRECİNDE"), 2);
});
test("ödeme yöntemi Türkçe gösterilir", () => {
  assert.equal(paymentMethodLabel("bank_transfer"), "Banka Havalesi");
  assert.equal(paymentMethodLabel("credit_card"), "Kredi Kartı");
});test("profil videosu profil gücüne sayılır", () => {
  const video = (n: number) => profileSections({ video_count: n }).find(s => s.label === "Profil videosu")?.complete;
  assert.equal(video(0), false);
  assert.equal(video(1), true);
});
