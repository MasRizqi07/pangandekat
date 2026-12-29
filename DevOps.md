# DevSecOps, Cloud and Release Plan | PanganDekat

> **Navigasi:** [README](README.md) · [Pilot Readiness Runbook](docs/runbooks/pilot-readiness.md) · [Architecture](Architecture.md) · [Security](Security.md) · [Testing](Testing.md)

**29 Desember 2026** · [Hasil lokal](docs/product/QA-2026-12-29.md) · Verifikasi CI per commit, staging dan produksi dicatat terpisah.

> [!IMPORTANT]
> Pipeline CI (`.github/workflows/ci.yml`) berjalan otomatis pada setiap `push` dan `pull_request` di Ubuntu + Node 24 + PostgreSQL 18. Infrastruktur cloud (Vercel, Railway, Supabase, Sentry) **belum diprovisioning** dan menunggu persetujuan biaya serta konfigurasi pemilik proyek.

---

## 1. Target Cloud Topology (Planned)

| Layanan | Pilihan Provider | Peran | Status |
|---|---|---|---|
| **Web PWA** | Vercel | Deployment Next.js (`apps/web`), preview PR | Belum diprovisioning |
| **REST API** | Railway | Layanan NestJS (`apps/api/dist/main.js`) | Belum diprovisioning |
| **Worker (P1)** | Railway | Background jobs opsional (notifikasi/impor) | Ditunda hingga P1 |
| **Database** | Supabase PostgreSQL | Data persisten aplikasi (sesi UTC + RLS) | Belum diprovisioning |
| **Identity** | Supabase Auth | Login email OTP numerik & JWKS asimetris | Verifier offline teruji · Live belum |
| **Object Storage** | Supabase Private Storage | Bukti laporan privat (bila `PD-026` diaktifkan) | Dinonaktifkan di P0 |
| **Cache / Queue** | Managed Redis (P1) | Rate limiter multi-instance / BullMQ jika terukur | Ditunda sesuai `ADR-014` |
| **Source & CI** | GitHub + GitHub Actions | Kontrol sumber & gerbang verifikasi otomatis | **Aktif** (`.github/workflows/ci.yml`) |
| **Monitoring** | Sentry + health probes | Pelacakan galat teredaksi & ketersediaan | Belum diprovisioning |

Sebelum provisioning, verifikasi harga terkini, pilihan wilayah terdekat (Jakarta/Singapura), kompatibilitas connection pooler dengan `-c timezone=UTC`, backup otomatis, dan tetapkan batas biaya bulanan bersama pemilik proyek.

---

## 2. Environments

| Lingkungan | Sumber Data | Tujuan & Batasan |
|---|---|---|
| **Local** | Fixture sintetis (`LOCAL_DEMO=yes`) | Pengembangan lokal di loopback (`3410`/`3411`/`55434`); tanpa kredensial cloud |
| **Test CI** | PostgreSQL 18 ephemeral + fixture sintetis | Verifikasi deterministik pada setiap PR/push |
| **Preview** | Data non-produksi terisolasi | Tinjauan UI PR; dilarang berbagi DB produksi |
| **Staging** | Dataset sintetis/tersanitasi representatif | Uji live Supabase Auth, migrasi, E2E, skala, dan restore drill |
| **Production** | Data nyata berizin pilot | Membutuhkan persetujuan pemilik, backup teruji, dan monitoring aktif |

---

## 3. Active GitHub Actions CI Pipeline

Lihat [workflow CI](.github/workflows/ci.yml) untuk Node 24, `pnpm@12.10.0`, layanan `postgres:18` dan batas 20 menit. Gunakan [Compose lokal](infrastructure/docker/compose.yaml) untuk [latihan pemulihan](docs/runbooks/pilot-readiness.md).

```mermaid
flowchart LR
    C1["Checkout + Node 24<br/>pnpm 12.10.0<br/>Frozen install"] --> C2["check:workspace<br/>lint + format:check"]
    C2 --> C3["typecheck + unit test (11)\n+ build"]
    C3 --> C4["Isolated DB pd_pilot_test_1\nMigrate + test:pilot (13,408 rows)"]
    C4 --> C5["Demo DB Migrate + Seed\n+ Start Server + /health/ready"]
    C5 --> C6["test:integration\n+ E2E Chromium (17)\n+ E2E WebKit (17)"]
```

- Tidak ada penekanan exit code; kegagalan di tahap mana pun langsung menggagalkan job.
- `DEMO_KEY` dibuat acak secara *ephemeral* per eksekusi (`openssl rand -hex 48`).

---

## 4. Configuration Contract (Staging / Non-Demo)

Lihat rincian operasional di [docs/runbooks/pilot-readiness.md](docs/runbooks/pilot-readiness.md).

### Variabel API (`apps/api`)
- `DATABASE_URL`: koneksi PostgreSQL peran aplikasi terbatas (harus mendukung `timezone=UTC`).
- `AUTH_ISSUER`: origin HTTPS kanonik Supabase + `/auth/v1` (tanpa trailing slash).
- `PORT`, `NODE_ENV=production`.
- `BIND_PUBLIC=yes` hanya di belakang ingress/reverse proxy berizin.
- **Wajib dihapus / tidak disetel:** `LOCAL_DEMO` dan `DEMO_KEY`.

### Variabel Web (`apps/web`)
- `API_BASE_URL`: origin HTTPS API saja (divalidasi ketat di `apps/web/next.config.mjs`).
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`: hanya kunci publik klien.
- **Dilarang keras** menaruh `DATABASE_URL` atau kunci *service role* di variabel publik web.

---

## 5. Deployment Sequence & Rollback

1. Pastikan CI pada commit kandidat hijau dan migrasi SQL telah ditinjau (pola *expand/contract* untuk perubahan besar).
2. Verifikasi backup terbaru sebelum menjalankan `pnpm db:migrate` dengan peran migrasi terpisah (jangan jalankan migrasi paralel).
3. Deploy API (`node apps/api/dist/main.js`), verifikasi `GET /api/v1/health/live` dan `GET /api/v1/health/ready` secara terpisah.
4. Deploy Web (`apps/web`), pastikan nol permintaan mengarah ke `localhost`, lalu jalankan smoke test publik & terautentikasi.
5. **Rollback:** kembalikan deployment aplikasi ke commit terverifikasi sebelumnya hanya jika kompatibel dengan skema database. Database **tidak pernah** di-reset di staging/produksi; gunakan migrasi korektif atau pemulihan terisolasi dengan persetujuan pemilik. Bila terjadi regresi penanganan jam UTC, hentikan publikasi dan perbandingan harga sampai `verifyClock()` lolos.

---

## 6. Monitoring, Alerting & Disaster Recovery

| Sinyal | Ambang Pemicu Awal (Kandidat) | Tindakan |
|---|---|---|
| **Availability** | Kegagalan probe kesehatan berturut-turut / risiko SLO 99,5% | Investigasi provider, evaluasi rollback |
| **API Latency** | p95 baca publik >700 ms berkelanjutan | Periksa query plan, indeks, dan koneksi DB |
| **Error Rate** | 5xx >2% selama 5 menit (dengan sampel memadai) | Triage berdasarkan template rute & `requestId` |
| **Database** | Koneksi mendekati batas pool / pertumbuhan storage tak wajar | Tuning pool & kueri sebelum upgrade paket |
| **Data Freshness** | Mayoritas harga aktif >48 jam | Koordinasi steward/pedagang, tampilkan label stale |
| **Comparison Coverage** | <70% permintaan valid memiliki opsi lengkap | Diagnosis item/pedagang yang kosong |
| **Security & Spend** | Lonjakan penolakan akses (`401`/`403`/`429`) atau ambang biaya | Tinjau log teredaksi, lakukan isolasi atau pangkas sumber daya |

- **Target pemulihan awal:** `RPO <= 24 jam`, `RTO <= 4 jam` (bergantung pada kapabilitas paket provider yang dipilih).
- **Bukti lokal saat ini:** `./scripts/restore-local.ps1` telah teruji di Windows (restore `854 ms`, 8 agregat cocok). Latihan restore pada database cloud staging wajib dijalankan dan dicatat sebelum pilot (`PD-032`).
