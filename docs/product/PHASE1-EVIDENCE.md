# Phase 1 Verification Evidence · PanganDekat

> **Navigasi:** [README](../../README.md) · [Master Plan](../../MASTER_IMPLEMENTATION_PLAN.md) · [Pilot Readiness Runbook](../runbooks/pilot-readiness.md) · [Testing](../../Testing.md)

**Tanggal Audit:** 22 Desember 2026 | **Basis Perubahan:** Di atas `5d70944` (commit `b7c8fcd`) | **Keputusan Lokal:** GO untuk review

> [!NOTE]
> Dokumen ini menyimpan catatan audit teknis dan **cuplikan log terminal mentah** Phase 1 secara apa adanya tanpa rekayasa. Perubahan lanjutan sesudah Phase 1 (verifikasi UTC PostgreSQL, uji skala sintetis 13.408 baris `pnpm test:pilot`, verifikasi JWKS offline `auth.test.ts`, dan pemulihan proxy baca sementara pada commit `35c2f5c` serta `8560e7b`) didokumentasikan pada [pilot-readiness.md](../runbooks/pilot-readiness.md) dan [CHANGELOG.md](../../CHANGELOG.md).

**Lingkungan Pengujian Lokal:** Windows, Node `26.12.1`, pnpm `12.8.1`, PostgreSQL `18`, database sintetis terpisah `pd_phase1_2212`. Dua migrasi yang sudah ada (`001_init`, `002_access`) diterapkan pada database kosong lalu di-seed sekali (tanpa migrasi baru). Jangan menjalankan tes mutasi pada database bersama.

---

## Ruang Lingkup dan Hasil Audit

- **`PD-012`–`017`:** Batas waktu 48 jam inklusif, hitungan `BigInt`, varian persis, ongkos nol vs kosong, peringkat seri, dan penarikan diuji. Harga bertanda `SYNTHETIC` difilter dari pembacaan non-demo. Tetap pisahkan database demo dari lingkungan lain karena penulisan simulasi melalui portal dapat berlabel `MERCHANT` atau `COMMUNITY`. Belum ada pengujian penyedia non-demo.
- **`PD-019`–`025`:** Ruang lingkup keanggotaan dan wilayah diperiksa oleh UI, hak tulis tetap diperiksa server. Pengulangan permintaan identik saat formulir masih terbuka menggunakan kunci yang sama; muat ulang halaman membuat sesi formulir baru. Tes integrasi mencakup perubahan izin, kepemilikan daftar, persetujuan ganda, larangan menyetujui laporan sendiri, dan audit melalui portal.
- **`PD-027`, `030`:** Pada iterasi pertama, Chromium dan WebKit masing-masing lulus `14/15` karena perubahan wilayah mengalihkan portal ke beranda. Perbaikan mempertahankan portal dan mengganti cakupan toko, ditambah uji respons tertunda. Pemeriksaan `axe` dan reflow hanya berlaku pada layar yang dicakup suite; tidak ada pengujian perangkat fisik.
- **`PD-031`:** API mengambil maksimal `limit + 2` baris per halaman untuk daftar dengan cursor. Kueri harga terbaru tetap membutuhkan kerja PostgreSQL atas data yang cocok. Klien menggabungkan halaman secara iteratif sehingga memori tetap sebanding jumlah data yang diminta. Perubahan data antarhalaman dapat membatalkan cursor; muat ulang bila diperlukan.
- **Kompleksitas & Benchmark:** Untuk $P$ harga, $S$ toko, $I$ bahan, $C$ ongkos, mesin perbandingan memakai waktu $O(P + C + S \cdot I + S \log S)$ dan ruang $O(P + C + S \cdot I)$, termasuk hasil. Akses produk dan jumlah pada rincian memakai `Map`. Benchmark singkat memakai 20 klien lokal, 20 pemanasan, dan 80 permintaan terukur per endpoint wilayah Surabaya (tidak mengukur kapasitas produksi).
- **`PD-032`:** Dump format custom dan restore ke database baru. Delapan agregat cocok pada waktu snapshot selama suite browser berjalan (tidak mengukur pemulihan layanan eksternal). Jika perlu rollback, bangun ulang `5d70944` pada checkout terpisah, hubungkan database demo kompatibel, periksa readiness, dan uji alur belanja tanpa menimpa data sumber.

**Gerbang yang masih terbuka:** `PD-001`–`006`, sumber berizin, uji peserta nyata, autentikasi live Supabase, staging, operasi pilot, dan produksi. WebKit telah ditambahkan pada workflow CI (`.github/workflows/ci.yml`).

---

## Bukti Terminal Mentah

Cuplikan kegagalan pertama dan keluaran pemeriksaan akhir (dipertahankan verbatim; spasi akhir baris dihapus).

### `phase1-chromium.log` (Kegagalan Iterasi Pertama)

~~~text

  1 failed
    [chromium] › tests\e2e\site.spec.ts:160:1 › merchant portal follows the active region ──────────
  14 passed (43.4s)
~~~

### `phase1-webkit.log` (Kegagalan Iterasi Pertama)

~~~text

  1 failed
    [webkit] › tests\e2e\site.spec.ts:160:1 › merchant portal follows the active region ────────────
  14 passed (1.0m)
~~~

### `phase1-final-results.log`

~~~text
pnpm run check:workspace exit=0
pnpm run lint exit=0
pnpm run format:check exit=0
pnpm run test exit=0
pnpm run typecheck exit=0
pnpm run build exit=0
pnpm test:integration exit=0
pnpm test:e2e exit=0
pnpm exec playwright test --browser=webkit exit=0
pnpm benchmark exit=0
pnpm audit --prod exit=0
~~~

### `phase1-final-check-workspace.log`

~~~text
$ node scripts/check-workspace.mjs && turbo ls
{ packages: 8, documents: 19, links: 38 }
• turbo 2.11.17
8 packages (pnpm9)

  @pangandekat/api apps/api
  @pangandekat/api-client packages/api-client
  @pangandekat/eslint-config packages/eslint-config
  @pangandekat/tsconfig packages/tsconfig
  @pangandekat/types packages/types
  @pangandekat/ui packages/ui
  @pangandekat/validation packages/validation
  @pangandekat/web apps/web
~~~

### `phase1-final-lint.log`

~~~text
$ eslint apps/api/src apps/web/src tests apps/api/test scripts
~~~

### `phase1-final-format-check.log`

~~~text
$ prettier --check "apps/{api,web}/src/**/*.{ts,tsx,css}" "apps/api/test/*.{ts,mjs}" "tests/e2e/*.ts" "scripts/*.mjs" "*.ts" "*.mjs" "apps/*/*.json" "apps/web/*.mjs" package.json
Checking formatting...
All matched files use Prettier code style!
~~~

### `phase1-final-test.log`

~~~text
$ node --import tsx --test apps/api/test/compare.test.ts
✔ exact line half-up and large inputs (0.93ms)
✔ 48 hours inclusive, future and stale excluded (0.9964ms)
✔ reject duplicate, fractional, negative or empty items (3.5118ms)
✔ 48 h boundary, missing and stale rows never create partial totals (1.3583ms)
✔ shop ranking excludes references, withdrawn records and incompatible variants (0.4444ms)
✔ known zero travel, unknown travel, excess budget and deterministic ties (9.238ms)
✔ two items, mixed pack sizes and a cheaper shop missing one item (0.3837ms)
✔ normalize UUID casing before detecting duplicate basket entries and travel costs (0.288ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 324.2572
~~~

### `phase1-final-typecheck.log`

~~~text
$ pnpm db:generate && pnpm -r typecheck
$ prisma generate
Loaded Prisma config from prisma.config.ts.

Prisma schema loaded from apps\api\prisma\schema.prisma.

✔ Generated Prisma Client (7.10.1) to .\apps\api\src\generated in 101ms

apps/web typecheck$ tsc --noEmit
apps/api typecheck$ tsc --noEmit
apps/api typecheck: Done
apps/web typecheck: Done
~~~

### `phase1-final-build.log`

~~~text
$ pnpm db:generate && pnpm -r build
$ prisma generate
Loaded Prisma config from prisma.config.ts.

Prisma schema loaded from apps\api\prisma\schema.prisma.

✔ Generated Prisma Client (7.10.1) to .\apps\api\src\generated in 96ms

apps/api build$ tsc
apps/web build$ next build
apps/web build: ▲ Next.js 16.5.3 (Turbopack)
apps/web build: ✓ Running next.config.mjs took 22ms
apps/web build:
apps/web build:   Creating an optimized production build ...
apps/web build: ✓ Compiled successfully in 538ms
apps/web build:   Running TypeScript ...
apps/api build: Done
apps/web build:   Finished TypeScript in 2.5s ...
apps/web build:   Collecting page data using 5 workers ...
apps/web build:   Generating static pages using 5 workers (0/3) ...
apps/web build: ✓ Generating static pages using 5 workers (3/3) in 203ms
apps/web build:   Finalizing page optimization ...
apps/web build:
apps/web build: Route (app)
apps/web build: ┌ ○ /_not-found
apps/web build: ├ ƒ /[[...path]]
apps/web build: └ ○ /manifest.webmanifest
apps/web build:
apps/web build:
apps/web build: ○  (Static)   prerendered as static content
apps/web build: ƒ  (Dynamic)  server-rendered on demand
apps/web build:
apps/web build: Done
~~~

### `phase1-final-integration.log`

~~~text
$ node --test apps/api/test/api.test.mjs
✔ isolated demo: public comparison, authentication, ownership, membership and atomic moderation (801.4596ms)
✔ cursor pagination preserves order and rejects unrelated anchors (414.0042ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1299.8462
~~~

### `phase1-final-chromium.log`

~~~text
$ playwright test

Running 16 tests using 1 worker

(node:8944) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok  1 tests\e2e\design.spec.ts:36:3 › catalogue, history and planner theme false (6.9s)
  ok  2 tests\e2e\design.spec.ts:36:3 › catalogue, history and planner theme true (6.7s)
  ok  3 tests\e2e\design.spec.ts:141:1 › keyboard controls and service retry (866ms)
  ok  4 tests\e2e\design.spec.ts:163:1 › desktop controls, theme persistence and printable list (2.6s)
  ok  5 tests\e2e\design.spec.ts:203:1 › catalogue remains available when browser storage is denied (875ms)
  ok  6 tests\e2e\site.spec.ts:13:3 › guest 390 (2.8s)
  ok  7 tests\e2e\site.spec.ts:13:3 › guest 1366 (2.7s)
  ok  8 tests\e2e\site.spec.ts:45:1 › user saves, updates, restores and archives list (2.3s)
  ok  9 tests\e2e\site.spec.ts:75:1 › report pending then moderator rejects (1.9s)
  ok 10 tests\e2e\site.spec.ts:94:1 › merchant can inspect own history only (783ms)
  ok 11 tests\e2e\site.spec.ts:102:1 › admin quality, audit and catalogue (722ms)
  ok 12 tests\e2e\site.spec.ts:110:1 › mobile coverage switch and missing price (496ms)
  ok 13 tests\e2e\site.spec.ts:122:1 › zero travel is ranked, unknown travel and stale items are not (4.7s)
  ok 14 tests\e2e\site.spec.ts:160:1 › merchant portal follows the active region (675ms)
  ok 15 tests\e2e\site.spec.ts:170:1 › lost report response can be retried without duplicate publication (1.1s)
  ok 16 tests\e2e\site.spec.ts:197:1 › a delayed comparison cannot overwrite the new region (2.9s)

  16 passed (40.1s)
~~~

### `phase1-final-webkit.log`

~~~text

Running 16 tests using 1 worker

(node:24712) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ok  1 [webkit] › tests\e2e\design.spec.ts:36:3 › catalogue, history and planner theme false (10.6s)
  ok  2 [webkit] › tests\e2e\design.spec.ts:36:3 › catalogue, history and planner theme true (11.4s)
  ok  3 [webkit] › tests\e2e\design.spec.ts:141:1 › keyboard controls and service retry (1.5s)
  ok  4 [webkit] › tests\e2e\design.spec.ts:163:1 › desktop controls, theme persistence and printable list (3.4s)
  ok  5 [webkit] › tests\e2e\design.spec.ts:203:1 › catalogue remains available when browser storage is denied (1.3s)
  ok  6 [webkit] › tests\e2e\site.spec.ts:13:3 › guest 390 (3.8s)
  ok  7 [webkit] › tests\e2e\site.spec.ts:13:3 › guest 1366 (3.9s)
  ok  8 [webkit] › tests\e2e\site.spec.ts:45:1 › user saves, updates, restores and archives list (3.8s)
  ok  9 [webkit] › tests\e2e\site.spec.ts:75:1 › report pending then moderator rejects (3.4s)
  ok 10 [webkit] › tests\e2e\site.spec.ts:94:1 › merchant can inspect own history only (1.8s)
  ok 11 [webkit] › tests\e2e\site.spec.ts:102:1 › admin quality, audit and catalogue (1.5s)
  ok 12 [webkit] › tests\e2e\site.spec.ts:110:1 › mobile coverage switch and missing price (887ms)
  ok 13 [webkit] › tests\e2e\site.spec.ts:122:1 › zero travel is ranked, unknown travel and stale items are not (5.3s)
  ok 14 [webkit] › tests\e2e\site.spec.ts:160:1 › merchant portal follows the active region (1.5s)
  ok 15 [webkit] › tests\e2e\site.spec.ts:170:1 › lost report response can be retried without duplicate publication (1.8s)
  ok 16 [webkit] › tests\e2e\site.spec.ts:197:1 › a delayed comparison cannot overwrite the new region (3.8s)

  16 passed (1.0m)
~~~

### `phase1-final-audit.log`

~~~text
No known vulnerabilities found
~~~

### `phase1-final-benchmark.log`

~~~text
$ node scripts/benchmark.mjs
prices {
  requests: 80,
  errors: 0,
  ms: 167,
  rps: 478,
  p50: 39,
  p95: 46,
  p99: 50
}
comparisons {
  requests: 80,
  errors: 0,
  ms: 227,
  rps: 352,
  p50: 55,
  p95: 67,
  p99: 71
}
~~~

### `phase1-final-restore.log`

~~~text
Restore pd_recovery_20261222140544 in 854ms; product|shop|price|sum_idr|report|audit|profile|member = 12|6|324|9748500|12|31|5|3
~~~
