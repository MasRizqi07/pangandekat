// Use a separate, freshly migrated loopback database. Never change a user's demo.
import { Client } from "pg";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { once } from "node:events";
const url = new URL(process.env.DATABASE_URL);
assert.equal(url.host, "127.0.0.1:55434");
assert.match(url.pathname, /^\/pd_pilot_test_[0-9]+$/);
assert.equal(process.env.LOCAL_DEMO, "yes");
assert.equal(url.search, "?schema=public");
assert.ok(!process.env.AUTH_ISSUER && process.env.DEMO_KEY?.length >= 40);
const client = new Client({ connectionString: url.href });
const base = "http://127.0.0.1:3412/api/v1/";
const regionId = crypto.randomUUID();
const products = Array.from({ length: 15 }, () => crypto.randomUUID());
const merchants = Array.from({ length: 10 }, () => crypto.randomUUID());
await client.connect();
try {
  await client.query("BEGIN");
  await client.query(
    'LOCK TABLE "Area", "Product", "Profile" IN EXCLUSIVE MODE NOWAIT',
  );
  const { rows } = await client.query(
    'SELECT EXISTS(SELECT 1 FROM "Area" UNION ALL SELECT 1 FROM "Product" UNION ALL SELECT 1 FROM "Profile") AS occupied',
  );
  assert.ok(!rows[0].occupied, "Test database must be empty");
  await client.query(`INSERT INTO "Area" VALUES ($1,'Simulasi pilot')`, [
    regionId,
  ]);
  await client.query(
    `INSERT INTO "Product" (id,name,category,unit)
 SELECT id,'Simulasi bahan '||n,'Simulasi','g' FROM unnest($1::uuid[]) WITH ORDINALITY AS p(id,n)`,
    [products],
  );
  await client.query(
    `INSERT INTO "Shop" (id,name,"areaId")
 SELECT id,'Simulasi toko '||n,$2 FROM unnest($1::uuid[]) WITH ORDINALITY AS s(id,n)`,
    [merchants, regionId],
  );
  const inserted = await client.query(
    `INSERT INTO "Price" (id,"merchantId","variantId","observedAt","sourceKind","priceIdr","packageQuantityBase")
 SELECT gen_random_uuid(),s.id,p.id,now()-d*interval '1 day'-interval '1 hour','SYNTHETIC',10000+s.n*100+p.n+d,1000
 FROM unnest($1::uuid[]) WITH ORDINALITY AS s(id,n) CROSS JOIN unnest($2::uuid[]) WITH ORDINALITY AS p(id,n)
 CROSS JOIN generate_series(0,89) AS days(d)
 WHERE NOT (s.n=10 AND p.n=1 AND d<2) AND NOT (s.n=9 AND p.n=2)`,
    [merchants, products],
  );
  assert.equal(inserted.rowCount, 13408);
  await client.query("COMMIT");
  console.log(
    "10 shops, 15 variants, 90 days,",
    inserted.rowCount,
    "synthetic observations",
  );
} finally {
  await client.end();
}
const child = spawn(process.execPath, ["apps/api/dist/main.js"], {
  env: { ...process.env, PORT: "3412" },
  stdio: ["ignore", "ignore", "inherit"],
});
const ended = once(child, "exit");
try {
  let ready = false;
  for (let i = 0; i < 60 && child.exitCode === null; i++) {
    await sleep(200);
    const response = await fetch(base + "regions", {
      signal: AbortSignal.timeout(1500),
    }).catch(() => null);
    if (
      response?.ok &&
      (await response.json()).data.some((r) => r.id === regionId)
    ) {
      ready = true;
      break;
    }
  }
  assert.ok(ready, "Pilot API failed to start on isolated port");
  const read = async (path, body) => {
    const response = await fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(response.status, 200);
    return response.json();
  };
  const first = "prices?regionId=" + regionId + "&limit=100";
  const page1 = await read(first);
  const age = Date.now() - Date.parse(page1.data[0].observedAt);
  assert.ok(
    age >= 3600000 - 30000 && age < 2 * 86400000,
    "Independent SQL observation must retain its instant",
  );
  const page2 = await read(first + "&cursor=" + page1.meta.nextCursor);
  assert.equal(page1.data.length, 100);
  assert.equal(page2.data.length, 49);
  assert.equal(
    new Set([...page1.data, ...page2.data].map((p) => p.id)).size,
    149,
  );
  const basket = {
    regionId,
    items: products.map((variantId) => ({ variantId, quantityBase: "1000" })),
  };
  const verifyPrice = async () =>
    assert.equal((await read(first)).data.length, 100);
  const verifyBasket = async () => {
    const { data } = await read("comparisons", basket);
    assert.equal(data.completeOptions.length, 8);
    assert.equal(data.completeOptions[0].goodsEstimateIdr, "151620");
    assert.deepEqual(
      data.partialOptions
        .flatMap((o) =>
          o.items.filter((i) => i.status !== "MATCHED").map((i) => i.status),
        )
        .sort(),
      ["MISSING", "STALE"],
    );
  };
  for (const [label, check] of [
    ["prices", verifyPrice],
    ["comparisons", verifyBasket],
  ]) {
    await Promise.all(Array.from({ length: 20 }, check));
    const samples = [];
    const start = performance.now();
    await Promise.all(
      Array.from({ length: 20 }, async () => {
        for (let i = 0; i < 4; i++) {
          const t = performance.now();
          await check();
          samples.push(performance.now() - t);
        }
      }),
    );
    samples.sort((a, b) => a - b);
    const percentile = (p) =>
      Math.ceil(samples[Math.ceil(p * samples.length) - 1]);
    console.log(label, {
      requests: samples.length,
      clients: 20,
      elapsedMs: Math.round(performance.now() - start),
      p50: percentile(0.5),
      p95: percentile(0.95),
      p99: percentile(0.99),
    });
    if (label === "prices") assert.ok(percentile(0.95) < 700);
  }
} finally {
  if (child.exitCode === null) child.kill();
  await ended;
}
