import { test, expect, type Page } from "@playwright/test";
const login = async (page: Page, name: string) => {
  await page.goto("/masuk");
  await page
    .getByRole("button", {
      name:
        name === "Pengguna" ? /^Pengguna Simpan/ : new RegExp("^" + name + " "),
    })
    .click();
  await expect(page.getByText("Akun saya")).toBeVisible();
};
for (const width of [390, 1366])
  test("guest " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    await expect(
      page.getByText("Data simulasi", { exact: true }),
    ).toBeVisible();
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    await page.getByLabel("Cari bahan pangan").fill("beras");
    await page.getByText("Beras Medium", { exact: true }).click();
    await expect(page.getByText("Riwayat 30 hari")).toBeVisible();
    await page
      .getByRole("button", { name: "Tambah Beras Medium ke daftar" })
      .click();
    await page.getByRole("navigation").getByText("Daftar Belanja").click();
    await page.getByLabel("Jumlah Beras Medium").fill("500");
    await page.getByLabel("Anggaran opsional").fill("15000");
    await page.reload();
    await expect(page.getByLabel("Jumlah Beras Medium")).toHaveValue("500");
    await page.getByText("Bandingkan harga", { exact: true }).click();
    await expect(
      page.getByText("Sisa anggaran", { exact: false }).first(),
    ).toBeVisible();
    await expect(
      page.getByText("Belum lengkap", { exact: false }),
    ).toBeVisible();
    await page.locator("summary").click();
    await page.getByLabel("Pasar Pucang").fill("20000");
    await page.getByRole("checkbox").check();
    await expect(
      page.getByText("Melebihi anggaran", { exact: false }),
    ).toBeVisible();
  });
test("user saves, updates, restores and archives list", async ({ page }) => {
  await login(page, "Pengguna");
  await page.goto("/harga");
  await page.getByLabel("Tambah Beras Medium").click();
  await page.goto("/belanja");
  const title = "Uji " + Date.now();
  await page.getByLabel("Nama daftar").fill(title);
  await page.getByText("Simpan daftar", { exact: true }).click();
  await expect(
    page.getByText("Daftar tersimpan.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Tutup pesan").click();
  await page.getByLabel("Tujuan").selectOption({ label: title });
  await page.getByLabel("Jumlah Beras Medium").fill("1250");
  await page.getByLabel("Nama daftar").fill(title + " revisi");
  await page.getByText("Simpan daftar", { exact: true }).click();
  await expect(
    page.getByText("Daftar tersimpan.", { exact: true }),
  ).toBeVisible();
  page.on("dialog", (d) => d.accept());
  await page.getByText("Kosongkan", { exact: true }).click();
  await expect(page.getByText("Daftar belanja masih kosong")).toBeVisible();
  await page.goto("/akun");
  const list = page.locator(".row").filter({ hasText: title + " revisi" });
  await list.getByText("Buka", { exact: true }).click();
  await expect(page.getByLabel("Jumlah Beras Medium")).toHaveValue("1250");
  await page.goto("/akun/daftar-belanja");
  await list.getByText("Arsipkan").click();
  await expect(list).toHaveCount(0);
});
test("report pending then moderator rejects", async ({ page }) => {
  await login(page, "Pengguna");
  await page.getByText("Laporan saya").click();
  const note = "Uji browser " + Date.now();
  await page.getByLabel("Harga (Rp)").fill("15200");
  await page.getByLabel("Catatan").fill(note);
  await page.getByText("Kirim laporan").click();
  await expect(page.getByText(note)).toBeVisible();
  await page.goto("/akun");
  await page.getByText("Keluar").click();
  await page.waitForURL("/");
  await login(page, "Moderator");
  await page.getByText("Moderasi", { exact: true }).click();
  const row = page.locator("article").filter({ hasText: note });
  await row.getByLabel("Keputusan").selectOption("reject");
  await row.getByLabel("Alasan").fill("Simulasi lokal");
  await row.getByText("Simpan keputusan").click();
  await expect(row).toHaveCount(0);
});
test("merchant can inspect own history only", async ({ page }) => {
  await login(page, "Pedagang");
  await page.getByText("Portal pedagang").click();
  await page.getByText("Riwayat harga").click();
  await expect(page.getByText(/Rp/).first()).toBeVisible();
  await page.goto("/admin");
  await expect(page.getByText(/Akses ditolak/)).toBeVisible();
});
test("admin quality, audit and catalogue", async ({ page }) => {
  await login(page, "Admin");
  await page.getByText("Moderasi", { exact: true }).click();
  await expect(page.getByText(/Pasangan bahan dan toko/)).toBeVisible();
  await page.getByText("Riwayat audit").click();
  await expect(page.getByText(/REJECTED/).first()).toBeVisible();
  await expect(page.getByText("Tambah bahan", { exact: true })).toBeVisible();
});
test("mobile coverage switch and missing price", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/harga");
  await page
    .getByLabel("Pilih wilayah")
    .selectOption({ label: "Sukolilo, Surabaya" });
  await expect(page.getByText("Toko Sari").first()).toBeVisible();
  await page.getByLabel("Cari bahan pangan").fill("wortel");
  await expect(page.getByText(/Harga terkini belum tersedia/)).toBeVisible();
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(320);
});
