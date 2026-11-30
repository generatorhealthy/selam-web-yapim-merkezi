import { describe, it, expect } from "vitest";
import { isValidTcNo, addressProblem } from "./billingValidation";
describe("TC Kimlik No", () => {
  it("accepts a checksum-valid number", () => expect(isValidTcNo("10000000146")).toBe(true));
  it("rejects random 11 digits", () => expect(isValidTcNo("12345678901")).toBe(false));
  it("rejects repeated digits and leading zero", () => { expect(isValidTcNo("11111111111")).toBe(false); expect(isValidTcNo("01234567890")).toBe(false); });
});
describe("Adres", () => {
  it("accepts a real address", () => expect(addressProblem("Atatürk Mah. Gül Sok. No:12 D:3 Kadıköy")).toBeNull());
  it("rejects junk", () => { expect(addressProblem("asdasdasd")).not.toBeNull(); expect(addressProblem("aaaa bbbb cccc 1111 dddd")).not.toBeNull(); expect(addressProblem("Kadıköy İstanbul Türkiye")).not.toBeNull(); });
});
