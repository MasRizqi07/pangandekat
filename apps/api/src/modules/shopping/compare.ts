import type { Price, Shop } from "../../generated/client";
import { z } from "zod";
export const uuid = z.uuid().toLowerCase();
export const positive = z.string().regex(/^[1-9]\d{0,8}$/);
export const items = z
  .array(z.strictObject({ variantId: uuid, quantityBase: positive }))
  .min(1)
  .max(30)
  .refine((a) => new Set(a.map((i) => i.variantId)).size === a.length);
export const comparison = z.strictObject({
  regionId: uuid,
  items,
  budgetIdr: positive.optional(),
  transportEstimates: z
    .array(
      z.strictObject({
        merchantId: uuid,
        amountIdr: z.string().regex(/^(0|[1-9]\d{0,8})$/),
      }),
    )
    .max(100)
    .refine((a) => new Set(a.map((i) => i.merchantId)).size === a.length)
    .default([]),
  sortBy: z
    .enum(["GOODS_ESTIMATE", "TOTAL_WITH_TRANSPORT"])
    .default("GOODS_ESTIMATE"),
});
export const freshnessHours = 48;
export const fresh = (date: Date, now: number) =>
  now - date.getTime() <= freshnessHours * 3600000 && date.getTime() <= now;
export const line = (p: bigint, r: string, q: number) =>
  (p * BigInt(r) * 2n + BigInt(q)) / (2n * BigInt(q));
export function compare(
  input: z.infer<typeof comparison>,
  shops: Shop[],
  prices: Price[],
  now = Date.now(),
) {
  // The query supplies at most one current observation per shop and variant.
  const lookup = new Map(
    prices
      .filter(
        (p) =>
          !p.withdrawn &&
          ["MERCHANT", "COMMUNITY", "SYNTHETIC"].includes(p.sourceKind),
      )
      .map((p) => [p.merchantId + p.variantId, p]),
  );
  const costs = new Map(
    input.transportEstimates.map((x) => [x.merchantId, x.amountIdr]),
  );
  const options = shops.map(({ id: merchantId, name: merchantName }) => {
    let sum = 0n,
      matchedCount = 0;
    const rows = input.items.map(({ variantId, quantityBase }) => {
      const p = lookup.get(merchantId + variantId);
      const status = !p
        ? "MISSING"
        : fresh(p.observedAt, now)
          ? "MATCHED"
          : "STALE";
      const value =
        p && status === "MATCHED"
          ? line(p.priceIdr, quantityBase, p.packageQuantityBase)
          : null;
      if (value !== null) {
        sum += value;
        matchedCount++;
      }
      return {
        variantId,
        status,
        observationId: p?.id,
        sourceKind: p?.sourceKind,
        observedAt: p?.observedAt,
        lineEstimateIdr: value?.toString() ?? null,
      };
    });
    const complete = matchedCount === rows.length;
    const travel = costs.get(merchantId) ?? null;
    const total = complete && travel !== null ? sum + BigInt(travel) : null;
    const basis = complete
      ? input.sortBy === "GOODS_ESTIMATE"
        ? sum
        : total
      : null;
    return {
      merchantId,
      merchantName,
      complete,
      matchedCount,
      requestedCount: rows.length,
      goodsEstimateIdr: complete ? String(sum) : null,
      transportEstimateIdr: travel,
      totalEstimateIdr: total?.toString() ?? null,
      items: rows,
      basisIdr: basis?.toString() ?? null,
      remainingIdr:
        basis !== null && input.budgetIdr
          ? String(BigInt(input.budgetIdr) - basis)
          : null,
    };
  });
  return {
    computedAt: new Date(now),
    basis: input.sortBy,
    completeOptions: options
      .filter((o) => o.complete)
      .sort((a, b) =>
        a.basisIdr === b.basisIdr
          ? a.merchantId.localeCompare(b.merchantId)
          : a.basisIdr === null
            ? 1
            : b.basisIdr === null
              ? -1
              : BigInt(a.basisIdr) < BigInt(b.basisIdr)
                ? -1
                : 1,
      ),
    partialOptions: options.filter((o) => !o.complete),
    limitations: ["ESTIMATE_NOT_QUOTE", "AVAILABILITY_UNKNOWN"],
  };
}
