import { createClient } from "@supabase/supabase-js";
export const supabase =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ? createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
          },
        },
      )
    : null;
export type Entry = { id: string; name: string };
export type Product = Entry & { unit: string; category: string; image: number };
export type Price = {
  id: string;
  merchantId: string;
  merchantName: string;
  variantId: string;
  variantLabel: string;
  priceIdr: string;
  packageQuantityBase: string;
  baseUnit: string;
  observedAt: string;
  freshness: string;
  freshnessHours: number;
  sourceKind: string;
};
export type Item = { variantId: string; quantityBase: string };
export type List = {
  id: string;
  title: string;
  items: Item[];
  budgetIdr: string | null;
};
export type Member = {
  id: string;
  merchant: Entry;
  userId: string;
  active: boolean;
};
export type User = { id: string; role: string; members: Member[] };
export type ReportRow = Price & {
  variant: Product;
  merchant: Entry;
  status: string;
  reason: string;
  note: string;
};
export type Option = {
  merchantId: string;
  merchantName: string;
  matchedCount: number;
  goodsEstimateIdr: string | null;
  transportEstimateIdr: string | null;
  totalEstimateIdr: string | null;
  remainingIdr: string | null;
  items: {
    variantId: string;
    status: string;
    lineEstimateIdr: string | null;
    observedAt?: string;
    sourceKind?: string;
  }[];
};
export type Result = {
  completeOptions: Option[];
  partialOptions: Option[];
  basis: string;
};
export type Config = { demo: boolean; personas: string[] };
export function sessionToken() {
  try {
    return sessionStorage.getItem("session");
  } catch {
    return null;
  }
}
export type Catalog = {
  products: Product[];
  regions: Entry[];
  shops: Entry[];
  prices: Price[];
  region: Entry;
  config: Config;
};
async function request(
  path: string,
  method = "GET",
  body?: unknown,
  key?: string,
  token = sessionToken(),
) {
  const signal = AbortSignal.timeout(12000);
  const send = () =>
    fetch("/api/v1/" + path, {
      method,
      cache: "no-store",
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(key ? { "Idempotency-Key": key } : {}),
      },
      body: JSON.stringify(body),
      signal,
    }).catch(() => null);
  let res = await send();
  // A proxy can lose its upstream socket between page loads. Replay only
  // reads, once, within the original deadline and the same tab session.
  if (
    method === "GET" &&
    !signal.aborted &&
    (!res || [500, 502, 503, 504].includes(res.status)) &&
    !res?.headers.has("retry-after")
  ) {
    await res?.body?.cancel().catch(() => {});
    await new Promise((resolve) => setTimeout(resolve, 180));
    if (sessionToken() !== token)
      throw Error("Sesi berubah. Muat ulang halaman.");
    if (!signal.aborted) res = await send();
  }
  if (!res)
    throw Error("Koneksi terputus atau server belum merespons. Coba lagi.");
  if (res.status === 204) return undefined;
  const obj = await res.json().catch(() => null);
  if (res.status === 401 && token && sessionToken() === token) {
    sessionStorage.removeItem("session");
    window.dispatchEvent(new Event("expired"));
  }
  if (!res.ok || !obj)
    throw Error(obj?.error?.message ?? "Layanan tidak tersedia. Coba lagi.");
  return obj;
}
export async function api<T = unknown>(
  path: string,
  method = "GET",
  body?: unknown,
  key?: string,
  all = false,
): Promise<T> {
  const token = sessionToken();
  let result = await request(path, method, body, key, token);
  if (!all || !result?.meta?.nextCursor) return result?.data;
  const rows: unknown[] = [];
  const [base, search] = path.split("?");
  const params = new URLSearchParams(search);
  const seen = new Set<string>();
  for (;;) {
    rows.push(...result.data);
    const cursor = result.meta?.nextCursor;
    if (!cursor) return rows as T;
    if (seen.has(cursor) || sessionToken() !== token)
      throw Error("Data berubah. Muat ulang halaman.");
    seen.add(cursor);
    params.set("cursor", cursor);
    result = await request(
      base + "?" + params.toString(),
      "GET",
      undefined,
      undefined,
      token,
    );
  }
}
export async function readPage<T>(
  path: string,
  cursor?: string,
): Promise<{ data: T[]; meta: { nextCursor: string | null } }> {
  const query = new URLSearchParams({ limit: "20" });
  if (cursor) query.set("cursor", cursor);
  return request(path + (path.includes("?") ? "&" : "?") + query);
}
export const rp = (v: string | bigint | number | null) =>
  v === null ? "Belum tersedia" : "Rp" + BigInt(v).toLocaleString("id-ID");
export const stamp = (v: string) =>
  new Date(v)
    .toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    })
    .replace(/(\d+) (\S+)/, "$1\u00a0$2") + "\u00a0WIB";
export const source = (s: string) =>
  s === "SYNTHETIC" ? "Simulasi" : s === "MERCHANT" ? "Pedagang" : "Komunitas";
export const unit = (u: string) => (u === "g" ? "kg" : "liter");
export const pack = (p: Price) =>
  p.packageQuantityBase === "1000"
    ? unit(p.baseUnit)
    : p.packageQuantityBase + " " + p.baseUnit;
export function isFresh(p: Price, now = Date.now()) {
  const age = now - Date.parse(p.observedAt);
  return (
    p.freshness === "FRESH" && age >= 0 && age <= p.freshnessHours * 3600000
  );
}
export function compareUnitPrice(a: Price, b: Price) {
  const delta =
    BigInt(a.priceIdr) * BigInt(b.packageQuantityBase) -
    BigInt(b.priceIdr) * BigInt(a.packageQuantityBase);
  return delta === 0n
    ? Date.parse(b.observedAt) - Date.parse(a.observedAt) ||
        a.merchantId.localeCompare(b.merchantId)
    : delta < 0n
      ? -1
      : 1;
}
export function priceIndex(prices: Price[], now = Date.now()) {
  const best = new Map<string, Price>();
  const coverage = new Map<string, number>();
  const latest = new Map<string, number>();
  const stores = new Map<string, number>();
  for (const p of prices) {
    if (!isFresh(p, now)) continue;
    coverage.set(p.merchantId, (coverage.get(p.merchantId) ?? 0) + 1);
    stores.set(p.variantId, (stores.get(p.variantId) ?? 0) + 1);
    latest.set(
      p.variantId,
      Math.max(latest.get(p.variantId) ?? 0, Date.parse(p.observedAt)),
    );
    const old = best.get(p.variantId);
    if (!old || compareUnitPrice(p, old) < 0) best.set(p.variantId, p);
  }
  return { best, coverage, latest, stores };
}
export type Run = (fn: () => Promise<void>, message?: string) => void;
