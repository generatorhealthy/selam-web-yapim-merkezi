import { test } from "node:test";
import assert from "node:assert/strict";
import { pickRandomItems } from "./randomSelection.ts";

test("ana sayfa için dört farklı uzman seçilir ve kaynak liste korunur", () => {
  const pool = Array.from({ length: 12 }, (_, index) => ({ id: index + 1 }));
  const original = [...pool];
  const selected = pickRandomItems(pool, 4, () => 0.5);
  assert.equal(selected.length, 4);
  assert.equal(new Set(selected.map((expert) => expert.id)).size, 4);
  assert.deepEqual(pool, original);
});

test("dörtten az uzman varsa sahte profil eklenmez", () => {
  assert.deepEqual(pickRandomItems([{ id: 1 }], 4), [{ id: 1 }]);
  assert.deepEqual(pickRandomItems([], 4), []);
});