# Data Engineering and Price Intelligence | PanganDekat

[Tampilan harga](docs/GALERI.md#membaca-harga) memisahkan tiga informasi. Toko termurah bisa memiliki observasi yang lebih lama daripada toko lain. Untuk mengurutkan berdasarkan waktu, ambil waktu maksimum semua observasi yang relevan. Bandingkan harga per satuan dengan perkalian silang sebelum pembulatan.

> **Navigasi:** [README](README.md) · [Database](Database.md) · [API](API.md) · [PRD](PRD.md) · [Pilot](Pilot.md)

**Version:** 1.1.0 | **Updated:** 2026-12-25 | **Status:** Core Normalization, Exact BigInt Comparison & Moderation Pipeline Implemented Locally · Production Field Dataset Not Yet Collected

---

## 1. Objective

Menyajikan observasi harga pangan yang teratribusi, setara secara varian/satuan, dan segar dengan keterbatasan yang selalu dijelaskan secara terbuka. Kegunaan PanganDekat bergantung penuh pada kejujuran cakupan dan akurasi data. Jangan pernah menciptakan harga fiktif di lingkungan non-demo atau menampilkan rata-rata wilayah sebagai penawaran satu pedagang.

---

## 2. Source Taxonomy & Isolation

| `sourceKind` | Granularitas | Penanganan Kepercayaan | Status Implementasi |
|---|---|---|---|
| `MERCHANT` | Pedagang + varian persis + waktu | Terikat keanggotaan aktif (`Member`) & audit; teratribusi, bukan verifikasi independen otomatis | Aktif (`PATCH /merchants/:id/prices`) |
| `COMMUNITY` | Pedagang + varian + waktu laporan | Masuk berstatus `PENDING`; hanya terbit melalui transaksi moderasi atomik dengan `reportId` unik | Aktif (`POST /price-reports` + moderasi) |
| `SYNTHETIC` | Data simulasi pengembangan/uji | Disaring keras (`sourceKind <> 'SYNTHETIC'`) dan startup API menolak DB demo di luar `LOCAL_DEMO=yes` | Aktif hanya di lokal & CI |
| `FIELD` | Survei lapangan berizin di toko | Teratribusi pada jadwal survei dan peninjauan | Disiapkan untuk pilot (`PD-005`/`PD-028`) |
| `REFERENCE` | Agregat wilayah/portal resmi | Sumber dan waktu selalu terlihat; **tidak pernah** memenuhi syarat perbandingan antar pedagang | Dinonaktifkan hingga izin resmi diverifikasi |

> [!WARNING]
> Portal seperti PIHPS Bank Indonesia dan Panel Harga Pangan Bapanas berstatus kandidat referensi saja. Jangan melakukan scraping otomatis atau mengasumsikan izin API tanpa verifikasi ketentuan akses tertulis.

---

## 3. Data Pipeline

```mermaid
flowchart LR
    S["Sumber Masukan\n(Pedagang / Komunitas / Survei)"] --> V["Validasi Skema & Izin\n(Zod strict · Dimensi Satuan · Waktu <= now)"]
    V --> N["Normalisasi Satuan Dasar\n(kg -> g · l -> ml · BigInt IDR)"]
    N --> D["Cek Idempotensi & Anomali\n(userId+key / author+key)"]
    D -->|Laporan Komunitas| M["Antrean PENDING\nModerasi Manusia"]
    D -->|Pedagang Berizin| P["Publikasi Append-Only + Audit"]
    M -->|Approve Atomik| P
    P --> L["Kueri Harga Terbaru\n(LATERAL + Indeks Parsial + UTC)"]
    L --> C["Mesin Perbandingan & Kesegaran\n(<=48 jam · BigInt Half-Up)"]
    C --> Q["Metrik Kualitas & Penarikan\n(Cakupan · Freshness · Withdraw)"]
```

---

## 4. Commodity Ontology & Unit Compatibility

| Komoditas | Contoh Varian Awal (Kandidat Pilot) | Satuan Kanonik |
|---|---|---|
| **Beras** | Beras Medium, Beras Premium (mutu terdefinisi lokal) | `g` |
| **Telur** | Telur Ayam Ras (basis berat atau butir dipisah sebagai varian berbeda) | `g` atau `piece` |
| **Minyak goreng** | Curah / kemasan spesifik (merek & jenis eksplisit) | `ml` |
| **Gula pasir** | Mutu/kemasan spesifik | `g` |
| **Cabai** | Cabai Merah Keriting, Cabai Rawit Merah | `g` |
| **Bawang** | Bawang Merah, Bawang Putih | `g` |
| **Protein hewani** | Paha Ayam Ras / potongan spesifik | `g` |
| **Sayuran** | Tomat Merah, Kentang, Wortel | `g` |

Aturan kompatibilitas yang ditegakkan di `apps/api/src/private.ts` (`normalize`):
- Produk bersatuan `g` hanya menerima masukan `g` atau `kg` (`1 kg = 1000 g`).
- Produk bersatuan `ml` hanya menerima masukan `ml` atau `l` (`1 l = 1000 ml`).
- Konversi lintas dimensi (mis. berat `g` ke volume `ml`, atau butir ke gram) **ditolak** (`400 Bad Request`) tanpa faktor konversi terdokumentasi khusus produk.

---

## 5. Exact Price Arithmetic (`BigInt`)

Harga paket mentah $P$ (integer `BigInt` IDR) dan kuantitas paket dasar $Q$ (integer `g`/`ml`) selalu dipertahankan apa adanya. Untuk kuantitas yang diminta pengguna $R$:

$$\text{rounded\_line\_idr} = \left\lfloor \frac{2 \cdot P \cdot R + Q}{2 \cdot Q} \right\rfloor$$

Implementasi eksak di `apps/api/src/modules/shopping/compare.ts`:

```ts
export const line = (p: bigint, r: string, q: number) =>
  (p * BigInt(r) * 2n + BigInt(q)) / (2n * BigInt(q));
```

- Menggunakan pembulatan **half-up** ke Rupiah terdekat per baris, lalu menjumlahkan baris terbulat (`goods_total = sum(rounded_line_idr)`).
- Contoh: `Rp14.000 / 1.000 g` untuk permintaan `500 g` -> `Rp7.000`. `Rp10.000 / 300 g` untuk `100 g` -> `Rp3.333`.
- Harga per unit yang ditampilkan di UI tidak pernah dipakai ulang sebagai dasar perkalian keranjang.

---

## 6. Latest Observation, UTC Discipline & Freshness

- **Determinisme urutan terbaru:** observasi aktif (`withdrawn IS NULL`, `observedAt <= CURRENT_TIMESTAMP`) dipilih per `(merchantId, variantId)` dengan urutan `observedAt DESC, createdAt DESC, id DESC`.
- **Disiplin zona waktu UTC:** seluruh koneksi PostgreSQL wajib berjalan pada `timezone=UTC` dan diverifikasi saat boot (`verifyClock()`). Masukan `observedAt` di masa depan (`> Date.now()`) atau lebih tua dari 30 hari ditolak saat penulisan.
- **Jendela kesegaran (`freshnessHours = 48`):** observasi dianggap `FRESH` jika `0 <= now - observedAt <= 48 jam` (inklusif tepat pada 48 jam; lewat 1 ms menjadi `STALE`).
- **Penarikan (`withdrawn`):** harga yang ditarik langsung dikecualikan dari kueri aktif dan perbandingan, sehingga observasi kompatibel sebelumnya yang masih segar dapat tampil kembali dengan jejak audit penarikan tetap terjaga.

---

## 7. Basket Comparison Algorithm & Complexity

Untuk $P$ observasi terkini, $S$ toko aktif, $I$ item keranjang (1–30), dan $C$ entri ongkos perjalanan:

1. Bangun peta lookup `Map` observasi valid (`!withdrawn`, sumber eligible: `MERCHANT`, `COMMUNITY`, dan `SYNTHETIC` saat demo) serta peta ongkos perjalanan.
2. Evaluasi setiap item pada setiap toko: tandai `MISSING`, `STALE`, atau `MATCHED` beserta `lineEstimateIdr`.
3. Toko hanya berstatus `complete = true` jika `matchedCount === requestedCount`. Jika kurang satu item saja, `goodsEstimateIdr = null` dan masuk ke `partialOptions`.
4. Hitung `totalEstimateIdr = goods + transport` hanya bila `complete === true` dan `transport !== null` (membedakan tegas `Rp0` dari belum diisi).
5. Urutkan `completeOptions` berdasarkan `basisIdr` (`GOODS_ESTIMATE` atau `TOTAL_WITH_TRANSPORT`), dengan opsi ber-ongkos kosong diletakkan di belakang saat mode total, serta *tie-breaker* stabil berdasarkan `merchantId`.
6. **Kompleksitas terverifikasi:** waktu $O(P + C + S \cdot I + S \log S)$ dan ruang $O(P + C + S \cdot I)$.

---

## 8. Data Quality Metrics (Pilot Dashboard)

| Metrik | Rumus |
|---|---|
| **Source Lineage Coverage** | Observasi terpublikasi dengan sumber + `observedAt` valid / total observasi terpublikasi |
| **Freshness Rate** | Observasi aktif berusia <=48 jam / total observasi aktif pada katalog pantauan |
| **Comparison Coverage** | Permintaan perbandingan valid dengan >=1 opsi lengkap / seluruh permintaan perbandingan valid (target >=70%) |
| **Variant Completeness** | Pasangan toko-varian yang memiliki harga terkini / target pasangan toko-varian |
| **Moderation Lead Time** | Median & p95 durasi antara pembuatan laporan hingga keputusan moderasi |
| **Spot-Check Variance** | Selisih absolut antara estimasi dan harga beli aktual berizin (laporkan sampel, satuan, waktu) |
| **Withdrawal Rate** | Total observasi ditarik / total observasi terpublikasi |

---

## 9. Validation Evidence

Pengujian unit dan integrasi saat ini (`apps/api/test/compare.test.ts`, `api.test.mjs`, `pilot.mjs`) mencakup pembulatan half-up, input `BigInt` besar, batas inklusif 48 jam vs +1 ms, penolakan duplikat/negatif/nol, pemisahan opsi parsial, ongkos `Rp0` vs `null`, normalisasi huruf besar/kecil UUID, pengecualian harga ditarik/referensi, serta skala 13.408 observasi sintetis dengan stempel waktu PostgreSQL UTC independen. Belum ada klaim akurasi dataset produksi lapangan.
