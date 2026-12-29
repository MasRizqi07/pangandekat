import test from "node:test";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:3411/api/v1/";
async function call(
  path,
  token,
  body,
  method = body ? "POST" : "GET",
  status = method === "POST" ? 201 : 200,
  key = crypto.randomUUID(),
) {
  const res = await fetch(url + path, {
    method,
    headers: {
      "content-type": "application/json",
      "idempotency-key": key,
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(body),
  });
  assert.equal(res.status, status, path + " " + res.status);
  assert.match(res.headers.get("cache-control"), /no-store/);
  if (status !== 204) return (await res.json()).data;
}
test("isolated demo: public comparison, authentication, ownership, membership and atomic moderation", async () => {
  assert.ok((await call("config")).demo);
  const blocked = await fetch(url + "demo", {
    method: "POST",
    headers: {
      Origin: "https://invalid.example",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name: "Admin" }),
  });
  assert.equal(blocked.status, 403);
  const [user, other, seller, mod, admin] = await Promise.all(
    ["Pengguna", "Pengguna lain", "Pedagang", "Moderator", "Admin"].map(
      async (name) => (await call("demo", null, { name })).token,
    ),
  );
  const regionId = (await call("regions")).find(
    (r) => r.name === "Surabaya",
  ).id;
  const [first, second] = (await call("commodities")).filter(
    (p) => p.image === 0 || p.image === 1,
  );
  const variantId = first.id,
    items = [
      { variantId, quantityBase: "500" },
      { variantId: second.id, quantityBase: "100" },
    ];
  await call(
    "comparisons",
    null,
    { items, regionId, userId: variantId },
    "POST",
    422,
  );
  await call(
    "comparisons",
    null,
    { items, regionId: crypto.randomUUID() },
    "POST",
    400,
  );
  const result = await call(
    "comparisons",
    null,
    { items, regionId },
    "POST",
    200,
  );
  assert.ok(result.completeOptions.length && result.partialOptions.length);
  assert.equal(result.completeOptions[0].totalEstimateIdr, null);
  assert.equal(result.partialOptions[0].goodsEstimateIdr, null);
  await call("me", null, undefined, "GET", 401);
  await call("me", "invalid", undefined, "GET", 401);
  const list = await call("shopping-lists", user, { items, title: "Uji API" });
  await call("shopping-lists/" + list.id, other, undefined, "GET", 404);
  await call("shopping-lists?cursor=" + list.id, other, undefined, "GET", 400);
  await call("shopping-lists/" + list.id, other, undefined, "DELETE", 404);
  const another = await call("shopping-lists", user, {
    items,
    title: "Halaman kedua",
  });
  const ordered = [list.id, another.id].sort();
  const secondPage = await call(
    "shopping-lists?limit=1&cursor=" + ordered[0],
    user,
  );
  assert.equal(secondPage[0].id, ordered[1]);
  await call("shopping-lists/" + another.id, user, undefined, "DELETE", 204);
  await call(
    "shopping-lists/" + list.id + "/budget",
    other,
    { budgetIdr: "25" },
    "PUT",
    404,
  );
  await call(
    "shopping-lists/" + list.id + "/budget",
    user,
    { budgetIdr: "25" },
    "PUT",
  );
  await call("shopping-lists/" + list.id, user, undefined, "DELETE", 204);
  await call("admin/reports", user, undefined, "GET", 403);
  await call("admin/memberships", mod, undefined, "GET", 403);
  await call("admin/audit", seller, undefined, "GET", 403);
  await call("shopping-lists/" + list.id, user, undefined, "GET", 404);
  await call("admin/reports", null, undefined, "GET", 401);
  const merchantId = (await call("me", seller)).members.find(
    (m) => m.merchant.areaId === regionId,
  ).merchant.id;
  const wrong = (await call("merchants?regionId=" + regionId)).find(
    (m) => m.id !== merchantId,
  ).id;
  const payload = {
    variantId,
    priceIdr: "16500",
    observedAt: new Date(Date.now() - 60000).toISOString(),
    inputQuantity: "1",
    inputUnit: "kg",
  };
  const route = "merchants/" + merchantId + "/prices";
  await call("merchants/" + wrong + "/prices", seller, payload, "PATCH", 403);
  await call(route, user, payload, "PATCH", 403);
  await call(route, seller, { ...payload, inputUnit: "ml" }, "PATCH", 400);
  const otherId = (await call("me", other)).id;
  const grant = await call(
    "admin/merchants/" + merchantId + "/memberships",
    admin,
    { userId: otherId },
  );
  await call(
    "admin/memberships/" + grant.id,
    admin,
    { active: false },
    "PATCH",
  );
  await call(route, other, payload, "PATCH", 403);
  await call(
    "merchants/" + merchantId + "/price-history",
    other,
    undefined,
    "GET",
    403,
  );
  await call(
    route,
    seller,
    { ...payload, observedAt: new Date(Date.now() + 60000).toISOString() },
    "PATCH",
    400,
  );
  await call(
    route,
    seller,
    {
      ...payload,
      observedAt: new Date(Date.now() - 31 * 86400000).toISOString(),
    },
    "PATCH",
    400,
  );
  const publishKey = crypto.randomUUID();
  const publish = () => call(route, seller, payload, "PATCH", 200, publishKey);
  const [pub, replay] = await Promise.all([publish(), publish()]);
  assert.equal(pub.id, replay.id);
  assert.equal(pub.packageQuantityBase, 1000);
  assert.equal(pub.observedAt, payload.observedAt);
  const latest = async () =>
    (
      await call(
        "prices?regionId=" +
          regionId +
          "&variantId=" +
          variantId +
          "&merchantId=" +
          merchantId,
      )
    )[0];
  assert.equal((await latest()).id, pub.id);
  await call(
    route,
    seller,
    { ...payload, priceIdr: "1000" },
    "PATCH",
    409,
    publishKey,
  );
  await call(
    "admin/observations/" + pub.id + "/withdraw",
    user,
    { reason: "Uji akses" },
    "POST",
    403,
  );
  const withdraw = (id) =>
    call("admin/observations/" + id + "/withdraw", admin, {
      reason: "Selesai uji lokal",
    });
  await withdraw(pub.id);
  assert.notEqual((await latest())?.id, pub.id);
  const own = await call("price-reports", mod, { ...payload, merchantId });
  await call(
    "admin/reports/" + own.id + "/approve",
    mod,
    { reason: "Uji sendiri" },
    "POST",
    403,
  );
  await call("admin/reports/" + own.id + "/reject", admin, {
    reason: "Selesai uji",
  });
  const key = crypto.randomUUID(),
    data = { ...payload, merchantId };
  const submit = () => call("price-reports", user, data, "POST", 201, key);
  const [pending, retried] = await Promise.all([submit(), submit()]);
  assert.equal(pending.id, retried.id);
  assert.equal((await submit()).id, pending.id);
  await call(
    "price-reports",
    user,
    { ...data, priceIdr: "100" },
    "POST",
    409,
    key,
  );
  await call("price-reports/" + pending.id, other, undefined, "GET", 404);
  await call(
    "price-reports/mine?cursor=" + pending.id,
    other,
    undefined,
    "GET",
    400,
  );
  await call("price-reports/mine?limit=101", user, undefined, "GET", 422);
  const history = () =>
    call(
      "prices/history?regionId=" +
        regionId +
        "&variantId=" +
        variantId +
        "&merchantId=" +
        merchantId,
    );
  const before = await history();
  const approve = () =>
    fetch(url + "admin/reports/" + pending.id + "/approve", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + mod,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ reason: "Sesuai sampel simulasi" }),
    });
  assert.deepEqual(
    (await Promise.all([approve(), approve()])).map((r) => r.status).sort(),
    [201, 409],
  );
  const after = await history();
  assert.equal(after.length, before.length + 1);
  const published = after.find((p) => !before.some((old) => old.id === p.id));
  assert.equal(published.sourceKind, "COMMUNITY");
  await withdraw(published.id);
  const reject = await call("price-reports", user, data);
  await call("admin/reports/" + reject.id + "/reject", mod, {
    reason: "Ditolak untuk pengujian",
  });
  assert.deepEqual(await history(), before);
});

test("cursor pagination preserves order and rejects unrelated anchors", async () => {
  assert.ok((await call("config")).demo);
  const regionId = (await call("regions")).find(
    (r) => r.name === "Surabaya",
  ).id;
  const rice = (await call("commodities?limit=100")).find(
    (product) => product.name === "Beras Medium",
  );
  assert.ok(rice, "Seeded rice with historical prices");
  const variantId = rice.id;
  const mod = (await call("demo", null, { name: "Moderator" })).token;
  const user = (await call("demo", null, { name: "Pengguna" })).token;
  const seller = (await call("demo", null, { name: "Pedagang" })).token;
  const admin = (await call("demo", null, { name: "Admin" })).token;
  const shop = (await call("me", seller)).members[0].merchant.id;
  for (const path of [
    "price-reports/mine?",
    "merchants/" + shop + "/price-history?",
    "admin/memberships?",
    "admin/audit?",
    "commodities?",
    "merchants?regionId=" + regionId + "&",
    "prices?regionId=" + regionId + "&",
    "prices/history?regionId=" + regionId + "&variantId=" + variantId + "&",
    "admin/reports?status=REJECTED&",
  ]) {
    const token = path.startsWith("admin/memberships")
      ? admin
      : path.startsWith("admin")
        ? mod
        : path.startsWith("price-reports")
          ? user
          : path.includes("price-history")
            ? seller
            : null;
    const expected = [];
    const seen = new Set();
    let after = "";
    do {
      const r = await fetch(
        url + path + "limit=100" + (after ? "&cursor=" + after : ""),
        { headers: token ? { Authorization: "Bearer " + token } : {} },
      );
      assert.equal(r.status, 200, path);
      const { data, meta } = await r.json();
      for (const row of data) {
        assert.ok(!seen.has(row.id), path);
        seen.add(row.id);
      }
      expected.push(...data);
      after = meta.nextCursor;
      if (after) {
        assert.equal(data.length, 100, path);
        assert.equal(after, data.at(-1).id);
      }
    } while (after);
    assert.ok(expected.length >= 2, path);
    let cursor = "";
    const ids = [];
    do {
      const r = await fetch(
        url + path + "limit=1" + (cursor ? "&cursor=" + cursor : ""),
        { headers: token ? { Authorization: "Bearer " + token } : {} },
      );
      assert.equal(r.status, 200, path);
      const { data, meta } = await r.json();
      assert.equal(data.length, 1);
      ids.push(data[0].id);
      assert.ok(ids.length <= expected.length);
      cursor = meta.nextCursor;
    } while (cursor);
    assert.deepEqual(
      ids,
      expected.map((x) => x.id),
      path,
    );
    await call(
      path + "cursor=" + crypto.randomUUID(),
      token,
      undefined,
      "GET",
      400,
    );
  }
  const otherRegion = (await call("regions")).find((r) => r.id !== regionId);
  const anchor = (await call("prices?regionId=" + regionId))[0].id;
  await call(
    "prices?regionId=" + otherRegion.id + "&cursor=" + anchor,
    null,
    undefined,
    "GET",
    400,
  );
});
