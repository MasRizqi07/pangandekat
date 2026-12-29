import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { localDemo } from "./demo-ready.mjs";

const baseURL = await localDemo();
const folder = "docs/screenshots";
await mkdir(folder, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const findings = [];
async function accessibility(page, name) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  for (const issue of violations)
    findings.push([name, issue.id, issue.nodes.map((node) => node.target)]);
}
const desktop = { width: 1366, height: 980 };
const mobile = { width: 390, height: 844 };

async function visit(persona) {
  const context = await browser.newContext({
    baseURL,
    viewport: desktop,
    reducedMotion: "reduce",
    timezoneId: "Asia/Jakarta",
    locale: "id-ID",
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  if (persona) {
    await page.goto("/masuk");
    await page
      .getByRole("button", { name: new RegExp("^" + persona + " ") })
      .first()
      .click();
    await page.getByText("Akun saya").waitFor();
  }
  return page;
}
async function shot(page, name, viewport = desktop) {
  await page.setViewportSize(viewport);
  await page.locator("h1").waitFor();
  await page.getByText("Data simulasi", { exact: true }).waitFor();
  await page.waitForLoadState("networkidle");
  await page.locator("text=Memuat akun…").waitFor({ state: "hidden" });
  await page.locator("text=Memuat catatan…").waitFor({ state: "hidden" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode()));
    window.scrollTo(0, 0);
  });
  assert.equal(await page.locator("h1").count(), 1, name);
  assert.equal(await page.locator("main [role=alert]").count(), 0, name);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
    name,
  );
  assert.deepEqual(errors, []);
  await page.screenshot({
    path: folder + "/" + name + ".png",
    animations: "disabled",
  });
  console.log(name, viewport.width, await page.title());
  await accessibility(page, name);
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ ...viewport, width });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
      name + " overflows at " + width,
    );
  }
  await page.setViewportSize(viewport);
}
try {
  const page = await visit();
  await page.goto("/");
  await page.locator(".card").first().waitFor();
  await shot(page, "beranda", { width: 1366, height: 1070 });
  await shot(page, "beranda-ponsel", { width: 390, height: 990 });
  await page.getByLabel("Gunakan tema gelap").click();
  await page.getByLabel("Gunakan tema terang").waitFor();
  await shot(page, "malam", { width: 390, height: 990 });
  await page.getByLabel("Gunakan tema terang").click();
  await page.goto("/harga");
  await page.setViewportSize(desktop);
  await page.getByLabel("Tampilkan baris").click();
  await page.getByRole("button", { name: "Filter", exact: true }).click();
  await shot(page, "harga");
  await page.getByText("Beras Medium", { exact: true }).click();
  await page.getByText("Riwayat 30 hari").waitFor();
  await shot(page, "bahan");
  await page.locator(".row a").first().click();
  await page.waitForURL("**/pedagang/*");
  await shot(page, "toko");
  await page.goto("/belanja");
  await shot(page, "kosong", mobile);
  await page.goto("/harga");
  for (const name of ["Beras Medium", "Telur Ayam Ras", "Bawang Merah"]) {
    await page.getByLabel("Tambah " + name, { exact: true }).click();
  }
  await page.goto("/belanja");
  await page.getByLabel("Jumlah Bawang Merah").fill("250");
  await page.getByLabel("Anggaran opsional").fill("53500");
  await page.getByText(/sebelum ongkos/).waitFor();
  await shot(page, "belanja");
  await shot(page, "belanja-ponsel", mobile);
  await page.getByText("Bandingkan harga", { exact: true }).click();
  await page.getByText("Saring sesuai anggaran").waitFor();
  await shot(page, "bandingkan", { width: 1366, height: 1350 });
  await page.getByText("Saring sesuai anggaran").click();
  await shot(page, "anggaran", mobile);
  await page.getByRole("button", { name: "Tampilkan semua peringkat" }).click();
  await page.locator("summary").click();
  await page.getByLabel("Pasar Pucang").fill("0");
  await page.getByLabel("Pasar Wonokromo").fill("4000");
  await page.getByRole("checkbox").check();
  await page.getByText(/Lengkap dengan ongkos \(2\)/).waitFor();
  await shot(page, "ongkos", { width: 390, height: 990 });
  for (const path of ["bantuan", "tentang-data", "privasi", "masuk"]) {
    await page.goto("/" + path);
    await shot(page, path);
  }
  await page.context().close();
  const recovery = await browser.newContext({ baseURL, viewport: mobile });
  const missing = await recovery.newPage();
  await missing.goto("/halaman-tidak-ada");
  await missing.getByText("Halaman tidak ditemukan").waitFor();
  await missing.screenshot({ path: folder + "/tidak-ditemukan.png" });
  await accessibility(missing, "tidak-ditemukan");
  await missing.getByRole("link", { name: "Kembali ke Beranda" }).click();
  await missing.locator(".card").first().waitFor();
  await recovery.close();
  for (const [role, paths] of [
    ["Pengguna", ["akun", "akun/daftar-belanja", "akun/laporan"]],
    ["Pedagang", ["merchant", "merchant/harga", "merchant/riwayat"]],
    ["Moderator", ["admin/laporan"]],
    ["Admin", ["admin", "admin/katalog", "admin/pedagang"]],
  ]) {
    const session = await visit(role);
    for (const path of paths) {
      await session.goto("/" + path);
      await session.locator(".workspace h1").waitFor();
      await shot(session, path.replaceAll("/", "-"));
    }
    await session.context().close();
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(findings, []);
  console.log("No WCAG 2.0/2.1 A/AA axe violations in gallery views.");
} finally {
  await browser.close();
}
