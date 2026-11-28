import { test } from "node:test";
import assert from "node:assert/strict";
import { PANEL_PAGE_SIZE, nextVisibleCount, hasMoreToLoad } from "./visiblePaging.ts";

// Kural: panel listeleri açıldığında ilk 50 kaydı gösterir,
// aşağı kaydırdıkça 50'şer daha ekler ve toplamı geçmez.

test("açılışta ilk 50 kayıt gösterilir", () => {
  assert.equal(PANEL_PAGE_SIZE, 50);
});

test("kaydırdıkça 50şer artar", () => {
  assert.equal(nextVisibleCount(50, 1994), 100);
  assert.equal(nextVisibleCount(100, 1994), 150);
});

test("sona gelince toplam kayıt sayısı geçilmez", () => {
  assert.equal(nextVisibleCount(1990, 1994), 1994);
  assert.equal(nextVisibleCount(1994, 1994), 1994);
});

test("kalan kayıt olup olmadığı doğru bulunur", () => {
  assert.equal(hasMoreToLoad(50, 1994), true);
  assert.equal(hasMoreToLoad(1994, 1994), false);
  assert.equal(hasMoreToLoad(50, 12), false);
});
