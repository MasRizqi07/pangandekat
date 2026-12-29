import { expect, test } from "@playwright/test";

test("budget view keeps partial baskets separate and updates on zero travel", async ({
  page,
}) => {
  await page.goto("/harga");
  await page.getByLabel("Tambah Beras Medium").click();
  await page.goto("/belanja");
  await page.getByLabel(/Naikkan 250/).click();
  await expect(page.getByLabel("Jumlah Beras Medium")).toHaveValue("1250");
  await page.getByLabel(/Kurangi 250/).click();
  await page.getByLabel("Anggaran opsional").fill("1");
  await page.getByText("Bandingkan harga", { exact: true }).click();
  await page.getByRole("button", { name: "Saring sesuai anggaran" }).click();
  await expect(page.getByText(/Semua estimasi melebihi/)).toBeVisible();
  await expect(page.locator(".offers").first().locator("article")).toHaveCount(
    0,
  );
  await expect(
    page.locator(".offers").last().getByText("Tidak ada harga"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Tampilkan semua peringkat" }).click();
  await expect(
    page.locator(".offers").first().locator("article").first(),
  ).toBeVisible();
  await page.locator("summary").click();
  await page.getByLabel("Pasar Pucang").fill("0");
  await page.getByRole("checkbox").check();
  await expect(page.getByText("0 dari 1 toko sesuai anggaran")).toBeVisible();
  await page.getByText("Edit daftar").click();
  await page.getByLabel("Hapus Beras Medium").click();
  await expect(page.getByText("Daftar belanja masih kosong")).toBeVisible();
});

test("catalogue sorts by latest report independently of unit cost", async ({
  page,
}) => {
  await page.route("**/api/v1/prices?*", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    const now = Date.now();
    for (const p of body.data) {
      const rice = p.variantLabel === "Beras Medium";
      const cheap = p.merchantName === "Pasar Pucang";
      p.observedAt = new Date(
        now - (rice ? (cheap ? 600000 : 10000) : 300000),
      ).toISOString();
      p.priceIdr = cheap ? "14000" : "7500";
      p.packageQuantityBase = cheap ? "1000" : "500";
    }
    await route.fulfill({ response, json: body });
  });
  await page.goto("/harga");
  await page.getByRole("button", { name: "Filter", exact: true }).click();
  await page.getByLabel("Urutan").selectOption("recent");
  const top = page.locator(".card").first();
  await expect(top).toContainText("Beras Medium");
  await expect(top).toContainText("Rp14.000");
  await page.getByLabel("Urutan").selectOption("coverage");
  await expect(top).toContainText("Telur Ayam Ras");
});

test("seller pages through history, moderator cannot open admin-only routes", async ({
  page,
}) => {
  await page.goto("/masuk");
  await page.getByRole("button", { name: /^Pedagang / }).click();
  await page.getByText("Akun saya").waitFor();
  await page.getByRole("link", { name: "Portal pedagang" }).click();
  await page.getByRole("link", { name: "Perbarui Wortel" }).click();
  await expect(
    page.getByRole("combobox", { name: "Bahan" }).locator("option:checked"),
  ).toHaveText("Wortel");
  await page.goto("/merchant/harga?toko=invalid");
  await expect(page.getByText("Pilihan tidak tersedia")).toBeVisible();
  await page.goto("/merchant/riwayat");
  const rows = page.locator(".workspace p.box");
  await expect(rows).toHaveCount(20);
  await page.getByText("Muat catatan berikutnya").click();
  await expect(rows).toHaveCount(40);
  await page.goto("/akun");
  await page.getByText("Keluar").click();
  await page.waitForURL("/");
  await page.goto("/masuk");
  await page.getByRole("button", { name: /^Moderator / }).click();
  await page.getByText("Akun saya").waitFor();
  await page.getByRole("link", { name: "Antrean laporan" }).click();
  await page.getByLabel("Status").selectOption("REJECTED");
  await expect(
    page.getByRole("heading", { name: "Antrean laporan" }),
  ).toBeVisible();
  for (const route of ["/admin/katalog", "/admin/pedagang"]) {
    await page.goto(route);
    await expect(
      page.getByRole("heading", { name: "Akses ditolak" }),
    ).toBeVisible();
  }
});
