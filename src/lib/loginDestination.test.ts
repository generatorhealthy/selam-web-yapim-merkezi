import { test } from "node:test";
import assert from "node:assert/strict";
import { doctorPanelLoginPath, requestedDoctorDestination, resolveLoginDestination } from "./loginDestination.ts";

const loginSearch = `?next=${encodeURIComponent("/doktor-paneli?odeme=kart")}`;

test("kart bağlantısı giriş adresinde uzman ödeme hedefini korur", () => {
  assert.equal(
    doctorPanelLoginPath("?odeme=kart"),
    `/giris-yap?next=${encodeURIComponent("/doktor-paneli?odeme=kart")}`,
  );
});

test("şifre veya SMS sonrası uzman ödeme penceresine döner", () => {
  assert.equal(resolveLoginDestination("/doktor-paneli", loginSearch), "/doktor-paneli?odeme=kart");
  assert.equal(requestedDoctorDestination(loginSearch), "/doktor-paneli?odeme=kart");
});

test("danışan girişinde uzman hedefi uygulanmaz", () => {
  assert.equal(resolveLoginDestination("/danisan-paneli", loginSearch), "/danisan-paneli");
});

test("dış siteye veya başka panele açık yönlendirme yapılmaz", () => {
  assert.equal(requestedDoctorDestination(`?next=${encodeURIComponent("https://example.com/doktor-paneli?odeme=kart")}`), null);
  assert.equal(requestedDoctorDestination(`?next=${encodeURIComponent("//example.com/doktor-paneli")}`), null);
  assert.equal(requestedDoctorDestination(`?next=${encodeURIComponent("/divan_paneli/dashboard")}`), null);
});

test("normal panel girişi mevcut davranışını korur", () => {
  assert.equal(doctorPanelLoginPath(""), "/giris-yap");
  assert.equal(resolveLoginDestination("/doktor-paneli", ""), "/doktor-paneli");
});
