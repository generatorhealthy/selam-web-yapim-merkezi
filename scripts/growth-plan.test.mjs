import { test } from "node:test";
import assert from "node:assert/strict";
import { PLAN, SCENARIOS, targetMonth, churnOf, leaderboard } from "../src/lib/growthPlan.js";

const end = (rows, ym) => rows.find((r) => r.month === ym).closing;

test("kademeli plan belgedeki yıl sonu portföyleriyle aynı", () => {
  assert.equal(end(PLAN, "2027-06"), 281);
  assert.equal(end(PLAN, "2027-12"), 518);
  assert.equal(end(PLAN, "2028-12"), 1026);
  assert.equal(end(PLAN, "2029-12"), 1223);
});
test("ocak 2027: 100 + 40 − 10 = 130", () => {
  assert.deepEqual([PLAN[0].opening, PLAN[0].new, PLAN[0].loss, PLAN[0].closing], [100, 40, 10, 130]);
});
test("35 ve 40 kayıt senaryoları belgeyle aynı", () => {
  assert.deepEqual(["2027-12", "2028-12", "2029-12"].map((m) => end(SCENARIOS["35 kayıt/ay"], m)), [279, 329, 344]);
  assert.deepEqual(["2027-12", "2028-12", "2029-12"].map((m) => end(SCENARIOS["40 kayıt/ay"], m)), [315, 376, 393]);
});
test("hedef aralık 2028'de aşılır, kayıp 0,5 yukarı yuvarlanır", () => {
  assert.equal(targetMonth(), "2028-12");
  assert.equal(churnOf(125), 13);
  assert.equal(churnOf(124), 12);
});
test("liderlik taslakları saymaz ve çoktan aza sıralar", () => {
  const rows = [{ staff_name: "Sema" }, { staff_name: "Sema" }, { staff_name: "İrem" }, { staff_name: "Fatih", status: "draft" }];
  assert.deepEqual(leaderboard(rows).map((r) => [r.name, r.count]), [["Sema", 2], ["İrem", 1], ["Fatih", 0], ["Songül", 0]]);
});
