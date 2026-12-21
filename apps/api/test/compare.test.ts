import test from "node:test";
import assert from "node:assert/strict";
import { line, comparison, fresh } from "../src/modules/shopping/compare";
test("exact line half-up and large inputs", () => {
  assert.equal(line(10000n, "100", 300), 3333n);
  assert.equal(line(1n, "1", 2), 1n);
  assert.equal(line(999999999n, "999999999", 1), 999999998000000001n);
});
test("48 hours inclusive, future and stale excluded", () => {
  assert.ok(fresh(new Date(0), 172800000));
  assert.ok(!fresh(new Date(0), 172800001));
  assert.ok(!fresh(new Date(1), 0));
});
test("reject duplicate, fractional, negative or empty items", () => {
  const regionId = crypto.randomUUID(),
    i = { variantId: crypto.randomUUID(), quantityBase: "1" };
  for (const items of [
    [],
    [i, i],
    [{ ...i, quantityBase: "1.0" }],
    [{ ...i, quantityBase: "-1" }],
  ])
    assert.ok(!comparison.safeParse({ regionId, items }).success);
});
