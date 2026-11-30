import { test } from "node:test";
import assert from "node:assert/strict";
import { isValidTcNo, addressProblem } from "./billingValidation.ts";
test("geçerli TC kabul edilir", () => assert.equal(isValidTcNo("10000000146"), true));
test("rastgele 11 hane reddedilir", () => assert.equal(isValidTcNo("12345678901"), false));
test("tekrarlı ve 0 ile başlayan TC reddedilir", () => { assert.equal(isValidTcNo("11111111111"), false); assert.equal(isValidTcNo("01234567890"), false); });
test("gerçek adres kabul edilir", () => assert.equal(addressProblem("Atatürk Mah. Gül Sok. No:12 D:3 Kadıköy"), null));
test("anlamsız adres reddedilir", () => { for (const a of ["asdasdasd", "aaaa bbbb cccc 1111 dddd", "Kadıköy İstanbul Türkiye"]) assert.notEqual(addressProblem(a), null); });
