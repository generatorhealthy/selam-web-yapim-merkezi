import { test } from "node:test";
import assert from "node:assert/strict";
import { hasSpecialistNotes, isCallbackDue } from "./panelListFilters";

test("notes filter includes only specialists with at least one note", () => {
  assert.equal(hasSpecialistNotes(undefined), false);
  assert.equal(hasSpecialistNotes(0), false);
  assert.equal(hasSpecialistNotes(1), true);
  assert.equal(hasSpecialistNotes(3), true);
});

test("due callback filter excludes future, missing and invalid times", () => {
  const now = Date.parse("2026-11-28T13:31:00Z");
  assert.equal(isCallbackDue("2026-11-28T13:30:00Z", now), true);
  assert.equal(isCallbackDue("2026-11-28T13:31:00Z", now), true);
  assert.equal(isCallbackDue("2026-11-28T13:32:00Z", now), false);
  assert.equal(isCallbackDue(null, now), false);
  assert.equal(isCallbackDue("invalid", now), false);
});