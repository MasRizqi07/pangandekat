# Quality Assurance and Verification Strategy | PanganDekat

> **Navigasi:** [README](README.md) · [Phase 1 Evidence](docs/product/PHASE1-EVIDENCE.md) · [Pilot Readiness](docs/runbooks/pilot-readiness.md) · [Testing & CI](DevOps.md) · [Security](Security.md)

**29 Desember 2026** · [Bukti lokal dan matriks alur](docs/product/QA-2026-12-29.md) · [Runbook Docker](docs/runbooks/pilot-readiness.md) · [Galeri](docs/GALERI.md)

Setelah build, uji dua browser pada demo. Jalankan mutasi admin dan perekaman layar pada database masing-masing. Gunakan `pnpm docs:gallery` untuk memeriksa tata letak dan menjalankan axe, lalu `pnpm check:workspace` untuk menguji tautan, judul tujuan dan berkas PNG. Periksa kembali setiap hasil terhadap commit yang akan dirilis.

---

## 1. Quality Principles

- **Pengujian berbasis perilaku nyata:** menguji aturan bisnis kritis, batas transaksi, dan otorisasi pada PostgreSQL riil terisolasi, bukan sekadar memvalidasi mock.
- **Bukti mentah di atas narasi:** setiap klaim lulus wajib disertai perintah persis, kode keluar, jumlah tes, dan ringkasan log mentah.
- **Isolasi data:** nol data pribadi atau produksi pada fixture; seluruh data pengujian menggunakan database lokal/ephemeral tersendiri.

---

## 2. Implemented Test Pyramid

| Lapisan | Perkakas & Lokasi Aktual | Perintah | Cakupan Utama |
|---|---|---|---|
| **Workspace & Docs** | `scripts/check-workspace.mjs` + Turbo | `pnpm check:workspace` | 8 paket privat, UTF-8 19 dokumen baseline, seluruh tautan Markdown lokal |
| **Static Analysis** | ESLint 9, Prettier 3, TypeScript 5.9, Prisma generate | `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm build` | Gaya kode, strict typing, kompilasi API & Next.js production build |
| **Unit Tests** | Node Test Runner (`apps/api/test/compare.test.ts`, `auth.test.ts`) | `pnpm test` | 11 tes: pembulatan `BigInt` half-up, batas 48 jam inklusif, parsial vs lengkap, ongkos `0` vs `null`, normalisasi UUID, validasi issuer HTTPS & JWT `ES256`/`RS256` offline |
| **Integration Tests** | Node Test Runner (`apps/api/test/api.test.mjs`) + PG 18 riil | `pnpm test:integration` | Perbandingan publik, auth, IDOR daftar belanja, pencabutan keanggotaan toko, *self-approval*, moderasi atomik serentak, paginasi kursor |
| **Synthetic Scale Test** | `apps/api/test/pilot.mjs` + DB terisolasi `pd_pilot_test_*` | `pnpm test:pilot` | 10 toko × 15 varian × 90 hari = 13.408 observasi, stempel waktu UTC independen, 20 klien serentak, asersi p95 baca publik <700 ms |
| **E2E & Accessibility** | Playwright + axe di [tests/e2e](tests/e2e/flows.spec.ts) | `pnpm test:e2e` dan `pnpm exec playwright test --browser=webkit` | Tema terang/gelap, keyboard, cetak, penyimpanan, peran, pengiriman ulang, wilayah, anggaran, cakupan harga dan paginasi. Baca [matriks QA](docs/product/QA-2026-12-29.md). |
| **Benchmark & Security** | `scripts/benchmark.mjs` & `pnpm audit` | `pnpm benchmark`, `pnpm audit --prod` | Latensi lokal p50/p95/p99 & pemindaian kerentanan dependensi produksi |
| **Recovery Drill** | `scripts/restore-local.ps1` | `./scripts/restore-local.ps1` | Custom `pg_dump` -> restore ke DB baru -> validasi 8 agregat data |

---

## 3. Critical Test Cases & Traceability (`TC-01`–`TC-36`)

| ID | Req | Skenario | Status Verifikasi |
|---|---|---|---|
| `TC-01` | `FR-01/02` | Tamu menjelajah wilayah & katalog tanpa login | Otomatis (Integrasi & E2E) |
| `TC-02` | `FR-03/04` | Sumber, waktu observasi, status stale & riwayat 30 hari | Otomatis (Unit, Integrasi, E2E) |
| `TC-03` | `FR-07` | Hitung 2 kg dari harga paket 1 kg secara eksak | Otomatis (`compare.test.ts`) |
| `TC-04` | `FR-07` | Pembulatan proporsional *half-up* per baris & input besar | Otomatis (`compare.test.ts`) |
| `TC-05` | `FR-07` | Konversi kompatibel `kg` <-> `g` dan `l` <-> `ml` | Otomatis (Unit & Integrasi) |
| `TC-06` | `FR-07` | Penolakan konversi lintas dimensi (`ml` vs `g`) atau varian tak cocok | Otomatis (Unit & Integrasi) |
| `TC-07` | `FR-07` | Satu item hilang -> opsi parsial (`goodsEstimateIdr: null`), tidak diperingkat | Otomatis (`compare.test.ts`, E2E) |
| `TC-08` | `FR-07` | Batas tepat 48 jam vs 48 jam + 1 ms, dan harga ditarik (`withdrawn`) | Otomatis (`compare.test.ts`, Integrasi) |
| `TC-09` | `FR-07/08` | Ongkos kosong (`null`) vs nol (`0`) & perubahan basis peringkat | Otomatis (`compare.test.ts`, E2E) |
| `TC-10` | `FR-07` | Sumber referensi/non-pedagang tidak masuk penawaran toko | Otomatis (`compare.test.ts`) |
| `TC-11` | `FR-05/06` | Simpan, ubah, pulihkan & arsipkan daftar belanja akun | Otomatis (`site.spec.ts`) |
| `TC-12` | `FR-06/15` | Akses ID daftar belanja milik pengguna lain ditolak | Otomatis (`api.test.mjs`) |
| `TC-13` | `FR-09` | Token kedaluwarsa, salah issuer/audience, anonim, atau `sub` invalid ditolak | Otomatis (`auth.test.ts`) |
| `TC-14` | `FR-10` | Laporan komunitas valid masuk `PENDING`, belum terpublikasi | Otomatis (`api.test.mjs`, E2E) |
| `TC-15` | `FR-10` | Ulangi `Idempotency-Key` sama (payload sama = idempoten; beda = `409`) | Otomatis (`api.test.mjs`, E2E) |
| `TC-16` | `FR-11/12` | Pembaruan harga anggota aktif menambah observasi baru tanpa menimpa riwayat | Otomatis (`api.test.mjs`, E2E) |
| `TC-17` | `FR-11/12` | Anggota toko asing atau dicabut ditolak (`403`) | Otomatis (`api.test.mjs`) |
| `TC-18` | `FR-13` | Persetujuan laporan menerbitkan observasi + audit secara atomik | Otomatis (`api.test.mjs`) |
| `TC-19` | `FR-13` | Persetujuan paralel -> tepat satu sukses, lainnya `409 Conflict` | Otomatis (`api.test.mjs`) |
| `TC-20` | `FR-13` | Gagal transaksi / *self-approval* tidak membuat observasi parsial | Otomatis (`api.test.mjs`) |
| `TC-21` | `FR-14` | Mutasi katalog/wilayah/keanggotaan oleh non-admin ditolak | Otomatis (`api.test.mjs`) |
| `TC-22` | `FR-15` | Akses bukti privat (fitur unggah dinonaktifkan aman di P0) | Ditutup via `PD-026` (Disabled) |
| `TC-23` | `FR-16` | Storage browser diblokir, error layanan + retry, race ganti wilayah | Otomatis (`design.spec.ts`, `site.spec.ts`) |
| `TC-24` | `NFR-04` | Kontrol keyboard & audit `@axe-core/playwright` (terang & gelap) | Otomatis (`design.spec.ts`) · Screen reader manual terbuka |
| `TC-25` | `NFR-05` | Viewport mobile (`390px`) & desktop (`1366px`) di Chromium & WebKit | Otomatis · Perangkat fisik terbuka |
| `TC-26` | `NFR-06` | Replay idempotensi tidak membuat observasi duplikat | Otomatis (`api.test.mjs`) |
| `TC-27` | `NFR-07` | Validasi payload ketat (`strictObject`), batas body, header keamanan | Otomatis & terverifikasi di kode |
| `TC-28` | `NFR-08` | Restore backup ke DB terisolasi & pencocokan agregat | Lokal lulus (`restore-local.ps1`) · Cloud terbuka |
| `TC-29` | `NFR-10` | Korelasi `X-Request-ID` & log teredaksi tanpa token/PII | Terverifikasi di `main.ts` |
| `TC-30` | `FR-12` | Observasi bertanggal lebih lama tidak menggeser harga terbaru | Otomatis (urutan `observedAt DESC`) |
| `TC-31` | `FR-13` | Penolakan laporan berstatus `REJECTED` tanpa observasi baru | Otomatis (`site.spec.ts`, `api.test.mjs`) |
| `TC-32` | `FR-08` | Anggaran terlampaui menampilkan kekurangan secara akurat | Otomatis (`compare.test.ts`, E2E) |
| `TC-33` | `FR-03` | Ketiadaan data toko aktif tidak memalsukan penawaran | Otomatis (`compare.test.ts`, E2E) |
| `TC-34` | `NFR-01` | 20 klien serentak pada skala pilot 13.408 observasi (p95 <700 ms) | Otomatis lokal & CI (`pilot.mjs`) · Staging terbuka |
| `TC-35` | Security | Pemalsuan peran/`userId` di payload diabaikan/ditolak (`strictObject`) | Otomatis (`api.test.mjs`) |
| `TC-36` | Security | Pencabutan akses langsung tabel bagi peran `anon`/`authenticated` (RLS) | Diterapkan di `002_access` · Uji live Supabase terbuka |

---

## 4. Reproducible Verification Commands

```bash
pnpm install --frozen-lockfile
pnpm check:workspace
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
pnpm test:integration
pnpm test:e2e
pnpm exec playwright test --browser=webkit
pnpm audit --prod
```

Lihat [docs/runbooks/pilot-readiness.md](docs/runbooks/pilot-readiness.md) untuk langkah menjalankan `pnpm test:pilot` pada database kosong terisolasi (`pd_pilot_test_*`).

---

## 5. Bug Severity & Quality Reporting

| Severity | Kriteria | Kebijakan Rilis |
|---|---|---|
| `S0` | Celah keamanan, kehilangan data, salah hitung harga, layanan lumpuh | **Blokir rilis** hingga perbaikan & tes regresi lulus |
| `S1` | Alur inti belanja, perbandingan, pedagang, atau moderasi terblokir | **Blokir rilis** kecuali dibatalkan dengan bukti |
| `S2` | Alur terganggu tetapi masih ada *workaround* yang jelas | Keputusan terdokumentasi oleh pemilik proyek |
| `S3` | Kosmetik ringan atau kesalahan ketik non-kritis | Masuk backlog perbaikan berikutnya |

Setiap laporan kualitas wajib mencantumkan: commit SHA, ruang lingkup, lingkungan (OS/Node/pnpm/PG), perintah persis dan kode keluar, jumlah tes lulus/gagal/dilewati, dampak migrasi, hasil keamanan, risiko tersisa, dan keputusan *go/no-go*. Gerbang yang belum dijalankan harus ditandai **`NOT VERIFIED`**.
