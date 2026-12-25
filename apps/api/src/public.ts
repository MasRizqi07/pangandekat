import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Query,
  HttpCode,
  BadRequestException,
} from "@nestjs/common";
import { z } from "zod";
import { db, demo, personas } from "./db";
import { login } from "./modules/auth/session";
import {
  compare,
  comparison,
  fresh,
  freshnessHours,
  uuid,
} from "./modules/shopping/compare";
import { found, page, paging, windowArgs } from "./common/http";
import { Prisma, type Price } from "./generated/client";
const filter = z.strictObject({
  ...paging,
  regionId: uuid,
  variantId: uuid.optional(),
  merchantId: uuid.optional(),
});
const order: Prisma.PriceOrderByWithRelationInput[] = [
  { observedAt: "desc" },
  { createdAt: "desc" },
  { id: "desc" },
];
type Row = Price & {
  merchant: { name: string };
  variant: { name: string; unit: string };
};
const latest = (
  regionId: string,
  variantId?: string,
  merchantId?: string,
  scope?: string[],
  window?: { cursor?: string; limit: number },
) => db.$queryRaw<Row[]>`
 WITH current_prices AS (
 SELECT p.*, json_build_object('name',s.name) AS merchant,
 json_build_object('name',v.name,'unit',v.unit) AS variant
 FROM "Shop" s CROSS JOIN "Product" v
 CROSS JOIN LATERAL (
   SELECT price.* FROM "Price" price
   WHERE price."merchantId"=s.id AND price."variantId"=v.id
     AND price.withdrawn IS NULL AND price."observedAt" <= CURRENT_TIMESTAMP
     ${demo ? Prisma.empty : Prisma.sql`AND price."sourceKind" <> 'SYNTHETIC'`}
   ORDER BY price."observedAt" DESC,price."createdAt" DESC,price.id DESC
   LIMIT 1
 ) p
 WHERE s.active AND s."areaId"=${regionId}::uuid
 ${merchantId ? Prisma.sql`AND s.id=${merchantId}::uuid` : Prisma.empty}
 ${variantId ? Prisma.sql`AND v.id=${variantId}::uuid` : Prisma.empty}
 ${scope ? Prisma.sql`AND v.id=ANY(${scope}::uuid[])` : Prisma.empty}
 )
 SELECT * FROM current_prices
 ${window?.cursor ? Prisma.sql`WHERE ("merchantId","variantId") >= (SELECT "merchantId","variantId" FROM current_prices WHERE id=${window.cursor}::uuid)` : Prisma.empty}
 ORDER BY "merchantId","variantId"
 ${window ? Prisma.sql`LIMIT ${windowArgs(window).take}` : Prisma.empty}`;
export function display(p: Row) {
  return {
    id: p.id,
    observationId: p.id,
    variantId: p.variantId,
    variantLabel: p.variant.name,
    merchantName: p.merchant.name,
    merchantId: p.merchantId,
    observedAt: p.observedAt,
    priceIdr: String(p.priceIdr),
    packageQuantityBase: String(p.packageQuantityBase),
    baseUnit: p.variant.unit,
    sourceKind: p.sourceKind,
    freshnessHours,
    freshness: fresh(p.observedAt, Date.now()) ? "FRESH" : "STALE",
  };
}
@Controller()
export class PublicApi {
  @Get("health/live") live() {
    return { ok: true };
  }
  @Get("health/ready") async ready() {
    await db.$queryRaw`SELECT "id" FROM "Price" LIMIT 1`;
    return { ok: true };
  }
  @Get("config") config() {
    return { demo, personas: demo ? personas : [] };
  }
  @Post("demo") signin(@Body() b: unknown) {
    return login(z.strictObject({ name: z.string() }).parse(b).name);
  }
  @Get("regions") async regions() {
    return db.area.findMany({ orderBy: { name: "desc" } });
  }
  @Get("commodities") async products(@Query() query: unknown) {
    const q = z
      .strictObject({
        ...paging,
        search: z.string().max(80).optional(),
        category: z.string().max(50).optional(),
      })
      .parse(query);
    return page(
      await db.product.findMany({
        ...windowArgs(q),
        where: {
          category: q.category,
          name: { contains: q.search, mode: "insensitive" },
        },
        orderBy: [{ image: "asc" }, { id: "asc" }],
      }),
      q,
    );
  }
  @Get("commodities/:id/variants") async variants(@Param("id") id: string) {
    return [
      found(await db.product.findUnique({ where: { id: uuid.parse(id) } })),
    ];
  }
  @Get("merchants") async merchants(@Query() query: unknown) {
    const q = z.strictObject({ ...paging, regionId: uuid }).parse(query);
    return page(
      await db.shop.findMany({
        ...windowArgs(q),
        where: { areaId: q.regionId, active: true },
        orderBy: [{ name: "asc" }, { id: "asc" }],
      }),
      q,
    );
  }
  @Get("merchants/:id") async shop(@Param("id") id: string) {
    return found(
      await db.shop.findFirst({
        where: { id: uuid.parse(id), active: true },
        include: { area: true },
      }),
    );
  }
  @Get("prices") async prices(@Query() query: unknown) {
    const q = filter.parse(query);
    return page(
      (await latest(q.regionId, q.variantId, q.merchantId, undefined, q)).map(
        display,
      ),
      q,
    );
  }
  @Get("prices/history") async history(@Query() query: unknown) {
    const q = filter
      .extend({
        variantId: uuid,
        from: z.iso.datetime().optional(),
        to: z.iso.datetime().optional(),
      })
      .parse(query);
    const lte = q.to ? new Date(q.to) : new Date(),
      gte = q.from ? new Date(q.from) : new Date(+lte - 30 * 86400000);
    if (+lte - +gte > 90 * 86400000 || lte < gte)
      throw new BadRequestException();
    return page(
      (
        await db.price.findMany({
          ...windowArgs(q),
          where: {
            merchant: { areaId: q.regionId, active: true },
            variantId: q.variantId,
            merchantId: q.merchantId,
            withdrawn: null,
            sourceKind: demo ? undefined : { not: "SYNTHETIC" },
            observedAt: { gte, lte },
          },
          include: { merchant: true, variant: true },
          orderBy: order,
        })
      ).map(display),
      q,
    );
  }
  @Post("comparisons") @HttpCode(200) async basket(@Body() b: unknown) {
    const q = comparison.parse(b);
    const shops = await db.shop.findMany({
      where: { active: true, areaId: q.regionId },
      take: 101,
    });
    const candidates = new Set(shops.map((s) => s.id));
    if (
      (!shops.length &&
        !(await db.area.findUnique({
          where: { id: q.regionId },
          select: { id: true },
        }))) ||
      shops.length > 100 ||
      q.transportEstimates.some((c) => !candidates.has(c.merchantId)) ||
      (await db.product.count({
        where: { id: { in: q.items.map((i) => i.variantId) } },
      })) !== q.items.length
    )
      throw new BadRequestException();
    return compare(
      q,
      shops,
      await latest(
        q.regionId,
        undefined,
        undefined,
        q.items.map((i) => i.variantId),
      ),
    );
  }
}
