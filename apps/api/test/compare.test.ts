import test from "node:test";
import assert from "node:assert/strict";
import {
  line,
  comparison,
  fresh,
  compare,
} from "../src/modules/shopping/compare";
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

const now = Date.UTC(2026, 11, 22);
const regions = crypto.randomUUID(),
  variant = crypto.randomUUID();
const shops = ["a", "b", "c", "d"].map((name) => ({
  id: crypto.randomUUID(),
  name,
  areaId: regions,
  active: true,
}));
function sample(i: number, age = 0, sourceKind = "MERCHANT") {
  return {
    id: crypto.randomUUID(),
    merchantId: shops[i].id,
    variantId: variant,
    observedAt: new Date(now - age),
    createdAt: new Date(now),
    priceIdr: 10000n,
    packageQuantityBase: 1000,
    reportId: null,
    sourceKind,
    author: null,
    key: null,
    withdrawn: null,
  };
}
const basket = {
  regionId: regions,
  items: [{ variantId: variant, quantityBase: "1000" }],
  budgetIdr: "11000",
};
test("48 h boundary, missing and stale rows never create partial totals", () => {
  const r = compare(
    comparison.parse(basket),
    shops,
    [sample(0, 172800000), sample(1, 172800001), sample(2, -1)],
    now,
  );
  assert.equal(r.completeOptions.length, 1);
  assert.deepEqual(
    r.partialOptions.map((o) => o.items[0].status),
    ["STALE", "STALE", "MISSING"],
  );
  for (const o of r.partialOptions)
    assert.deepEqual(
      [o.basisIdr, o.goodsEstimateIdr, o.remainingIdr],
      [null, null, null],
    );
});
test("shop ranking excludes references, withdrawn records and incompatible variants", () => {
  const r = compare(
    comparison.parse(basket),
    shops,
    [
      sample(0, 0, "REFERENCE"),
      { ...sample(1), withdrawn: "correction" },
      { ...sample(2), variantId: crypto.randomUUID() },
    ],
    now,
  );
  assert.equal(r.completeOptions.length, 0);
  assert.ok(r.partialOptions.every((o) => o.items[0].status === "MISSING"));
});
test("known zero travel, unknown travel, excess budget and deterministic ties", () => {
  const transportEstimates = [0, 0, 4000].map((v, i) => ({
    merchantId: shops[i].id,
    amountIdr: String(v),
  }));
  const input = comparison.parse({
    ...basket,
    sortBy: "TOTAL_WITH_TRANSPORT",
    transportEstimates,
  });
  const prices = shops.map((_, i) => sample(i));
  const options = compare(input, shops, prices, now).completeOptions;
  assert.deepEqual(
    options.map((o) => o.remainingIdr),
    ["1000", "1000", "-3000", null],
  );
  assert.deepEqual(
    options.map((o) => o.basisIdr),
    ["10000", "10000", "14000", null],
  );
  assert.deepEqual(
    compare(input, [...shops].reverse(), prices, now).completeOptions,
    options,
  );
  assert.ok(
    compare(comparison.parse(basket), shops, prices, now).completeOptions.every(
      (o) => o.remainingIdr === "1000",
    ),
  );
});
test("two items, mixed pack sizes and a cheaper shop missing one item", () => {
  const extra = crypto.randomUUID();
  const input = comparison.parse({
    ...basket,
    items: [...basket.items, { variantId: extra, quantityBase: "250" }],
  });
  const result = compare(
    input,
    shops.slice(0, 2),
    [
      sample(0),
      {
        ...sample(0),
        variantId: extra,
        priceIdr: 5001n,
        packageQuantityBase: 500,
      },
      { ...sample(1), priceIdr: 1n },
    ],
    now,
  );
  assert.equal(result.completeOptions[0].goodsEstimateIdr, "12501");
  assert.equal(result.partialOptions[0].matchedCount, 1);
  assert.equal(result.partialOptions[0].remainingIdr, null);
});
test("normalize UUID casing before detecting duplicate basket entries and travel costs", () => {
  const id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const pair = [id, id.toUpperCase()];
  assert.ok(
    !comparison.safeParse({
      ...basket,
      items: pair.map((variantId) => ({ variantId, quantityBase: "1" })),
    }).success,
  );
  assert.ok(
    !comparison.safeParse({
      ...basket,
      transportEstimates: pair.map((merchantId) => ({
        merchantId,
        amountIdr: "0",
      })),
    }).success,
  );
});
