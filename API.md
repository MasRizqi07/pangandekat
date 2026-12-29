# API Contract | PanganDekat

> **Navigasi:** [README](README.md) · [Architecture](Architecture.md) · [Database](Database.md) · [Security](Security.md) · [Testing](Testing.md)

**Version:** v1.1 (Aligned with `apps/api/src/public.ts` & `private.ts`) | **Updated:** 2026-12-25 | **Status:** Implemented Locally · Published OpenAPI Spec Pending

> [!NOTE]
> Kontrak ini diselaraskan dengan rute aktif di `apps/api/src/main.ts`, `apps/api/src/public.ts`, dan `apps/api/src/private.ts`. Penerbitan berkas spesifikasi OpenAPI YAML otomatis di `docs/api/` masih menjadi item terbuka sebelum staging.

---

## 1. Standards & Security Defaults

- **Base Path:** `/api/v1` (UTF-8 JSON, HTTPS wajib pada deployment hosted).
- **Tipe Data Ketat:** ID memakai UUID lowercase, stempel waktu dalam RFC3339 UTC, nominal uang IDR dan kuantitas dasar diserialisasi sebagai **string integer** (`BigInt` -> `string`) untuk mencegah kehilangan presisi di JSON.
- **Validasi Input:** seluruh body dan query divalidasi dengan `zod` (`z.strictObject`), sehingga field tidak dikenal otomatis ditolak (`422`). Ukuran payload JSON dibatasi maksimal **64 KiB**.
- Paginasi memakai `?limit=20&cursor=<uuid>`. Batas maksimum 100. Nilai awal 20, kecuali riwayat toko, laporan sendiri, audit dan keanggotaan yang memakai 100. Kirim `meta.nextCursor` dengan filter dan identitas yang sama sampai nilainya `null`. Kursor di luar cakupan menghasilkan HTTP 400.
- **Header & Logging:** setiap respons menyertakan `X-Request-ID`, `Cache-Control: private, no-store`, dan header `helmet()`. Log terstruktur mencatat `requestId`, `method`, template `path`, `status`, dan `ms` tanpa token atau PII.
- **Unggah Bukti:** endpoint unggah bukti (`POST /price-reports/:id/evidence-upload`) **dinonaktifkan secara eksplisit di P0** sesuai `PD-026` hingga mekanisme storage privat dan pemindaian konten terverifikasi.

---

## 2. Active Endpoint Inventory

### A. Public Routes (`apps/api/src/public.ts`)

| Method & Path | Akses | Deskripsi & Kontrak |
|---|---|---|
| `GET /health/live` | Publik / Infra | Memeriksa proses API hidup (`{ ok: true }`) tanpa detail internal |
| `GET /health/ready` | Infra | Memeriksa kesiapan koneksi PostgreSQL (`SELECT "id" FROM "Price" LIMIT 1`) |
| `GET /config` | Publik | Mengembalikan `{ demo, personas }` (`personas` kosong di luar mode demo) |
| `POST /demo` | Lokal Demo Saja | Menerbitkan sesi persona simulasi (hanya aktif jika `LOCAL_DEMO=yes`) |
| `GET /regions` | Publik | Daftar wilayah aktif yang didukung |
| `GET /commodities` | Publik | Katalog komoditas/varian (`search`, `category`, `cursor`, `limit`) |
| `GET /commodities/:id/variants` | Publik | Detail varian komoditas berdasarkan UUID |
| `GET /merchants` | Publik | Daftar pedagang aktif berdasarkan `regionId` (`cursor`, `limit`) |
| `GET /merchants/:id` | Publik | Profil pedagang publik aktif beserta wilayahnya |
| `GET /prices` | Publik | Observasi terbaru non-withdrawn (`regionId` wajib, `variantId`/`merchantId` opsional, `cursor`, `limit`) |
| `GET /prices/history` | Publik | Riwayat observasi (`regionId`, `variantId` wajib; `merchantId`, `from`, `to` opsional; rentang maks 90 hari, default 30 hari) |
| `POST /comparisons` | Publik | Perbandingan keranjang *compute-only* (1–30 item, anggaran & ongkos per toko opsional) |

### B. Authenticated & Role-Scoped Routes (`apps/api/src/private.ts`)

Seluruh rute berikut dilindungi oleh `Guard` (`Authorization: Bearer <token>`) dan menolak permintaan tanpa token valid (`401`).

| Method & Path | Peran / Cakupan | Deskripsi & Kontrak |
|---|---|---|
| `GET /me` | Auth | Profil pengguna saat ini, peran efektif, dan daftar keanggotaan toko aktif |
| `POST /privacy-requests` | Auth | Mencatat permintaan privasi (`Akses`, `Koreksi`, `Penghapusan`) ke `Audit` |
| `GET /shopping-lists` | Owner | Daftar belanja tersimpan milik sendiri yang belum diarsipkan (`cursor`, `limit`) |
| `GET /shopping-lists/:id` | Owner | Detail daftar belanja milik sendiri (`404` untuk ID milik pengguna lain) |
| `POST /shopping-lists` | Auth | Menyimpan daftar belanja baru (validasi seluruh `variantId` & kuantitas) |
| `PATCH /shopping-lists/:id` | Owner | Memperbarui judul, item, dan anggaran daftar milik sendiri |
| `PUT /shopping-lists/:id/budget` | Owner | Mengatur `budgetIdr` positif atau menghapusnya (`null`) |
| `DELETE /shopping-lists/:id` | Owner | Mengarsipkan daftar (`archived = true`), mengembalikan `204 No Content` |
| `POST /price-reports` | Auth | Mengirim laporan harga `PENDING`; wajib header `Idempotency-Key` (`^[a-zA-Z0-9_-]{8,100}$`) |
| `GET /price-reports/mine` | Auth | Riwayat laporan sendiri, per halaman menurut waktu pembuatan dan ID |
| `GET /price-reports/:id` | Owner / Mod / Admin | Detail laporan (pengguna biasa hanya boleh membaca miliknya) |
| `PATCH /merchants/:id/prices` | Active Merchant Member | Menambah observasi baru *append-only* (`sourceKind: MERCHANT`); wajib `Idempotency-Key` |
| `GET /merchants/:id/price-history` | Active Merchant Member | Riwayat observasi non-withdrawn khusus toko tempat pengguna menjadi anggota aktif |
| `GET /admin/reports` | Moderator / Admin | Antrean laporan dengan filter `status` (`PENDING`/`APPROVED`/`REJECTED`) & paginasi kursor |
| `POST /admin/reports/:id/approve` | Moderator / Admin | Persetujuan atomik + publikasi `Price` (`COMMUNITY`) + audit; tolak `403` untuk *self-approval*, `409` jika sudah diproses |
| `POST /admin/reports/:id/reject` | Moderator / Admin | Penolakan laporan `PENDING` dengan `reason` wajib (3–400 karakter) + audit |
| `POST /admin/observations/:id/withdraw` | Admin | Penarikan observasi aktif dengan `reason` wajib + audit |
| `GET /admin/audit` | Moderator / Admin | Riwayat per halaman menurut waktu pembuatan dan ID menurun |
| `GET /admin/memberships` | Admin | Daftar anggota seluruh toko menurut ID naik. Klien lama yang membaca satu respons perlu mengikuti kursor setelah 100 entri |
| `POST /admin/merchants/:id/memberships` | Admin | Menetapkan atau mengaktifkan kembali keanggotaan pedagang (`userId`) + audit |
| `PATCH /admin/memberships/:id` | Admin | Mengaktifkan atau mencabut (`active: boolean`) keanggotaan pedagang + audit |
| `POST /admin/commodities` | Admin | Menambah entri katalog (`name`, `category`, `unit: g | ml`) + audit |
| `PATCH /admin/commodities/:id` | Admin | Mengubah kategori komoditas + audit |
| `POST /admin/merchants` | Admin | Menambah pedagang baru pada wilayah tertentu + audit |
| `POST /admin/regions` | Admin | Menambah wilayah baru + audit |
| `PATCH /admin/regions/:id` | Admin | Mengubah nama wilayah + audit |

---

## 3. Standard Response & Error Envelopes

### Koleksi & Sumber Daya Tunggal

```json
{
  "data": [
    {
      "id": "uuid",
      "observationId": "uuid",
      "variantId": "uuid",
      "variantLabel": "Beras Medium",
      "merchantId": "uuid",
      "merchantName": "Pasar Pucang",
      "observedAt": "2026-12-22T02:00:00.000Z",
      "priceIdr": "14500",
      "packageQuantityBase": "1000",
      "baseUnit": "g",
      "sourceKind": "SYNTHETIC",
      "freshnessHours": 48,
      "freshness": "FRESH"
    }
  ],
  "meta": {
    "nextCursor": null,
    "limit": 20
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Format Galat Terstandar (Sanitized)

```json
{
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "error": {
    "code": "HTTP_422",
    "message": "Periksa nilai dan satuan."
  }
}
```

| HTTP | Makna Standar | Pesan Klien Default |
|---|---|---|
| `200` / `201` | Berhasil / sumber daya dibuat | - |
| `204` | Berhasil tanpa body (mis. arsip daftar belanja) | - |
| `400` | Input tidak valid, kursor tidak cocok, atau batasan domain dasar gagal | "Periksa data masukan." |
| `401` | Token tidak ada, kedaluwarsa, atau gagal verifikasi | "Silakan masuk kembali." |
| `403` | Terautentikasi tetapi peran/keanggotaan/aturan *self-approval* melarang | "Akses ditolak." |
| `404` | Sumber daya tidak ditemukan atau disembunyikan untuk mencegah kebocoran eksistensi | "Data tidak ditemukan." |
| `409` | Konflik status, duplikasi unik, atau konflik payload `Idempotency-Key` | "Data sudah berubah atau terdaftar." |
| `413` | Payload melebihi batas `64kb` | "Data terlalu besar." |
| `422` | Gagal validasi skema Zod | "Periksa nilai dan satuan." |
| `429` | Batas laju permintaan terlampaui | "Terlalu banyak permintaan. Coba lagi nanti." |
| `503` | Layanan/database sementara tidak tersedia (stack trace/SQL tidak pernah dikembalikan) | "Layanan sementara tidak tersedia." |

---

## 4. Basket Comparison Contract (`POST /api/v1/comparisons`)

### Request

```json
{
  "regionId": "uuid",
  "items": [
    { "variantId": "uuid-1", "quantityBase": "2000" },
    { "variantId": "uuid-2", "quantityBase": "500" }
  ],
  "budgetIdr": "150000",
  "transportEstimates": [
    { "merchantId": "uuid-shop", "amountIdr": "5000" }
  ],
  "sortBy": "GOODS_ESTIMATE"
}
```

- `items`: 1 sampai 30 varian unik, `quantityBase` integer positif (`^[1-9]\d{0,8}$`).
- `transportEstimates`: opsional (maks 100 toko unik di wilayah terpilih), `amountIdr` integer `>=0` (`0` dibedakan tegas dari tidak diisi/`null`).
- `sortBy`: `GOODS_ESTIMATE` (default) atau `TOTAL_WITH_TRANSPORT`.

### Response

```json
{
  "data": {
    "computedAt": "2026-12-22T03:00:00.000Z",
    "basis": "GOODS_ESTIMATE",
    "completeOptions": [
      {
        "merchantId": "uuid-shop",
        "merchantName": "Pasar Pucang",
        "complete": true,
        "matchedCount": 2,
        "requestedCount": 2,
        "goodsEstimateIdr": "50000",
        "transportEstimateIdr": "5000",
        "totalEstimateIdr": "55000",
        "basisIdr": "50000",
        "remainingIdr": "100000",
        "items": [
          {
            "variantId": "uuid-1",
            "status": "MATCHED",
            "observationId": "uuid-obs-1",
            "sourceKind": "MERCHANT",
            "observedAt": "2026-12-22T02:00:00.000Z",
            "lineEstimateIdr": "29000"
          },
          {
            "variantId": "uuid-2",
            "status": "MATCHED",
            "observationId": "uuid-obs-2",
            "sourceKind": "MERCHANT",
            "observedAt": "2026-12-22T02:00:00.000Z",
            "lineEstimateIdr": "21000"
          }
        ]
      }
    ],
    "partialOptions": [],
    "limitations": ["ESTIMATE_NOT_QUOTE", "AVAILABILITY_UNKNOWN"]
  },
  "requestId": "req_example"
}
```

---

## 5. Rate Limits & Idempotency Rules

| Cakupan Rute | Mode Non-Demo | Mode Lokal Demo (`LOCAL_DEMO=yes`) |
|---|---|---|
| **Global API** | `300` req / menit / IP | `1500` req / menit / IP |
| **`POST /api/v1/comparisons`** | `10` req / menit / IP | `120` req / menit / IP |
| **`POST /api/v1/price-reports`** | `15` req / menit / IP | `100` req / menit / IP |

- Rate limiter saat ini bersifat *in-memory* untuk satu instance API; lingkungan multi-instance di masa depan memerlukan shared store (mis. Redis) sesuai `ADR-014`.
- Endpoint mutasi `POST /price-reports` dan `PATCH /merchants/:id/prices` mewajibkan header `Idempotency-Key` (`8–100` karakter alfanumerik/`_`/`-`). Pengiriman ulang kunci yang sama dengan payload identik mengembalikan hasil awal tanpa duplikasi; payload berbeda pada kunci yang sama mengembalikan `409 Conflict`.
