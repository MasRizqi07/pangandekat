import { db, demo, identity, verifyClock } from "./db";
const names = [
  "Beras Medium",
  "Cabai Merah Keriting",
  "Telur Ayam Ras",
  "Bawang Merah",
  "Minyak Goreng Curah",
  "Bawang Putih",
  "Tomat Merah",
  "Gula Pasir",
  "Cabai Rawit Merah",
  "Paha Ayam Ras",
  "Kentang",
  "Wortel",
];
const prices = [
  14500, 42000, 28500, 36000, 18000, 39000, 12500, 17500, 61500, 39500, 18500,
  15000,
];
const categories = [
  "Sembako",
  "Bumbu",
  "Protein",
  "Bumbu",
  "Sembako",
  "Bumbu",
  "Sayuran",
  "Sembako",
  "Bumbu",
  "Protein",
  "Sayuran",
  "Sayuran",
];
async function seed() {
  if (!demo || (await db.area.count()))
    throw Error("Only seed an empty local demo");
  await verifyClock();
  await db.$transaction(async (t) => {
    for (const [i, role] of [
      "USER",
      "USER",
      "MODERATOR",
      "ADMIN",
      "USER",
    ].entries())
      await t.profile.create({ data: { id: identity(i), role } });
    const products = await Promise.all(
      names.map((name, image) =>
        t.product.create({
          data: {
            name,
            category: categories[image],
            image,
            unit: image === 4 ? "ml" : "g",
          },
        }),
      ),
    );
    for (const [a, location] of ["Surabaya", "Sukolilo, Surabaya"].entries()) {
      const area = await t.area.create({ data: { name: location } });
      for (const [j, name] of (a
        ? ["Kios Mentari", "Toko Sari"]
        : ["Pasar Pucang", "Pasar Wonokromo", "Pasar Keputran", "Toko Makmur"]
      ).entries()) {
        const shop = await t.shop.create({ data: { name, areaId: area.id } });
        if (!j)
          await t.member.create({
            data: { merchantId: shop.id, userId: identity(1) },
          });
        const data = products.flatMap(({ id }, i) =>
          Array.from({ length: 5 }, (_, d) => ({
            merchantId: shop.id,
            variantId: id,
            packageQuantityBase: 1000,
            sourceKind: "SYNTHETIC",
            observedAt: new Date(
              Date.now() - (d * 24 + 1 + ((i + j) % 7)) * 3600000,
            ),
            priceIdr:
              prices[i] +
              ((j + i) % 4) * 500 +
              a * 500 +
              (d ? [500, -1500, 0, 1000][i % 4] * d : 0),
          })).filter(
            (_, d) =>
              !(j === 3 && i % 3 === 0) &&
              !(((j === 2 && i % 3 === 1) || i === 11) && d < 2),
          ),
        );
        await t.price.createMany({ data });
      }
    }
  });
}
seed().finally(() => db.$disconnect());
