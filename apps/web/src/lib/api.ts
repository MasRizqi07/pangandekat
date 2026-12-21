import { createClient } from "@supabase/supabase-js";
export const supabase =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ? createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        { auth: { persistSession: false } },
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
export async function api<T = unknown>(
  path: string,
  method = "GET",
  body?: unknown,
  key?: string,
  all = false,
): Promise<T> {
  const token = sessionToken();
  const res = await fetch("/api/v1/" + path, {
    method,
    cache: "no-store",
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12000),
  }).catch(() => {
    throw Error("Koneksi terputus atau server belum merespons. Coba lagi.");
  });
  if (res.status === 204) return undefined as T;
  const obj = await res.json().catch(() => null);
  if (res.status === 401 && token && sessionToken() === token) {
    sessionStorage.removeItem("session");
    window.dispatchEvent(new Event("expired"));
  }
  if (!res.ok || !obj)
    throw Error(obj?.error?.message ?? "Layanan tidak tersedia. Coba lagi.");
  if (all && obj.meta?.nextCursor) {
    const next = new URLSearchParams(path.split("?")[1]);
    next.set("cursor", obj.meta.nextCursor);
    return [
      ...obj.data,
      ...(await api<unknown[]>(
        path.split("?")[0] + "?" + next.toString(),
        "GET",
        undefined,
        undefined,
        true,
      )),
    ] as T;
  }
  return obj.data;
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
  return (
    p.freshness === "FRESH" && now - Date.parse(p.observedAt) <= 48 * 3600000
  );
}
export function priceIndex(prices: Price[]) {
  const best = new Map<string, Price>();
  const coverage = new Map<string, number>();
  const now = Date.now();
  for (const p of prices) {
    if (!isFresh(p, now)) continue;
    coverage.set(p.merchantId, (coverage.get(p.merchantId) ?? 0) + 1);
    const old = best.get(p.variantId);
    if (
      !old ||
      BigInt(p.priceIdr) * BigInt(old.packageQuantityBase) <
        BigInt(old.priceIdr) * BigInt(p.packageQuantityBase)
    )
      best.set(p.variantId, p);
  }
  return { best, coverage };
}
export type Run = (fn: () => Promise<void>, message?: string) => void;
