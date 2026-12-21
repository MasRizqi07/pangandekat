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
export const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: url }),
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
