# Changelog | PanganDekat

Seluruh perubahan penting pada proyek **PanganDekat** dicatat di dokumen ini. Format mengikuti konvensi [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan penomoran [Semantic Versioning](https://semver.org/).

> [!NOTE]
> Proyek saat ini berada pada tahap **MVP lokal dengan data sintetis**. Belum ada rilis produksi publik atau validasi pilot lapangan yang dinyatakan selesai.

---

## Belum dirilis · 29 Desember 2026

- Papan harga menampilkan cakupan toko. Urutan terbaru mengikuti waktu pengamatan, terpisah dari harga satuan terendah.
- Pembeli dapat menyaring peringkat sesuai anggaran. Pedagang dapat memilih bahan yang perlu diperbarui dari portal.
- Halaman admin memisahkan antrean, katalog, dan akses. Empat endpoint privat mendukung kursor. Lihat [kontrak API](API.md).
- PostgreSQL Docker, uji operasi sintetis, [galeri](docs/GALERI.md), serta [hasil pemeriksaan](docs/product/QA-2026-12-29.md) tersedia di repo. Versi pnpm dikunci di 12.10.0 mengikuti [GHSA-jg5c-8mvg-5wph](https://github.com/advisories/GHSA-jg5c-8mvg-5wph).

## [1.3.0] - 2026-12-25

### Ditambahkan
- Paket tata kelola GitHub lengkap: [CONTRIBUTING.md](CONTRIBUTING.md), [CHANGELOG.md](CHANGELOG.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), [.github/SECURITY.md](.github/SECURITY.md), template Pull Request (`.github/PULL_REQUEST_TEMPLATE.md`), template Issue (`.github/ISSUE_TEMPLATE/`), dan indeks dokumentasi [docs/README.md](docs/README.md).
- Diagram Mermaid interaktif untuk arsitektur sistem, alur perbandingan dan moderasi, ERD database, pipeline data engineering, alur UX, pipeline CI/CD, dan peta milestone di seluruh dokumen spesifikasi.

### Diubah
- Perombakan total [README.md](README.md) menjadi halaman etalase GitHub lengkap dengan badge status CI dan stack, tabel fitur terimplementasi, panduan instalasi lintas OS, tabel persona demo, dan peta dokumentasi terkategori.
- Rekonsiliasi seluruh dokumen spesifikasi baseline (`Context`, `PRD`, `Research`, `Design`, `Design_System`, `Architecture`, `ADRs`, `Database`, `API`, `Data_Engineering`, `Security`, `Testing`, `DevOps`, `Roadmap`, `Backlog`, `Pilot`, `MASTER_IMPLEMENTATION_PLAN`) terhadap implementasi kode aktual pada commit `8560e7b` tanpa mengaburkan status gerbang yang masih terbuka.
- Pembaruan [docs/runbooks/pilot-readiness.md](docs/runbooks/pilot-readiness.md) dan [docs/product/PHASE1-EVIDENCE.md](docs/product/PHASE1-EVIDENCE.md) untuk navigasi konsisten dan keterbacaan di GitHub.

---

## [1.2.1] - 2026-12-22

### Ditambahkan
- Uji skala pilot sintetis (`pnpm test:pilot` di `apps/api/test/pilot.mjs`): 10 toko × 15 varian × 90 hari (13.408 observasi sintetis) dengan 20 klien serentak dan verifikasi p95 baca publik <700 ms.
- Verifikasi JWT provider Supabase offline untuk algoritma `ES256` dan `RS256` beserta validasi issuer HTTPS kanonik (`apps/api/src/modules/auth/verify.ts`, `apps/api/test/auth.test.ts`).
- Runbook kesiapan staging dan verifikasi jam UTC ([docs/runbooks/pilot-readiness.md](docs/runbooks/pilot-readiness.md)), rencana implementasi induk ([MASTER_IMPLEMENTATION_PLAN.md](MASTER_IMPLEMENTATION_PLAN.md)), dan catatan bukti Phase 1 ([docs/product/PHASE1-EVIDENCE.md](docs/product/PHASE1-EVIDENCE.md)).
- Dukungan WebKit dan pengujian skala pilot sintetis pada GitHub Actions CI (`.github/workflows/ci.yml`).

### Diubah & Diperbaiki
- Pemulihan otomatis satu kali untuk kegagalan proxy baca sementara dalam batas waktu sesi tanpa memutar ulang permintaan login (`8560e7b`).
- Penegakan sesi `timezone=UTC` pada koneksi PostgreSQL (`PrismaPg`) dan fungsi `verifyClock()` saat startup API serta seeding agar stempel waktu observasi independen tidak bergeser (`35c2f5c`).
- Penguatan mesin perbandingan regional, paginasi berbasis kursor terukur (`windowArgs`), pencegahan race condition saat mengganti wilayah, serta retry laporan harga idempoten tanpa publikasi ganda (`b7c8fcd`).

---

## [1.2.0] - 2026-12-22

### Ditambahkan
- Desain ulang papan harga Surabaya yang responsif untuk perangkat seluler hingga desktop, lengkap dengan perencana anggaran dan alur kerja berbasis peran (`5d70944`).
- Dukungan tema terang dan gelap (persisten di penyimpanan browser) dengan tipografi `Fraunces Variable` dan `Plus Jakarta Sans Variable`.
- Tampilan riwayat harga per toko, cetak daftar belanja tanpa login, serta suite pengujian E2E desain dan aksesibilitas (`tests/e2e/design.spec.ts`) pada Chromium dan WebKit.

---

## [1.1.0] - 2026-12-22

### Ditambahkan
- Implementasi awal MVP lokal PanganDekat (`8cdce04`): aplikasi web Next.js (`apps/web`), REST API NestJS (`apps/api`), skema Prisma (9 model), dua migrasi SQL termasuk aktivasi RLS (`001_init`, `002_access`), dan seed data sintetis Surabaya/Sukolilo.
- Alur publik (katalog, harga, riwayat, perbandingan `BigInt`) dan alur terautentikasi (daftar belanja tersimpan, laporan komunitas, pembaruan pedagang, moderasi atomik, manajemen admin, audit).
- Skrip operasional lokal Windows (`scripts/local-db.ps1`, `scripts/restore-local.ps1`, `scripts/serve.mjs`, `scripts/benchmark.mjs`) dan workflow CI GitHub Actions awal.

---

## [1.0.1] - 2026-12-21

### Ditambahkan
- Inisialisasi struktur monorepo pnpm + Turborepo dengan 8 paket privat (`@pangandekat/*`) dan skrip validasi `scripts/check-workspace.mjs` (`c50f82b`).

---

## [1.0.0] - 2026-12-20

### Ditambahkan
- Paket dokumentasi baseline awal PanganDekat: `Context`, `PRD`, `Research`, `Design`, `Design_System`, `Architecture`, `ADRs`, `Database`, `API`, `Data_Engineering`, `Security`, `Testing`, `DevOps`, `Roadmap`, `Backlog`, `Pilot`, dan `AGENTS`.
