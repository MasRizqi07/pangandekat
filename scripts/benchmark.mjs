import assert from "node:assert/strict";
const base = "http://127.0.0.1:3411/api/v1/";
const get = async (path) => (await (await fetch(base + path)).json()).data;
assert.ok((await get("config")).demo);
const regionId = (await get("regions")).find((r) => r.name === "Surabaya").id;
const items = (await get("commodities"))
  .slice(0, 10)
  .map((p) => ({ variantId: p.id, quantityBase: "500" }));
for (const path of [
  "prices?regionId=" + regionId + "&limit=100",
  "comparisons",
]) {
  const init =
    path === "comparisons"
      ? {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ regionId, items }),
        }
      : {};
  const samples = [];
  let errors = 0;
  async function request() {
    const t = performance.now();
    const r = await fetch(base + path, init);
    await r.arrayBuffer();
    if (!r.ok) errors++;
    else samples.push(performance.now() - t);
  }
  await Promise.all(Array.from({ length: 20 }, request));
  samples.length = 0;
  const start = performance.now();
  await Promise.all(
    Array.from({ length: 20 }, async () => {
      for (let i = 0; i < 4; i++) await request();
    }),
  );
  const elapsed = performance.now() - start;
  samples.sort((a, b) => a - b);
  const percentile = (p) =>
    Math.round(samples[Math.ceil(p * samples.length) - 1]);
  console.log(path.split("?")[0], {
    requests: samples.length,
    errors,
    ms: Math.round(elapsed),
    rps: Math.round((samples.length * 1000) / elapsed),
    p50: percentile(0.5),
    p95: percentile(0.95),
    p99: percentile(0.99),
  });
  assert.equal(errors, 0);
}
