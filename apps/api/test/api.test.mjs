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
  const pub = await call(route, seller, payload, "PATCH");
  const withdraw = (id) =>
    call("admin/observations/" + id + "/withdraw", admin, {
      reason: "Selesai uji lokal",
    });
  await withdraw(pub.id);
  const key = crypto.randomUUID(),
    data = { ...payload, merchantId };
  const submit = () => call("price-reports", user, data, "POST", 201, key);
  const pending = await submit();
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
