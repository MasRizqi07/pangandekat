import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function inspect(page: Page) {
  const violations = (
    await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze()
  ).violations;
  expect
    .soft(
      violations.map((v) => [
        v.id,
        v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
      ]),
      page.url(),
    )
    .toEqual([]);
}
async function reflow(page: Page) {
  const trouble = await page.evaluate(() => {
    const bad = [
      ...document.querySelectorAll<HTMLElement>(
        "a,button,summary,select,input:not([type=checkbox]),label:has(input[type=checkbox])",
      ),
    ]
      .filter((el) => {
        const { width, height } = el.getBoundingClientRect();
        return width && height && (width < 43.9 || height < 43.9);
      })
      .map((el) => [el.tagName, el.innerText.slice(0, 28)]);
    return { bad, overflow: document.documentElement.scrollWidth > innerWidth };
  });
  expect.soft(trouble, page.url()).toEqual({ bad: [], overflow: false });
}
for (const dark of [false, true])
  test("catalogue, history and planner theme " + dark, async ({ page }) => {
    test.setTimeout(90000);
    page.setDefaultTimeout(4500);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.locator(".card").first().waitFor();
    if (dark)
      await page.getByRole("button", { name: "Gunakan tema gelap" }).click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      dark ? "dark" : "light",
    );
    await page.evaluate(() => document.fonts.ready);
    await inspect(page);
    for (const width of [
      320, 360, 375, 390, 480, 600, 704, 768, 790, 900, 1024, 1280, 1440,
    ]) {
      await page.setViewportSize({ width, height: 812 });
      await reflow(page);
    }
    for (const zoom of ["90%", "110%", "200%"]) {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.evaluate(
        (z) => (document.documentElement.style.fontSize = z),
        zoom,
      );
      await reflow(page);
    }
    await page.evaluate(() =>
      document.documentElement.style.removeProperty("font-size"),
    );
    await page.getByLabel("Kategori bahan").selectOption("Protein");
    await expect(page.locator(".card")).toHaveCount(2);
    const filter = page.getByRole("button", { name: "Filter", exact: true });
    await filter.click();
    await filter.hover();
    await inspect(page);
    await page.getByRole("combobox", { name: "Satuan" }).selectOption("ml");
    await expect(page.getByText(/Bahan tidak ditemukan/)).toBeVisible();
    await page.getByText("Hapus filter").click();
    await page.getByLabel("Urutan").selectOption("name");
    await page.getByLabel("Harga terkini saja").check();
    await page.getByText("Atur ulang").click();
    await page.getByLabel("Tampilkan baris").click();
    await expect(page.locator(".grid")).toHaveClass(/rows/);
    await reflow(page);
    await page.getByLabel("Tampilkan kisi").click();
    await page.getByLabel("Cari bahan pangan").fill("beras");
    await page.getByText("Cari harga", { exact: true }).click();
    await expect(page.locator("#board")).toBeFocused();
    await page.getByText("Beras Medium", { exact: true }).click();
    await page
      .getByLabel("Saring menurut toko")
      .selectOption({ label: "Pasar Pucang" });
    await reflow(page);
    await inspect(page);
    await page.getByLabel("Jumlah (g)").fill("750");
    await page
      .getByRole("button", { name: "Tambah Beras Medium ke daftar" })
      .click();
    await page.getByLabel("Tutup pesan").click();
    await page.getByText("Buka daftar belanja").click();
    await expect(page.getByLabel("Jumlah Beras Medium")).toHaveValue("750");
    await page.getByLabel("Naikkan 250 g Beras Medium").click();
    await expect(page.getByLabel("Jumlah Beras Medium")).toHaveValue("1000");
    await page.getByLabel("Kurangi 250 g Beras Medium").click();
    await page.getByLabel("Anggaran opsional").fill("20000");
    await expect(page.getByText(/Sisa Rp/)).toBeVisible();
    await inspect(page);
    await reflow(page);
    await page.getByText("Bandingkan harga", { exact: true }).click();
    await page.getByText(/Harga lengkap \(/).waitFor();
    await inspect(page);
    await reflow(page);
    await page.getByText("Edit daftar").click();
    await page.getByLabel("Hapus Beras Medium").click();
    await expect(page.getByText("Daftar belanja masih kosong")).toBeVisible();
    await page.getByText("Pilih bahan").click();
    await page.locator(".shops a").first().click();
    await expect(page.getByText("Harga terakhir")).toBeVisible();
    await page.getByText("Laporkan harga", { exact: true }).click();
    await page.getByRole("button", { name: /^Admin/ }).waitFor();
    await inspect(page);
    await reflow(page);
    await page.getByRole("button", { name: /^Admin/ }).click();
    await page.getByText("Moderasi", { exact: true }).click();
    await page.getByText("Riwayat audit").waitFor();
    await reflow(page);
    await inspect(page);
    await page
      .getByRole("combobox", { name: "Status" })
      .selectOption("REJECTED");
    await page.getByRole("link", { name: "Akses toko" }).click();
    await page.getByRole("heading", { name: "Kelola pedagang" }).waitFor();
    await inspect(page);
    await reflow(page);
    await page.getByRole("link", { name: "Katalog dan wilayah" }).click();
    await page.getByText("Tarik harga").click();
    await inspect(page);
    await reflow(page);
    await page.getByText("Bantuan", { exact: true }).click();
    await expect(page.getByText("Merencanakan belanja")).toBeVisible();
    await page.getByText("Privasi", { exact: true }).click();
    await expect(page.getByText("Di perangkat ini")).toBeVisible();
    await page.getByText("Tentang data", { exact: true }).click();
    await expect(page.getByText("Cara menghitung total")).toBeVisible();
    expect(errors).toEqual([]);
  });
test("keyboard controls and service retry", async ({ page }) => {
  await page.goto("/");
  await page.locator(".card").first().waitFor();
  await page.keyboard.press("Tab");
  await expect(page.getByText("Ke konten")).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Cari bahan pangan")).toBeFocused();
  await page.keyboard.type("cabai");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByText("Data simulasi", { exact: true })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.route(
    "**/api/v1/prices?*",
    (r) => r.fulfill({ status: 503, json: {} }),
    { times: 2 },
  );
  await page.reload();
  await page.getByText("Coba lagi", { exact: true }).click();
  await expect(page.locator(".card").first()).toBeVisible();
});
test("desktop controls, theme persistence and printable list", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Protein", exact: true }).click();
  await expect(page.locator(".card")).toHaveCount(2);
  await page.getByRole("button", { name: "Semua", exact: true }).click();
  const filter = page.getByRole("button", { name: /^Filter( aktif)?$/ });
  await filter.click();
  await page.getByLabel("Urutan").selectOption("recent");
  await page.getByLabel("Harga terkini saja").check();
  await expect(page.locator(".card")).toHaveCount(11);
  await expect(page.getByText("Wortel", { exact: true })).toHaveCount(0);
  await filter.click();
  await expect(page.getByLabel("Urutan")).toBeHidden();
  await page.getByText("Lihat semua", { exact: true }).click();
  await expect(page).toHaveURL(/\/harga$/);
  await page.getByLabel("Gunakan tema gelap").click();
  await page.reload();
  await page.getByLabel("Gunakan tema terang").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByLabel("Tambah Beras Medium").click();
  await page.getByLabel("Buka daftar Beras Medium").click();
  await page.getByText(/sebelum ongkos/).waitFor();
  await page.evaluate(() => {
    window.print = () => window.dispatchEvent(new Event("beforeprint"));
    window.addEventListener(
      "beforeprint",
      () => (document.body.dataset.printed = "yes"),
      { once: true },
    );
  });
  await page.getByText("Cetak daftar").click();
  await expect(page.locator("body")).toHaveAttribute("data-printed", "yes");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByText("Data simulasi", { exact: true })).toBeVisible();
  await expect(page.getByText("Estimasi belanja")).toBeVisible();
  await expect(page.getByLabel("Jumlah Beras Medium")).toHaveValue("1000");
  await expect(page.getByText("Masuk untuk menyimpan ke akun")).toBeHidden();
});
test("catalogue remains available when browser storage is denied", async ({
  page,
}) => {
  await page.addInitScript(() => {
    for (const key of ["localStorage", "sessionStorage"]) {
      Object.defineProperty(window, key, {
        get() {
          throw new DOMException("Denied", "SecurityError");
        },
      });
    }
  });
  await page.goto("/");
  await page.getByLabel("Gunakan tema gelap").click();
  await page.getByLabel("Tambah Beras Medium").click();
  await expect(page.getByText(/Izinkan penyimpanan lokal/)).toBeVisible();
  await page
    .getByLabel("Pilih wilayah")
    .selectOption({ label: "Sukolilo, Surabaya" });
  await expect(page.getByText("Toko Sari").first()).toBeVisible();
  await page.goto("/masuk");
  await page.getByRole("button", { name: /^Pengguna Simpan/ }).click();
  await expect(page.getByText(/Izinkan penyimpanan sesi/)).toBeVisible();
});
