# Design System | PanganDekat

[Tema terang](docs/screenshots/beranda-ponsel.png) · [Tema gelap](docs/screenshots/malam.png) · [Portal toko](docs/screenshots/merchant.png)

Pertahankan nama bahan pada tombol pembaruan dan label teks untuk kesegaran. Warna status hanya membantu pemindaian. [Laporan pengujian](docs/product/QA-2026-12-29.md) mencatat pasangan warna dan lebar layar yang diperiksa.

> **Navigasi:** [README](README.md) · [Design](Design.md) · [Testing](Testing.md) · [Context](Context.md)

**Version:** 1.1.0 | **Theme:** Fresh, Reliable, Practical (Light & Dark) | **Updated:** 2026-12-25 | **Status:** Implemented in `apps/web/src/app/style.css` · Full Device & Screen-Reader Audit Ongoing

> [!NOTE]
> Bagian ini menyelaraskan token desain awal dengan token CSS aktual yang diimplementasikan di `apps/web/src/app/style.css`, `market.css`, dan `workspace.css` (termasuk tema gelap `html[data-theme="dark"]` serta tipografi variabel lokal).

---

## 1. Brand Direction

Identitas visual PanganDekat dirancang hangat, tenang, dan mudah dipindai untuk kebutuhan belanja harian di Indonesia: memadukan latar *warm paper*, hijau pinus yang tegas, aksen kuning hangat, serta angka tabular yang presisi. Hindari efek gradien berlebihan, lencana dekoratif tanpa makna data, atau animasi yang menghambat keterbacaan.

- **Ikon & Manifest PWA:** `apps/web/public/icon.svg` dan `apps/web/src/app/manifest.ts` (`theme_color: #166534`, `background_color: #F7FAF8`).
- **Nama kerja:** **PanganDekat** (pemeriksaan merek dagang dan domain tetap terbuka).

---

## 2. Semantic Color Tokens (Actual CSS Implementation)

Token didefinisikan sebagai CSS custom properties pada `:root` (mode terang) dan `html[data-theme="dark"]` (mode gelap) di `apps/web/src/app/style.css`:

| CSS Variable | Light Value | Dark Value | Fungsi Semantik |
|---|---|---|---|
| `--paper` | `#faf9f3` | `#10221b` | Latar utama halaman |
| `--surface` | `#ffffff` | `#192f26` | Kartu, panel, dan dialog |
| `--ink` | `#152f25` | `#f7f5e9` | Teks utama kontras tinggi |
| `--quiet` | `#4a6054` | `#c3d5c8` | Teks sekunder & metadata |
| `--pine` | `#105939` | `#b0eab7` | Aksen merek & tautan utama |
| `--action` | `#105939` | `#b0eab7` | Latar tombol aksi utama (CTA) |
| `--on-action` | `#ffffff` | `#123525` | Teks di atas tombol CTA |
| `--hover` | `#083c28` | `#d8f8d6` | Status hover / aktif CTA |
| `--tint` | `#e4f2e3` | `#294834` | Latar lembut sorotan / status positif |
| `--rule` | `#d5ded3` | `#405a4b` | Garis pemisah & border halus |
| `--edge` | `#687f70` | `#9bb7a4` | Border kontrol interaktif |
| `--accent` | `#ffbe54` | `#ffbe54` | Aksen sorotan visual |
| `--notice` | `#793c08` | `#ffdb99` | Teks peringatan / data stale / simulasi |
| `--notice-bg` | `#ffedca` | `#503217` | Latar peringatan / data stale |
| `--focus` | `#823fba` | `#ffce77` | Cincin fokus keyboard |
| `--hero` | `#f8edcc` | `#213f30` | Latar area tajuk utama |
| `--hero-ink` | `#173e2c` | `#faf6e3` | Teks utama di area tajuk |
| `--hero-accent` | `#14633d` | `#ffce77` | Aksen tajuk |

> [!IMPORTANT]
> Warna tidak pernah menjadi satu-satunya penanda status (kesegaran, anggaran terlampaui, error, atau kelengkapan keranjang). Selalu sertakan teks eksplisit. Pengujian `@axe-core/playwright` telah dijalankan pada tema terang dan gelap di layar tercakup suite E2E (`tests/e2e/design.spec.ts`), namun audit manual penuh di perangkat fisik tetap diperlukan sebelum pilot.

---

## 3. Typography

PanganDekat menggunakan dua font variabel yang di-bundle secara lokal melalui `@fontsource-variable` agar cepat dimuat tanpa ketergantungan jaringan eksternal:

- **Display (`--display`):** `"Fraunces Variable", Georgia, serif` untuk judul utama dan penekanan editorial yang hangat.
- **Body & UI (`--body`):** `"Plus Jakarta Sans Variable", sans-serif` untuk antarmuka, label formulir, dan tabel harga.
- **Numeric Precision:** `font-variant-numeric: tabular-nums` diterapkan secara global pada `body` agar kolom angka Rupiah dan kuantitas sejajar vertikal.

| Token | Ukuran / Tinggi Baris | Bobot | Penggunaan |
|---|---|---|---|
| `display` | 40/48px desktop · 32/40px mobile | 700 | Tajuk utama halaman |
| `h1` | 30/38px desktop · 26/34px mobile | 700 | Judul halaman |
| `h2` | 24/32px | 600 | Judul bagian utama |
| `h3` | 20/28px | 600 | Judul kartu / kelompok |
| `body` | 16/24px | 400–500 | Teks utama dan input formulir (min. 16px di mobile) |
| `body-sm` | 14/20px | 400 | Detail sekunder & metadata |
| `label` | 14/20px | 600–700 | Label kontrol & tombol |
| `caption` | 12/16px | 500 | Metadata pelengkap (bukan label kritis) |
| `price` | 20/28px | 700 | Harga utama, angka tabular |

Nama komoditas dan toko yang panjang membungkus (*wrap* dengan `overflow-wrap: anywhere`) tanpa memotong harga atau satuan.

---

## 4. Spacing, Layout, Shape & Motion

```css
/* Fondasi terimplementasi di apps/web/src/app/style.css */
--round: 12px;
--pad: clamp(1rem, 2vw, 1.75rem);
--gap: clamp(0.875rem, 1.6vw, 1.5rem);
--easing: cubic-bezier(0.22, 1, 0.36, 1);
/* Lebar konten maksimum: min(1216px, 100% - 2rem) */
/* Target sentuh minimum: min-height: 44px; min-width: 44px */
```

- **Skala ruang dasar 4px:** `4, 8, 12, 16, 20, 24, 32, 40, 48, 64px`.
- **Breakpoints:** `0–639px` (mobile), `640–767px` (large mobile), `768–1023px` (tablet), `1024px+` (desktop), `1280px+` (wide desktop). Uji reflow tetap menyertakan lebar `320px`.
- **Radius:** `8px` (kecil), `12px` (kartu/panel utama), `16px` (panel besar), `9999px` hanya untuk chip/filter ringkas.
- **Motion:** transisi singkat (`120ms` sampai `180ms`) dan wajib mematuhi `@media (prefers-reduced-motion: reduce)`.

---

## 5. Component Specification

| Komponen | Varian | Status Wajib |
|---|---|---|
| **Button** | primary, secondary, ghost, destructive, icon (dengan `aria-label`) | default, hover, focus, active, disabled, loading |
| **Input** | text, numeric amount, search, date/time | normal, focus, error, disabled, readonly |
| **Select** | wilayah, komoditas, varian, satuan | open, empty, keyboard, error |
| **Card** | price, merchant, comparison, summary | normal, selected, stale/partial, skeleton |
| **Badge** | fresh, stale, pending, rejected, withdrawn, source type | teks wajib (ikon opsional) |
| **Dialog / Sheet** | konfirmasi, filter seluler, rincian | heading berlabel, focus management, tutup via keyboard |
| **Table / Responsive List** | riwayat harga, portal pedagang, moderasi | paginasi, kosong, berubah menjadi kartu pada layar kecil |
| **Alert & Notice** | info, warning, error, label mode simulasi | teks aksesibel, tombol retry bila dapat dipulihkan |
| **Navigation** | tab bawah seluler, header desktop, navigasi portal peran | status aktif (`aria-current`), fokus keyboard jelas |

### Kontrak Data Kartu Inti

- **PriceCard:** `variantLabel`, `packageQuantityBase`, `baseUnit`, `priceIdr`, `observedAt`, `sourceKind`, `freshness`, `merchantName`. Harga dan satuan selalu bersebelahan; data penting tidak disembunyikan di tooltip saja.
- **ComparisonCard:** `merchantName`, `matchedCount`, `requestedCount`, `complete`, `goodsEstimateIdr` (`null` bila parsial), `transportEstimateIdr` (`null` bila belum diisi vs `0`), `totalEstimateIdr`, `basisIdr`, `remainingIdr`, dan `items`.

---

## 6. Formatting Standards

- **Mata uang:** `Intl.NumberFormat("id-ID")` tanpa desimal pecahan untuk Rupiah (mis. `Rp14.500`). Nilai komputasi selalu berasal dari integer `BigInt`, tidak pernah dari string terformat.
- **Kuantitas:** tampilkan secara konsisten dalam gram/kilogram (`500 g`, `1 kg`) atau mililiter/liter (`1.000 ml`, `1 l`) sesuai dimensi produk.
- **Tanggal & Waktu:** disimpan dan dipertukarkan dalam UTC (`RFC3339`), ditampilkan kepada pengguna dalam zona waktu lokal `Asia/Jakarta` (WIB).

---

## 7. Accessibility Checklist (WCAG 2.2 AA Target)

- [x] Target sentuh minimal `44px` diterapkan pada tautan dan kontrol utama (`style.css`).
- [x] Pemindaian otomatis `@axe-core/playwright` untuk tema terang dan gelap terintegrasi di `tests/e2e/design.spec.ts`.
- [x] Kontrol keyboard, retensi tema, cetak daftar, dan ketahanan saat storage browser diblokir diuji di Chromium & WebKit.
- [ ] Audit manual *screen reader* (NVDA/VoiceOver) dan verifikasi pada perangkat seluler fisik nyata (terbuka sebelum pilot).

---

## 8. Governance and Handoff

Setiap perubahan token warna atau tata letak memerlukan tinjauan visual pada tema terang serta gelap dan menjalankan ulang `pnpm test:e2e` beserta WebKit. Komponen lintas aplikasi yang mulai dipakai berulang dipindahkan secara bertahap ke `@pangandekat/ui`.
