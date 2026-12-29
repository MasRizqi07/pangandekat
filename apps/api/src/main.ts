import "reflect-metadata";
import { Module, HttpException } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { json, type Request, type Response, type NextFunction } from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { map } from "rxjs";
import { ZodError } from "zod";
import { Guard } from "./modules/auth/session";
import { PublicApi } from "./public";
import { PrivateApi } from "./private";
import { db, demo, identity, verifyClock } from "./db";
@Module({ controllers: [PublicApi, PrivateApi], providers: [Guard] })
class App {}
const errors: Record<number, string> = {
  400: "Periksa data masukan.",
  401: "Silakan masuk kembali.",
  403: "Akses ditolak.",
  404: "Data tidak ditemukan.",
  409: "Data sudah berubah atau terdaftar.",
  413: "Data terlalu besar.",
  422: "Periksa nilai dan satuan.",
  429: "Terlalu banyak permintaan. Coba lagi nanti.",
};
function fail(res: Response, status: number) {
  res.status(status).json({
    requestId: res.locals.id,
    error: {
      code: "HTTP_" + status,
      message: errors[status] ?? "Layanan sementara tidak tersedia.",
    },
  });
}
async function main() {
  await verifyClock();
  const port = Number(process.env.PORT ?? 3411);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw Error("Invalid PORT");
  if (
    !demo &&
    ((await db.profile.findUnique({ where: { id: identity(0) } })) ||
      (await db.price.findFirst({
        where: { sourceKind: "SYNTHETIC" },
        select: { id: true },
      })))
  )
    throw Error("Refusing to serve a demo database outside demo mode");
  const app = await NestFactory.create(App, {
    bodyParser: false,
    logger: ["error", "warn"],
  });
  app.enableShutdownHooks();
  const server = app.getHttpServer();
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 70000;
  server.once("close", () => void db.$disconnect());
  app.setGlobalPrefix("api/v1");
  app
    .getHttpAdapter()
    .getInstance()
    .set("json replacer", (_k: string, v: unknown) =>
      typeof v === "bigint" ? v.toString() : v,
    );
  app.use(
    helmet(),
    (req: Request, res: Response, next: NextFunction) => {
      res.locals.id = crypto.randomUUID();
      res.set({
        "Cache-Control": "private, no-store",
        "X-Request-ID": res.locals.id,
      });
      const start = Date.now();
      res.on("finish", () =>
        console.log(
          JSON.stringify({
            requestId: res.locals.id,
            method: req.method,
            path: req.route?.path ?? "unmatched",
            status: res.statusCode,
            ms: Date.now() - start,
          }),
        ),
      );
      if (
        demo &&
        (req.headers["sec-fetch-site"] === "cross-site" ||
          !["127.0.0.1", "localhost"].includes(req.hostname) ||
          (req.headers.origin &&
            !["http://localhost:3410", "http://127.0.0.1:3410"].includes(
              req.headers.origin,
            )))
      )
        return fail(res, 403);
      next();
    },
    json({ limit: "64kb" }),
  );
  const limit = (max: number) =>
    rateLimit({
      windowMs: 60000,
      limit: max,
      handler: (_req, res) => fail(res, 429),
    });
  app.use(limit(demo ? 1500 : 300));
  app.use("/api/v1/comparisons", limit(demo ? 120 : 10));
  app.use("/api/v1/price-reports", limit(demo ? 100 : 15));
  app.useGlobalInterceptors({
    intercept(ctx, next) {
      return next.handle().pipe(
        map((value) => ({
          ...(value && typeof value === "object" && "meta" in value
            ? value
            : { data: value }),
          requestId: ctx.switchToHttp().getResponse<Response>().locals.id,
        })),
      );
    },
  });
  app.useGlobalFilters({
    catch(err: unknown, ctx) {
      const code = (err as { code?: string })?.code;
      const status =
        err instanceof HttpException
          ? err.getStatus()
          : err instanceof ZodError
            ? 422
            : code === "P2025"
              ? 404
              : code === "P2002" || code === "P2003"
                ? 409
                : 503;
      fail(ctx.switchToHttp().getResponse<Response>(), status);
    },
  });
  await app.listen(
    port,
    !demo && process.env.BIND_PUBLIC === "yes" ? "0.0.0.0" : "127.0.0.1",
  );
}
void main().catch(() => {
  console.error(
    "API startup failed. Check configuration, database migrations and port.",
  );
  process.exitCode = 1;
  void db.$disconnect();
});
