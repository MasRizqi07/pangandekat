import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";

import { localDemo } from "./demo-ready.mjs";
assert.equal(process.env.LOCAL_DEMO, "yes");
assert.equal(
  process.argv[2],
  "--synthetic-writes",
  "Use only on a disposable demo",
);
const baseURL = await localDemo();
const browser = await chromium.launch();
const errors = [];
const suffix = Date.now().toString().slice(-7);
async function session(name) {
  const page = await browser.newPage({
    baseURL,
    locale: "id-ID",
    viewport: { width: 390, height: 844 },
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/masuk");
  await page
    .getByRole("button", { name: new RegExp("^" + name + " ") })
    .first()
    .click();
  await page.getByText("Akun saya").waitFor();
  return page;
}
async function submit(page, label, container = page) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) =>
        ["POST", "PATCH"].includes(r.request().method()) &&
        r.url().includes("/api/v1/"),
    ),
    container.getByRole("button", { name: label, exact: true }).click(),
  ]);
  assert.ok(response.ok(), label + " " + response.status());
  console.log(label, response.status());
  await page.getByLabel("Tutup pesan").click();
  return (await response.json()).data;
}
try {
  const buyer = await session("Pengguna lain");
  const id = (
    await buyer.locator(".workspace .box p").first().innerText()
  ).split(" · ")[1];
  await buyer.getByLabel("Permintaan data pribadi").selectOption("Koreksi");
  await submit(buyer, "Ajukan permintaan");
  await buyer.getByText("Laporan saya").click();
  await buyer.getByLabel("Harga (Rp)").fill("15400");
  await buyer.getByLabel("Catatan").fill("Simulasi " + suffix);
  await submit(buyer, "Kirim laporan");
  const moderator = await session("Moderator");
  await moderator.getByRole("link", { name: "Antrean laporan" }).click();
  const report = moderator
    .locator("article")
    .filter({ hasText: "Simulasi " + suffix });
  await report.getByLabel("Keputusan").selectOption("approve");
  await report.getByLabel("Alasan").fill("Pemeriksaan simulasi");
  await submit(moderator, "Simpan keputusan", report);
  await buyer.reload();
  await expect(
    buyer.locator("article").filter({ hasText: "Simulasi " + suffix }),
  ).toContainText("Disetujui");
  const seller = await session("Pedagang");
  await seller.getByText("Portal pedagang").click();
  await seller.getByLabel("Perbarui Wortel", { exact: true }).click();
  await seller.getByLabel("Harga (Rp)").fill("15875");
  const price = await submit(seller, "Terbitkan harga");
  await seller.getByText("Riwayat harga", { exact: true }).click();
  await expect(seller.locator(".workspace p.box").first()).toContainText(
    "15.875",
  );
  const admin = await session("Admin");
  await admin.getByText("Katalog dan wilayah").click();
  await admin.getByText("Tarik harga", { exact: true }).click();
  const withdrawal = admin
    .locator("details form")
    .filter({ hasText: "15.875" })
    .first();
  await withdrawal.locator("input").fill("Pemeriksaan penarikan simulasi");
  const receipt = await submit(admin, "Tarik", withdrawal);
  assert.equal(receipt.target, price.id);
  await seller.reload();
  await expect(seller.locator(".workspace p.box").first()).toBeVisible();
  await expect(seller.locator(".workspace p.box").first()).not.toContainText(
    "15.875",
  );
  await admin.getByText("Akses toko", { exact: true }).click();
  await admin.getByLabel("ID pengguna").fill(id);
  await submit(admin, "Berikan akses");
  const member = admin.locator(".row").filter({ hasText: id }).first();
  await submit(admin, "Cabut akses", member);
  await submit(admin, "Aktifkan", member);
  await submit(admin, "Cabut akses", member);
  await admin.getByRole("link", { name: "Katalog dan wilayah" }).click();
  const name = "Bahan simulasi " + suffix;
  await admin.getByLabel("Nama varian").fill(name);
  await admin.getByLabel("Kategori", { exact: true }).fill("Sampel");
  await submit(admin, "Tambah bahan");
  await admin
    .getByRole("combobox", { name: "Bahan", exact: true })
    .selectOption({ label: name });
  await admin.getByLabel("Kategori baru").fill("Sampel baru");
  await submit(admin, "Ubah kategori");
  const area = "Area uji " + suffix;
  await admin.getByLabel("Wilayah", { exact: true }).fill(area);
  await submit(admin, "Tambah wilayah");
  await admin.getByLabel("Pilih wilayah").selectOption({ label: area });
  await admin.getByLabel("Nama baru untuk " + area).fill(area + " baru");
  await submit(admin, "Perbarui wilayah");
  await admin
    .getByLabel("Nama toko di " + area + " baru")
    .fill("Toko uji " + suffix);
  await submit(admin, "Tambah toko");
  await admin.reload();
  await expect(
    admin.getByText("Kualitas data · " + area + " baru"),
  ).toBeVisible();
  await admin.goto("/harga");
  await expect(admin.locator(".shops")).toContainText("Toko uji " + suffix);
  assert.deepEqual(errors, []);
  console.log(
    "Verified moderation, publication, withdrawal, membership and catalogue. No console errors.",
  );
} finally {
  await browser.close();
}
