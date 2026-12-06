import { test } from "node:test";
import assert from "node:assert/strict";
import { deleteStaffRegistration } from "../src/lib/staffRegistrationDelete.js";

function fakeClient(result) {
  const calls = [];
  const builder = {
    delete() { calls.push(["delete"]); return builder; },
    eq(key, value) { calls.push(["eq", key, value]); return builder; },
    async select(fields) { calls.push(["select", fields]); return result; },
  };
  return { calls, from(table) { calls.push(["from", table]); return builder; } };
}

test("admin yalnız seçilen kayıt satırını siler, uzman hesaplarına dokunmaz", async () => {
  const client = fakeClient({ data: [{ id: "record-24" }], error: null });
  await deleteStaffRegistration(client, "record-24", "admin");
  assert.deepEqual(client.calls, [["from", "staff_registrations"], ["delete"], ["eq", "id", "record-24"], ["select", "id"]]);
});
test("admin dışı roller silme isteği gönderemez", async () => {
  for (const role of ["staff", "muhasebe", "specialist", "legal", undefined]) {
    const client = fakeClient({ data: [], error: null });
    await assert.rejects(deleteStaffRegistration(client, "record-24", role));
    assert.deepEqual(client.calls, []);
  }
});
test("yetki reddi veya kayıp kayıt başarılı silme sayılmaz", async () => {
  for (const result of [{ data: [], error: null }, { data: null, error: { message: "denied" } }]) {
    await assert.rejects(deleteStaffRegistration(fakeClient(result), "record-24", "admin"));
  }
});