import { PrismaClient } from "./generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
const url = process.env.DATABASE_URL;
if (!url) throw Error("DATABASE_URL required");
export const demo = process.env.LOCAL_DEMO === "yes";
if (
  demo &&
  (process.env.NODE_ENV === "production" ||
    !["127.0.0.1", "localhost"].includes(new URL(url).hostname) ||
    !process.env.DEMO_KEY ||
    process.env.DEMO_KEY.length < 40 ||
    process.env.AUTH_ISSUER)
)
  throw Error("Demo requires isolated local configuration");
if (!demo && process.env.DEMO_KEY)
  throw Error("Remove demo settings outside local mode");
export const db = new PrismaClient({
  // adapter-pg parses TIMESTAMPTZ text as UTC. Require UTC at the connection,
  // while the browser formats the same instant in Asia/Jakarta.
  adapter: new PrismaPg({ connectionString: url, options: "-c timezone=UTC" }),
});
export const personas = [
  "Pengguna",
  "Pedagang",
  "Moderator",
  "Admin",
  "Pengguna lain",
];
export const identity = (index: number) =>
  "11111111-1111-4111-8111-11111111111" + index;

export async function verifyClock() {
  const [row] = await db.$queryRaw<
    { zone: string; instant: Date }[]
  >`SELECT current_setting('TimeZone') AS zone, TIMESTAMPTZ '2026-01-01 07:00:00+07' AS instant`;
  if (
    row?.zone !== "UTC" ||
    row.instant.toISOString() !== "2026-01-01T00:00:00.000Z"
  )
    throw Error("PostgreSQL session must use UTC");
}
