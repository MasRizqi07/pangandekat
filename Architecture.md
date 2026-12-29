# System Architecture | PanganDekat

Di web, indeks harga menghitung waktu terbaru, jumlah toko dan harga setara per bahan secara terpisah. API tetap menentukan peringkat daftar dan akses privat. [Alur pengguna](docs/GALERI.md) · [Kontrak](API.md)

> **Navigasi:** [README](README.md) · [ADRs](ADRs.md) · [Database](Database.md) · [API](API.md) · [Data Engineering](Data_Engineering.md) · [Security](Security.md)

**Version:** 1.1.0 | **Updated:** 2026-12-25 | **Status:** Local Modular Monolith Implemented (`apps/web` + `apps/api`) · Cloud Staging/Production Not Yet Deployed

> [!NOTE]
> Arsitektur inti berjalan secara lokal dan di GitHub Actions CI dengan Next.js 16.5, NestJS 12.7, Prisma 7.10, dan PostgreSQL 18 (sesi UTC + RLS). Infrastruktur cloud (Vercel, Railway, Supabase) belum diprovisioning.

---

## 1. Architectural Drivers & Decisions

Prioritas rekayasa utama: kualitas data lokal yang terverifikasi, kecepatan baca di perangkat seluler, ketepatan aritmetika perbandingan, biaya serta kompleksitas operasional yang rendah, batas peran keamanan yang ketat, deployment inkremental, dan keandalan terukur.

**Modular monolith** dipilih secara sengaja untuk skala pilot (`ADR-001`). Worker terpisah, Redis, atau peningkatan persistensi hanya diperkenalkan setelah beban terukur membuktikan kebutuhannya.

---

## 2. Twelve Engineering Layers

Model cakupan rekayasa khusus proyek untuk memastikan setiap dimensi teknis memiliki artefak dan gerbang verifikasi yang jelas:

| # | Layer | Tanggung Jawab | Teknologi / Artefak Aktual |
|---:|---|---|---|
| 1 | **Product** | Masalah, kebutuhan, validasi pengguna & pedagang | [PRD](PRD.md), [Research](Research.md), [Pilot](Pilot.md) |
| 2 | **Experience** | Hierarki informasi, responsivitas, aksesibilitas | [Design](Design.md), [Design System](Design_System.md) |
| 3 | **Presentation** | PWA, UI responsif terang/gelap, cetak daftar | Next.js 16.5 App Router, React 19, TypeScript strict |
| 4 | **API** | Kontrak `/api/v1`, validasi ketat, rate limit | NestJS 12.7 REST, Express 5, Zod 4, `helmet` |
| 5 | **Domain / Application** | Aturan bisnis murni, transaksi atomik | `compare.ts` (`BigInt`), `public.ts`, `private.ts` |
| 6 | **Identity / Security** | Verifikasi JWT JWKS, guard, kepemilikan & RLS | `jose` (`ES256`/`RS256`), Supabase Auth, PostgreSQL RLS |
| 7 | **Persistence** | Integritas relasional, uang integer, riwayat, audit | PostgreSQL 18, Prisma 7 (`adapter-pg`), jam sesi UTC |
| 8 | **Integration / Data** | Provenans sumber, normalisasi satuan, moderasi | `Data_Engineering.md`, validasi impor & penyaringan `SYNTHETIC` |
| 9 | **Async / Performance** | Paginasi kursor, indeks parsial; worker/cache P1 | `windowArgs`, `latest_active_price`; Redis/BullMQ ditunda |
| 10 | **Cloud / Infra** | Hosting terpisah lokal/staging/produksi, backup | Target: Vercel, Railway, Supabase (belum diprovisioning) |
| 11 | **DevSecOps** | Validasi PR otomatis, migrasi, persetujuan rilis | GitHub Actions (`.github/workflows/ci.yml`), restore drill |
| 12 | **Reliability** | Pengujian berlapis, uji skala, log teredaksi, runbook | Node Test, Playwright (Chromium & WebKit), `@axe-core`, `pilot.mjs` |

---

## 3. System Context

```mermaid
flowchart TB
    USR["Konsumen · Pedagang · Moderator · Admin"] --> WEB["Next.js 16 Web & PWA\n(apps/web · :3410 lokal)"]
    WEB -->|"/api/v1/* rewrite (lokal) / HTTPS (hosted)"| API["NestJS 12 REST API\nModular Monolith (apps/api · :3411 lokal)"]

    API --> AUTH["Auth Verification\n(Local Demo / Supabase JWKS ES256 & RS256)"]
    API --> DOM["Domain Logic\n(Pure BigInt Compare · Moderation · Scoping)"]
    API --> DB[("PostgreSQL 18 + Prisma 7\n(UTC Session · RLS Enabled)")]
    API -.->|"Dinonaktifkan di P0 (PD-026)"| OBJ[("Private Object Storage\n(Evidence Upload)")]

    SRC["Pedagang · Laporan Komunitas · Survei Berizin\n(Referensi Resmi Berizin di Masa Depan)"] --> API
```

> [!IMPORTANT]
> Frontend **dilarang keras** memotong otorisasi API dengan mengakses tabel aplikasi privat secara langsung melalui klien Supabase anonim. Migrasi `002_access` secara eksplisit mengaktifkan RLS dan mencabut hak `anon`/`authenticated` pada seluruh tabel aplikasi.

---

## 4. Runtime Topology & Module Boundaries

- **Web (`apps/web`):** Next.js App Router dengan header keamanan (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`) dan proxy `/api/v1/:path*` ke `API_BASE_URL` (HTTPS wajib saat deployment hosted, fallback `http://127.0.0.1:3411` pada mode lokal). Klien API (`apps/web/src/lib/api.ts`) menerapkan pemulihan baca sementara (*transient proxy read retry*) dalam batas waktu sesi tanpa memutar ulang permintaan login.
- **API (`apps/api`):** Modular monolith NestJS dengan prefix global `/api/v1`, `helmet()`, batas payload JSON `64kb`, rate limiter per rute, serialisasi `BigInt` ke string JSON, `Cache-Control: private, no-store`, korelasi `X-Request-ID`, serta verifikasi jam PostgreSQL UTC saat boot (`verifyClock()`).

### Pemetaan Domain Logis ke Implementasi Aktual

| Domain Logis | Kepemilikan Data | Lokasi Implementasi Saat Ini (`apps/api/src/`) |
|---|---|---|
| **Identity / Auth** | Profil, peran (`USER`/`MODERATOR`/`ADMIN`), verifikasi JWT | `modules/auth/session.ts`, `modules/auth/verify.ts`, `db.ts` |
| **Geography & Catalog** | Wilayah (`Area`), komoditas/varian (`Product`) | `public.ts`, `private.ts` (rute admin) |
| **Merchant & Membership** | Toko (`Shop`), keanggotaan aktif (`Member`) | `public.ts`, `private.ts` |
| **Price & History** | Observasi *append-only* (`Price`), filter `SYNTHETIC`, penarikan | `public.ts` (`latest` lateral SQL), `private.ts` |
| **Shopping & Comparison** | Daftar tersimpan (`Basket`), mesin perbandingan murni (`BigInt`) | `modules/shopping/compare.ts`, `public.ts`, `private.ts` |
| **Reporting & Moderation** | Laporan `PENDING` (`Report`), publikasi atomik, audit (`Audit`) | `private.ts` |
| **Operations & Health** | `/health/live`, `/health/ready`, log terstruktur, permintaan privasi | `main.ts`, `public.ts`, `private.ts` |
| **Notifications (P1)** | Langganan & pengiriman latar belakang | Dicadangkan (`apps/api/src/modules/notifications/`, `apps/worker/`) |

---

## 5. Key Interaction Sequences

### A. Basket Comparison (`POST /api/v1/comparisons`)

```mermaid
sequenceDiagram
    actor User as Tamu / Pengguna
    participant Web as Next.js Web
    participant API as NestJS PublicApi
    participant DB as PostgreSQL (UTC)
    participant Engine as compare.ts (BigInt)

    User->>Web: Pilih wilayah, jumlah item (g/ml), anggaran & ongkos
    Web->>API: POST /api/v1/comparisons (1–30 item)
    API->>API: Validasi Zod strictObject & cek rate limit
    API->>DB: Ambil toko aktif wilayah (maks 100) + observasi terbaru via LATERAL
    DB-->>API: Baris harga terbaru non-withdrawn (filter SYNTHETIC di non-demo)
    API->>Engine: compare(input, shops, prices, now)
    Engine->>Engine: Cek batas 48 jam inklusif · hitung BigInt half-up · pisahkan Lengkap vs Parsial
    Engine-->>API: completeOptions (terurut deterministik) + partialOptions + limitations
    API-->>Web: 200 OK + requestId
    Web-->>User: Tampilkan perbandingan, sisa anggaran & status data hilang/lama
```

### B. Atomic Report Approval (`POST /api/v1/admin/reports/:id/approve`)

```mermaid
sequenceDiagram
    actor Mod as Moderator / Admin
    participant API as NestJS PrivateApi + Guard
    participant DB as PostgreSQL Transaction

    Mod->>API: POST /api/v1/admin/reports/:id/approve { reason }
    API->>API: Verifikasi JWT/sesi & peran MODERATOR/ADMIN
    API->>DB: BEGIN TRANSACTION
    API->>DB: Baca Report (tolak 403 jika userId == actor)
    API->>DB: UPDATE Report SET status='APPROVED' WHERE id=:id AND status='PENDING' AND merchant active
    alt affected rows == 0
        DB-->>API: Rollback -> 409 Conflict
        API-->>Mod: 409 "Data sudah berubah atau terdaftar."
    else affected rows == 1
        API->>DB: INSERT Price (sourceKind='COMMUNITY', reportId=:id unik)
        API->>DB: INSERT Audit (actor, 'APPROVED', id, reason)
        DB-->>API: COMMIT
        API-->>Mod: 200 OK { id, status: "APPROVED" }
    end
```

---

## 6. Data Read Model, Caching & Performance

- **Append-only observations:** kueri harga terkini menggunakan `CROSS JOIN LATERAL` terurut deterministik (`observedAt DESC, createdAt DESC, id DESC`) dengan indeks parsial `latest_active_price WHERE withdrawn IS NULL`.
- **Bounded pagination:** endpoint koleksi memakai paginasi berbasis kursor (`limit` default 20, maksimum 100, mengambil `limit + 2` untuk deteksi halaman berikutnya dan validasi anchor).
- **Caching policy:** saat ini seluruh respons API menggunakan `Cache-Control: private, no-store` untuk mencegah kebocoran data privat/demo. HTTP cache pendek (mis. 60 detik) untuk endpoint baca publik hanya boleh diaktifkan secara selektif pada lingkungan staging/produksi setelah audit header cache selesai.
- **Scaling gate:** uji skala sintetis lokal (`pnpm test:pilot`, 13.408 observasi, 20 klien serentak) menghasilkan p95 `86 ms` untuk `/prices` dan `177 ms` untuk `/comparisons` (target <700 ms). Optimasi indeks dan query plan selalu didahulukan sebelum Redis, worker terpisah, atau read replica.

---

## 7. Failure Semantics

| Kondisi Kegagalan | Perilaku yang Diharapkan |
|---|---|
| **Data kosong atau stale (>48 jam)** | Kembalikan status eksplisit (`MISSING` / `STALE`); tampilkan riwayat bila ada, jangan pernah mengarang harga |
| **Database tidak tersedia** | Kembalikan `503` teredaksi beserta `requestId`; `/health/ready` gagal bersih |
| **Layanan Auth tidak tersedia** | Rute baca publik tetap berjalan bila DB sehat; seluruh rute terproteksi *fail closed* (`401`) |
| **Laporan tidak valid** | Kembalikan `400`/`422`; tidak ada observasi publik parsial yang tercipta |
| **Moderasi serentak / duplikat** | Kembalikan `409`; transaksi rollback bersih tanpa publikasi ganda |
| **Proxy baca gagal sementara** | Klien web melakukan satu kali retry baca aman dalam batas waktu sesi tanpa memutar ulang login |

---

## 8. Portability & Open Architectural Risks

Seluruh migrasi SQL tersimpan di `apps/api/prisma/migrations/` dan konfigurasi divalidasi fail-closed saat startup. Sebelum deployment staging, masih perlu diverifikasi: kompatibilitas connection pooler Supabase dengan opsi startup `-c timezone=UTC`, pengujian live OTP/JWKS Supabase, konfigurasi CORS & reverse proxy, batas biaya bulanan, dan latensi wilayah server nyata.
