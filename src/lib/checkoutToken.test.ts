import { test } from "node:test";
import assert from "node:assert/strict";
import { createCheckoutToken, sha256Hex } from "./checkoutToken.ts";

test("card checkout secret is long, URL-safe and unique", () => {
  const t = createCheckoutToken();
  assert.match(t, /^[A-Za-z0-9_-]{32,128}$/);
  assert.notEqual(createCheckoutToken(), t);
});

test("secret hashes to the 64-char hex the database requires", async () => {
  assert.equal(await sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
