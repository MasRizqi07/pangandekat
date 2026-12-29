import {
  Controller,
  Get,
  Post,
  Patch,
  Put,
  Delete,
  Req,
  Body,
  Param,
  UseGuards,
  ForbiddenException,
  ConflictException,
  BadRequestException,
  HttpCode,
  Query,
} from "@nestjs/common";
import { z } from "zod";
import { db, demo } from "./db";
import { admin, Guard, type Session } from "./modules/auth/session";
import { items, positive, uuid } from "./modules/shopping/compare";
import { found, page, paging, windowArgs } from "./common/http";
import { display } from "./public";
import type { Prisma } from "./generated/client";
const title = z.string().trim().min(2).max(80);
const historyWindow = z.strictObject({
  ...paging,
  limit: paging.limit.default(100),
});
const basket = z.strictObject({ title, items, budgetIdr: positive.nullish() });
const reason = z.strictObject({ reason: z.string().trim().min(3).max(400) });
const price = z.strictObject({
  variantId: uuid,
  priceIdr: positive,
  inputQuantity: z.string().regex(/^[1-9]\d{0,5}$/),
  inputUnit: z.enum(["kg", "g", "ml", "l"]),
  observedAt: z.iso.datetime(),
});
const report = price.extend({
  merchantId: uuid,
  note: z.string().trim().max(300).optional(),
});
async function normalize(b: z.infer<typeof price>) {
  const p = found(await db.product.findUnique({ where: { id: b.variantId } }));
  const observedAt = new Date(b.observedAt);
  if (
    (p.unit === "g") !== ["kg", "g"].includes(b.inputUnit) ||
    +observedAt > Date.now() ||
    Date.now() - +observedAt > 30 * 86400000
  )
    throw new BadRequestException();
  return {
    priceIdr: BigInt(b.priceIdr),
    variantId: b.variantId,
    observedAt,
    packageQuantityBase:
      Number(b.inputQuantity) * (["kg", "l"].includes(b.inputUnit) ? 1000 : 1),
  };
}
const audit = (
  t: Prisma.TransactionClient,
  actor: string,
  action: string,
  target: string,
  reason?: string,
) => t.audit.create({ data: { actor, action, target, reason } });
const getKey = (r: Session) =>
  z
    .string()
    .regex(/^[a-zA-Z0-9_-]{8,100}$/)
    .parse(r.headers["idempotency-key"]);
async function member(
  t: Prisma.TransactionClient,
  userId: string,
  merchantId: string,
) {
  const m = await t.member.findFirst({
    where: { userId, merchantId, active: true, merchant: { active: true } },
  });
  if (!m) throw new ForbiddenException();
}
function matches<T extends object>(row: T, values: Partial<T>) {
  for (const k of Object.keys(values) as (keyof T)[])
    if (
      String(row[k] ?? "") !== String(values[k] ?? "") ||
      (row[k] instanceof Date && Number(row[k]) !== Number(values[k]))
    )
      throw new ConflictException();
  return row;
}
@Controller()
@UseGuards(Guard)
export class PrivateApi {
  @Get("me") async me(@Req() r: Session) {
    return {
      ...r.user,
      members: await db.member.findMany({
        where: { userId: r.user.id, active: true, merchant: { active: true } },
        include: { merchant: true },
      }),
    };
  }
  @Post("privacy-requests") request(@Req() r: Session, @Body() b: unknown) {
    return audit(
      db,
      r.user.id,
      "PRIVACY",
      r.user.id,
      z
        .strictObject({ kind: z.enum(["Akses", "Koreksi", "Penghapusan"]) })
        .parse(b).kind,
    );
  }
  @Get("shopping-lists") async lists(@Req() r: Session, @Query() q: unknown) {
    const query = z.strictObject(paging).parse(q);
    return page(
      await db.basket.findMany({
        ...windowArgs(query),
        where: { userId: r.user.id, archived: false },
        orderBy: { id: "asc" },
      }),
      query,
    );
  }
  @Get("shopping-lists/:id") async detail(
    @Req() r: Session,
    @Param("id") id: string,
  ) {
    return found(
      await db.basket.findFirst({
        where: { id: uuid.parse(id), userId: r.user.id, archived: false },
      }),
    );
  }
  async validate(b: unknown) {
    const data = basket.parse(b);
    if (
      (await db.product.count({
        where: { id: { in: data.items.map((i) => i.variantId) } },
      })) !== data.items.length
    )
      throw new BadRequestException();
    return data;
  }
  @Post("shopping-lists") async save(@Req() r: Session, @Body() b: unknown) {
    return db.basket.create({
      data: { ...(await this.validate(b)), userId: r.user.id },
    });
  }
  @Patch("shopping-lists/:id") async change(
    @Req() r: Session,
    @Param("id") id: string,
    @Body() b: unknown,
  ) {
    return db.basket.update({
      where: { id: uuid.parse(id), userId: r.user.id, archived: false },
      data: await this.validate(b),
    });
  }
  @Put("shopping-lists/:id/budget") budget(
    @Req() r: Session,
    @Param("id") id: string,
    @Body() b: unknown,
  ) {
    return db.basket.update({
      where: { id: uuid.parse(id), userId: r.user.id, archived: false },
      data: z.strictObject({ budgetIdr: positive.nullable() }).parse(b),
    });
  }
  @Delete("shopping-lists/:id") @HttpCode(204) async remove(
    @Req() r: Session,
    @Param("id") id: string,
  ) {
    await db.basket.update({
      where: { id: uuid.parse(id), userId: r.user.id, archived: false },
      data: { archived: true },
    });
  }
  @Post("price-reports") async submit(@Req() r: Session, @Body() b: unknown) {
    const input = report.parse(b),
      userId = r.user.id,
      key = getKey(r);
    found(
      await db.shop.findFirst({
        where: { id: input.merchantId, active: true },
      }),
    );
    const data = {
      ...(await normalize(input)),
      merchantId: input.merchantId,
      note: input.note ?? null,
      userId,
      key,
    };
    return db.$transaction(async (t) => {
      await t.$queryRaw`SELECT 1 FROM "Profile" WHERE id=${userId}::uuid FOR UPDATE`;
      const old = await t.report.findUnique({
        where: { userId_key: { userId, key } },
      });
      if (old) return matches(old, data);
      const row = await t.report.create({ data });
      await audit(t, userId, "SUBMIT", row.id);
      return row;
    });
  }
  @Get("price-reports/mine") async mine(
    @Req() r: Session,
    @Query() q: unknown,
  ) {
    const query = historyWindow.parse(q);
    return page(
      await db.report.findMany({
        ...windowArgs(query),
        where: { userId: r.user.id },
        include: { merchant: true, variant: true },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      }),
      query,
    );
  }
  @Get("price-reports/:id") async one(
    @Req() r: Session,
    @Param("id") id: string,
  ) {
    return found(
      await db.report.findFirst({
        where: {
          id: uuid.parse(id),
          userId: r.user.role === "USER" ? r.user.id : undefined,
        },
      }),
    );
  }
  @Patch("merchants/:id/prices") async publish(
    @Req() r: Session,
    @Param("id") id: string,
    @Body() b: unknown,
  ) {
    const merchantId = uuid.parse(id),
      author = r.user.id,
      key = getKey(r);
    const data = {
      ...(await normalize(price.parse(b))),
      merchantId,
      author,
      key,
      sourceKind: "MERCHANT",
    };
    return db.$transaction(async (t) => {
      await t.$queryRaw`SELECT 1 FROM "Member" WHERE "userId"=${author}::uuid AND "merchantId"=${merchantId}::uuid FOR UPDATE`;
      await member(t, author, merchantId);
      const old = await t.price.findUnique({
        where: { author_key: { author, key } },
      });
      if (old) return matches(old, data);
      const row = await t.price.create({ data });
      await audit(t, author, "PUBLISH", row.id);
      return row;
    });
  }
  @Get("merchants/:id/price-history") async history(
    @Req() r: Session,
    @Param("id") id: string,
    @Query() q: unknown,
  ) {
    await member(db, r.user.id, uuid.parse(id));
    const query = historyWindow.parse(q);
    return page(
      (
        await db.price.findMany({
          ...windowArgs(query),
          where: {
            merchantId: id,
            withdrawn: null,
            sourceKind: demo ? undefined : { not: "SYNTHETIC" },
          },
          include: { merchant: true, variant: true },
          orderBy: [
            { observedAt: "desc" },
            { createdAt: "desc" },
            { id: "desc" },
          ],
        })
      ).map(display),
      query,
    );
  }
  @Get("admin/reports") async queue(@Req() r: Session, @Query() q: unknown) {
    admin(r, true);
    const query = z
      .strictObject({
        ...paging,
        status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
      })
      .parse(q);
    return page(
      await db.report.findMany({
        ...windowArgs(query),
        where: { status: query.status },
        include: { merchant: true, variant: true },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      }),
      query,
    );
  }
  @Post("admin/reports/:id/:decision") async resolve(
    @Req() r: Session,
    @Param("id") id: string,
    @Param("decision") action: string,
    @Body() b: unknown,
  ) {
    const actor = admin(r, true),
      why = reason.parse(b).reason;
    const status =
      z.enum(["approve", "reject"]).parse(action) === "approve"
        ? "APPROVED"
        : "REJECTED";
    return db.$transaction(async (t) => {
      const row = found(
        await t.report.findUnique({ where: { id: uuid.parse(id) } }),
      );
      if (row.userId === actor) throw new ForbiddenException();
      if (
        !(
          await t.report.updateMany({
            where: { id, status: "PENDING", merchant: { active: true } },
            data: { status, reason: why },
          })
        ).count
      )
        throw new ConflictException();
      const {
        merchantId,
        variantId,
        priceIdr,
        packageQuantityBase,
        observedAt,
      } = row;
      if (status === "APPROVED")
        await t.price.create({
          data: {
            merchantId,
            variantId,
            priceIdr,
            packageQuantityBase,
            observedAt,
            reportId: id,
            sourceKind: "COMMUNITY",
            author: row.userId,
          },
        });
      await audit(t, actor, status, id, why);
      return { id, status };
    });
  }
  @Post("admin/observations/:id/withdraw") withdraw(
    @Req() r: Session,
    @Param("id") id: string,
    @Body() b: unknown,
  ) {
    const actor = admin(r),
      why = reason.parse(b).reason;
    return db.$transaction(async (t) => {
      await t.price.update({
        where: { id: uuid.parse(id), withdrawn: null },
        data: { withdrawn: why },
      });
      return audit(t, actor, "WITHDRAW", id, why);
    });
  }
  @Get("admin/audit") async logs(@Req() r: Session, @Query() q: unknown) {
    admin(r, true);
    const query = historyWindow.parse(q);
    return page(
      await db.audit.findMany({
        ...windowArgs(query),
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      }),
      query,
    );
  }
  @Get("admin/memberships") async members(
    @Req() r: Session,
    @Query() q: unknown,
  ) {
    admin(r);
    const query = historyWindow.parse(q);
    return page(
      await db.member.findMany({
        ...windowArgs(query),
        orderBy: { id: "asc" },
        include: { merchant: true },
      }),
      query,
    );
  }
  @Post("admin/merchants/:id/memberships") assign(
    @Req() r: Session,
    @Param("id") id: string,
    @Body() b: unknown,
  ) {
    const actor = admin(r),
      data = {
        merchantId: uuid.parse(id),
        ...z.strictObject({ userId: uuid }).parse(b),
      };
    return db.$transaction(async (t) => {
      const m = await t.member.upsert({
        where: { userId_merchantId: data },
        create: data,
        update: { active: true },
      });
      await audit(t, actor, "GRANT", m.id);
      return m;
    });
  }
  @Patch("admin/memberships/:id") revoke(
    @Req() r: Session,
    @Param("id") id: string,
    @Body() b: unknown,
  ) {
    const actor = admin(r),
      data = z.strictObject({ active: z.boolean() }).parse(b);
    return db.$transaction(async (t) => {
      const m = await t.member.update({ where: { id: uuid.parse(id) }, data });
      await audit(t, actor, data.active ? "GRANT" : "REVOKE", id);
      return m;
    });
  }
  @Post("admin/commodities") create(@Req() r: Session, @Body() b: unknown) {
    const actor = admin(r),
      data = z
        .strictObject({
          name: title,
          category: title,
          unit: z.enum(["g", "ml"]),
        })
        .parse(b);
    return db.$transaction(async (t) => {
      const row = await t.product.create({ data });
      await audit(t, actor, "CREATE", row.id);
      return row;
    });
  }
  @Patch("admin/commodities/:id") edit(
    @Req() r: Session,
    @Param("id") id: string,
    @Body() b: unknown,
  ) {
    const actor = admin(r),
      data = z.strictObject({ category: title }).parse(b);
    return db.$transaction(async (t) => {
      const row = await t.product.update({
        where: { id: uuid.parse(id) },
        data,
      });
      await audit(t, actor, "CATEGORY", id, data.category);
      return row;
    });
  }
  @Post("admin/merchants") shop(@Req() r: Session, @Body() b: unknown) {
    const actor = admin(r),
      data = z.strictObject({ name: title, areaId: uuid }).parse(b);
    return db.$transaction(async (t) => {
      const row = await t.shop.create({ data });
      await audit(t, actor, "SHOP", row.id);
      return row;
    });
  }
  @Post("admin/regions") area(@Req() r: Session, @Body() b: unknown) {
    const actor = admin(r),
      data = z.strictObject({ name: title }).parse(b);
    return db.$transaction(async (t) => {
      const row = await t.area.create({ data });
      await audit(t, actor, "REGION", row.id);
      return row;
    });
  }
  @Patch("admin/regions/:id") rename(
    @Req() r: Session,
    @Param("id") id: string,
    @Body() b: unknown,
  ) {
    const actor = admin(r),
      data = z.strictObject({ name: title }).parse(b);
    return db.$transaction(async (t) => {
      const row = await t.area.update({ where: { id: uuid.parse(id) }, data });
      await audit(t, actor, "REGION_EDIT", id);
      return row;
    });
  }
}
