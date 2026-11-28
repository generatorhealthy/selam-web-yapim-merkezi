import { test } from "node:test";
import assert from "node:assert/strict";
import { expertBioPreview } from "./expertBioPreview.ts";

test("biyografinin ilk üç cümlesini alır", () => {
  assert.equal(expertBioPreview("İlk cümle. İkinci cümle! Üçüncü cümle? Dördüncü cümle."), "İlk cümle. İkinci cümle! Üçüncü cümle?");
});

test("iki cümlelik biyografiye yeni bilgi eklemez", () => {
  assert.equal(expertBioPreview("Ailelerle çalışıyorum. Online görüşmeler yapıyorum."), "Ailelerle çalışıyorum. Online görüşmeler yapıyorum.");
});

test("boş biyografi için içerik uydurmaz", () => {
  assert.equal(expertBioPreview("  \n "), "");
});