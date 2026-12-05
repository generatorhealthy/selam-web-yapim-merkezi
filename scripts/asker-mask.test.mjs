import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { maskAskerName } from "../src/lib/askerMask.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");

test("asker names are shown only by their first letters", () => {
  assert.equal(maskAskerName("Ayşe Yılmaz"), "Ay… Yı…");
  assert.equal(maskAskerName("Mehmet"), "Me…");
  assert.equal(maskAskerName("Ayşe"), "Ay…");
  assert.equal(maskAskerName("a b"), "a b");
  assert.equal(maskAskerName("  Ayşe   Yılmaz  "), "Ay… Yı…");
  assert.equal(maskAskerName(""), "—");
  assert.equal(maskAskerName(null), "—");
  assert.equal(maskAskerName(undefined), "—");
});

test("no full name is ever produced by the mask", () => {
  const masked = maskAskerName("Ayşe Yılmaz");
  assert.ok(!masked.includes("Yılmaz"));
  assert.ok(!masked.includes("Ayşe"));
});

test("both question panels mask the asker name instead of printing it raw", () => {
  for (const file of [
    "src/pages/admin/QuestionApprovals.tsx",
    "src/components/questions/SpecialistQuestionsPanel.tsx",
  ]) {
    const source = read(file);
    assert.ok(source.includes("maskAskerName"), `${file} must use maskAskerName`);
    assert.ok(
      !/>\s*\{q\.asker_name\}/.test(source),
      `${file} must not render the raw asker name`,
    );
  }
});
