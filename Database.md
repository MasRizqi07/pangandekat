# Database Design | PanganDekat

[Runbook Docker](docs/runbooks/pilot-readiness.md) memisahkan basis data demo, galeri, mutasi, uji skala dan pemulihan. Dua migrasi yang sama berlaku untuk semuanya. [Verifikasi pemulihan](docs/product/QA-2026-12-29.md) mencakup jumlah baris sembilan tabel.

> **Navigasi:** [README](README.md) · [Architecture](Architecture.md) · [API](API.md) · [Data Engineering](Data_Engineering.md) · [Security](Security.md)

**Version:** 1.1.0 | **Updated:** 2026-12-25 | **Status:** Baseline Prisma Schema & 2 SQL Migrations Implemented Locally (`001_init`, `002_access`) · Cloud DB Not Yet Provisioned

> [!NOTE]
> Dokumen ini memuat **dua lapisan informasi yang diselaraskan**: (1) **Skema Prisma & Migrasi Aktual** yang sudah berjalan di lokal dan CI (`apps/api/prisma/schema.prisma`), serta (2) **Target Skema Logis Penuh** untuk evolusi menuju pilot dan P1+.

---

## 1. Database Strategy

- **Engine & ORM:** PostgreSQL 18 sebagai *source of truth*, diakses melalui Prisma 7 (`@prisma/adapter-pg` + `pg`).
- **Identitas & Waktu:** UUID (`@db.Uuid`) untuk seluruh primary key; seluruh stempel waktu menggunakan `TIMESTAMPTZ` dengan sesi koneksi **wajib UTC** (`-c timezone=UTC`), diverifikasi otomatis saat startup API dan seeding melalui `verifyClock()` di `apps/api/src/db.ts`. Tampilan lokal dikonversi ke `Asia/Jakarta` (WIB) di UI.
- **Uang & Satuan Eksak:** Harga disimpan sebagai integer Rupiah `BigInt` (`priceIdr`) dan serialisasi API memakai string desimal; kuantitas paket memakai integer satuan dasar kanonik (`packageQuantityBase` dalam `g` atau `ml`). Tidak ada *floating point* biner pada penyimpanan maupun kalkulasi harga.
- **Keamanan Akses Langsung (RLS):** Migrasi `002_access/migration.sql` mengaktifkan PostgreSQL **Row Level Security (RLS)** pada seluruh 9 tabel aplikasi dan mencabut seluruh hak akses peran browser Supabase (`anon`, `authenticated`).

---

## 2. Entity-Relationship Diagram (Actual Implemented Schema)

```mermaid
erDiagram
    Area ||--o{ Shop : "contains"
    Shop ||--o{ Price : "has observations"
    Shop ||--o{ Report : "reported for"
    Shop ||--o{ Member : "managed by"
    Product ||--o{ Price : "priced in"
    Product ||--o{ Report : "reported in"
    Profile ||--o{ Member : "holds membership"
    Profile ||--o{ Basket : "owns saved lists"
    Profile ||--o{ Report : "submits"
    Report ||--o| Price : "publishes atomically"

    Area {
        uuid id PK
        string name UK
    }
    Shop {
        uuid id PK
        string name
        uuid areaId FK
        boolean active
    }
    Product {
        uuid id PK
        string name UK
        string category
        int image
        string unit
    }
    Price {
        uuid id PK
        uuid merchantId FK
        uuid variantId FK
        timestamptz observedAt
        timestamptz createdAt
        string sourceKind
        bigint priceIdr
        int packageQuantityBase
        uuid reportId UK
        uuid author
        string key
        string withdrawn
    }
    Profile {
        uuid id PK
        string role
    }
    Member {
        uuid id PK
        uuid userId FK
        uuid merchantId FK
        boolean active
    }
    Basket {
        uuid id PK
        uuid userId FK
        string title
        json items
        string budgetIdr
        boolean archived
    }
    Report {
        uuid id PK
        uuid userId FK
        string key
        uuid merchantId FK
        uuid variantId FK
        timestamptz observedAt
        timestamptz createdAt
        bigint priceIdr
        int packageQuantityBase
        string note
        string status
        string reason
    }
    Audit {
        uuid id PK
        uuid actor
        string action
        string target
        string reason
        timestamptz createdAt
    }
```

---

## 3. Actual Prisma Schema & SQL Migrations

Seluruh definisi berada di `apps/api/prisma/schema.prisma` dan dua file migrasi SQL:
- `apps/api/prisma/migrations/001_init/migration.sql`: tabel inti, foreign keys, dan indeks awal.
- `apps/api/prisma/migrations/002_access/migration.sql`: pengaktifan RLS, pencabutan hak peran `anon`/`authenticated`, indeks parsial harga aktif, serta CHECK constraints domain.

### Tabel & Constraint Aktual

| Tabel (Prisma Model) | Kunci Unik & Indeks | Aturan Integritas & Lifecycle |
|---|---|---|
| `Area` | `name` (unique) | Wilayah geografis didukung (mis. Surabaya, Sukolilo). |
| `Shop` | `(areaId, name)` (unique) | Pedagang/gerai terikat wilayah; `active = false` mengecualikan toko dari bacaan dan perbandingan publik. |
| `Product` | `name` (unique) | Mewakili satu varian komoditas setara pada MVP (`unit`: `g` atau `ml`). |
| `Price` | `reportId` (unique), `(author, key)` (unique), indeks `(merchantId, variantId, observedAt DESC)`, indeks parsial `latest_active_price WHERE withdrawn IS NULL` | *Append-only*. CHECK `source_kind` (`MERCHANT`, `COMMUNITY`, `SYNTHETIC`). CHECK `attributed_community` menjamin `sourceKind='COMMUNITY'` selalu berpasangan dengan `reportId IS NOT NULL`. |
| `Profile` | `id` (UUID subject auth) | Peran server (`USER`, `MODERATOR`, `ADMIN`). Kredensial tetap berada di provider auth. |
| `Member` | `(userId, merchantId)` (unique) | Keanggotaan toko per pengguna; pencabutan mengubah `active = false` + audit. |
| `Basket` | Indeks `(userId)` | Daftar belanja tersimpan; CHECK `positive_budget` menjamin `budgetIdr` null atau integer positif `^[1-9][0-9]{0,8}$`. Penghapusan memakai *soft archive* (`archived = true`). |
| `Report` | `(userId, key)` (unique idempotensi), indeks `(status, createdAt)` | Status `PENDING` -> `APPROVED` / `REJECTED`; relasi 0..1 ke `Price` mencegah publikasi ganda. |
| `Audit` | `id` (UUID) | Log *append-only* untuk aksi `SUBMIT`, `PUBLISH`, `APPROVED`, `REJECTED`, `WITHDRAW`, `GRANT`, `REVOKE`, `CREATE`, `CATEGORY`, `SHOP`, `REGION`, `REGION_EDIT`, `PRIVACY`. |

---

## 4. Target Expansion for Pilot & P1+ (Logical Model Evolution)

Saat kebutuhan riset lapangan (`PD-005`) dan P1 mengharuskan pemisahan lebih granular, skema akan berevolusi melalui migrasi *expand/contract* yang teruji untuk menambahkan:
- Hierarki wilayah (`parent_id`) dan entitas pasar (`markets`) sebagai pengelompokan opsional beberapa `Shop`.
- Pemisahan `commodities` vs `commodity_variants` (merek, grade, `freshness_hours` per varian) bila satu komoditas memiliki banyak varian terpisah.
- Tabel `price_sources` (mendukung `FIELD` dan `REFERENCE` regional dengan `merchant_id` nullable yang selalu terpisah dari penawaran toko).
- Tabel `report_evidences` hanya jika alur unggah privat dan pemindaian konten (`PD-026`) disetujui.
- Tabel `notifications` dan `outbox_events` pada P1 jika fitur peringatan opt-in diaktifkan.

---

## 5. Price Integrity & Transaction Patterns

1. **Moderation Approve (`POST /admin/reports/:id/approve`):** dalam satu transaksi Prisma, baca laporan, tolak `403` jika `report.userId === actor` (anti *self-approval*), jalankan `updateMany` bersyarat `WHERE id=:id AND status='PENDING' AND merchant active`. Jika `count === 0`, lempar `409 Conflict`. Jika `1`, sisipkan `Price` dengan `reportId` unik dan catat `Audit`. Kegagalan di langkah mana pun me-rollback seluruh transaksi.
2. **Merchant Price Update (`PATCH /merchants/:id/prices`):** kunci baris `Member` dengan `SELECT ... FOR UPDATE`, verifikasi keanggotaan dan toko aktif, cek idempotensi `(author, key)` (payload sama mengembalikan baris lama; payload berbeda mengembalikan `409`), lalu buat observasi baru dan tulis `Audit`.
3. **Report Submission (`POST /price-reports`):** kunci baris `Profile` dengan `SELECT ... FOR UPDATE`, cek idempotensi `(userId, key)`, buat `Report` berstatus `PENDING`, dan tulis `Audit`.
4. **Withdrawal (`POST /admin/observations/:id/withdraw`):** perbarui `withdrawn = reason` hanya jika `withdrawn IS NULL` dan tulis `Audit` dalam transaksi yang sama. Observasi fisik tidak dihapus.

---

## 6. Deletion, Retention & Backup Policy

- **Kebijakan retensi usulan (memerlukan keputusan final sebelum pilot nyata):** observasi harga publik dipertahankan untuk riwayat dengan minimasi atribusi kontributor; bukti privat (bila kelak diaktifkan) diusulkan 90 hari pasca-penyelesaian; log operasional 30 hari; permintaan privasi (`Akses`, `Koreksi`, `Penghapusan`) dicatat di `Audit` dan ditindaklanjuti operator.
- **Lingkungan & Migrasi:** database lokal, CI, staging, dan produksi wajib terpisah sepenuhnya. Gunakan peran DB terbatas untuk runtime aplikasi dan peran terpisah untuk migrasi; jangan pernah memakai peran superuser cluster pada deployment cloud.
- **Verifikasi Pemulihan:** skrip `./scripts/restore-local.ps1` telah memverifikasi dump format custom dan restore ke database terisolasi baru beserta pencocokan 8 agregat (lihat [PHASE1-EVIDENCE.md](docs/product/PHASE1-EVIDENCE.md)). Restore drill pada provider cloud target tetap wajib dijalankan sebelum pilot (`PD-032`).
