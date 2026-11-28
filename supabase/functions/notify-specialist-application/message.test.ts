import { expect, test } from "bun:test";
import { applicationOffer } from "./message.ts";

test("new applicant monthly package price is 5000 TL", () => {
  expect(applicationOffer.monthlyPrice).toBe(5000);
});

test("new applicant regular package price is 8500 TL", () => {
  expect(applicationOffer.regularPrice).toBe(8500);
});

test("new applicants receive the current package link", () => {
  expect(applicationOffer.packageUrl).toBe("https://doktorumol.com.tr/kayit-linki");
});