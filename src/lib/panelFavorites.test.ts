import { test } from "node:test";
import assert from "node:assert/strict";
import { ADMIN_FAVORITES, STAFF_FAVORITES, favoritesFor } from "./panelFavorites.ts";

test("personel sık kullanılanlarında istenen altı modül sırasıyla durur", () => {
  assert.deepEqual(STAFF_FAVORITES, [
    "/divan_paneli/uzman-basvurulari",
    "/divan_paneli/client-referrals",
    "/divan_paneli/client-calendar",
    "/divan_paneli/meta-leads",
    "/divan_paneli/quick-register",
    "/divan_paneli/alinan-kayitlar",
  ]);
});

test("personel sık kullanılanlarında yönetici modülleri yer almaz", () => {
  for (const route of ["/divan_paneli/orders", "/divan_paneli/specialists", "/divan_paneli/contracts", "/divan_paneli/legal-proceedings"]) {
    assert.equal(STAFF_FAVORITES.includes(route), false, `${route} personel listesinde olmamalı`);
  }
});

test("yönetici sık kullanılanları personelle değişmez", () => {
  assert.deepEqual(favoritesFor("admin"), ADMIN_FAVORITES);
  assert.deepEqual(ADMIN_FAVORITES, [
    "/divan_paneli/hedef",
    "/divan_paneli/alinan-kayitlar",
    "/divan_paneli/orders",
    "/divan_paneli/specialists",
    "/divan_paneli/contracts",
    "/divan_paneli/legal-proceedings",
    "/divan_paneli/uzman-basvurulari",
    "/divan_paneli/client-referrals",
    "/divan_paneli/meta-leads",
    "/divan_paneli/client-calendar",
  ]);
});

test("hukuk ve muhasebe yönetici listesini görür", () => {
  assert.deepEqual(favoritesFor("legal"), ADMIN_FAVORITES);
  assert.deepEqual(favoritesFor("muhasebe"), ADMIN_FAVORITES);
  assert.deepEqual(favoritesFor(undefined), ADMIN_FAVORITES);
});
