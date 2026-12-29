# Field Validation and Pilot Plan | PanganDekat

[Laporan lokal](docs/product/QA-2026-12-29.md) mencatat hasil skala dan pemulihan simulasi. Gunakan [galeri](docs/GALERI.md) untuk menyiapkan sesi dengan peserta setelah persetujuan lapangan.

> **Navigasi:** [README](README.md) · [Research](Research.md) · [PRD](PRD.md) · [Pilot Readiness Runbook](docs/runbooks/pilot-readiness.md) · [Master Plan](MASTER_IMPLEMENTATION_PLAN.md)

**Version:** 1.0.1 | **Owner:** Product Owner / Research Lead (Rizqi) | **Updated:** 2026-12-25 | **Status:** Protocol Ready · Field Execution Not Started

> [!IMPORTANT]
> Protokol ini adalah gerbang bukti lapangan untuk memutuskan apakah PanganDekat dilanjutkan, direvisi, atau dihentikan. Jangan pernah menampilkan data sintetis demo sebagai bukti pilot lapangan.

---

## 1. Objective

Membuktikan atau menyanggah secara jujur apakah dataset lokal terbatas mampu menghasilkan perbandingan keranjang belanja yang berguna, mudah dipahami, dan dipercaya oleh pengguna nyata. Kelengkapan data, kesegaran harga, dan kepercayaan pengguna selalu didahulukan sebelum pertumbuhan.

---

## 2. Pilot Scope

| Dimensi | Target Pilot | Rasional |
|---|---|---|
| **Lokasi** | Satu kawasan Surabaya yang mudah dijangkau pasca-discovery | Pemilik proyek dapat mengunjungi ulang dan mendampingi langsung |
| **Pedagang** | 5 sampai 10 gerai/kios berizin | Beban pembaruan dan verifikasi masih dapat dikelola |
| **Pengguna** | 30 sampai 50 rumah tangga/mahasiswa terundang | Pembelajaran arah produk awal, bukan klaim representasi statistik |
| **Komoditas** | 10 sampai 15 varian kebutuhan pokok relevan | Mencegah ledakan katalog; dipilih berdasarkan hasil wawancara |
| **Durasi** | 2 minggu setelah staging siap & lolos gerbang | Mengamati perilaku kunjungan ulang dan ritme pembaruan harga |
| **Riset awal** | Minimal 15 sampai 20 wawancara discovery | Memvalidasi keberadaan masalah sebelum skala pilot |

---

## 3. Recruitment and Consent

- Rekrut peserta beragam melalui jejaring lokal dan komunitas kampus secara sukarela tanpa paksaan atau janji penghematan pasti.
- Jelaskan secara transparan bahwa aplikasi menyediakan **estimasi**, bukan reservasi harga atau jaminan stok.
- Simpan informasi kontak undangan secara terpisah dari analitik dan repositori Git; hormati permintaan pengunduran diri kapan saja.
- Persetujuan pedagang (*merchant consent*) wajib mencantumkan: bidang data yang dipublikasikan, metode pembaruan harga, kanal koreksi/penarikan, dan frekuensi pembaruan yang disepakati.

---

## 4. Validation Phases

```mermaid
flowchart LR
    A["A. Discovery\n(Minggu 1–2)\n15–20 Wawancara & Sampel Toko"] --> B["B. Prototype Validation\n(Minggu 3)\n8–10 Uji Tugas Tanpa Petunjuk"]
    B --> C["C. Limited Pilot\n(Minggu 14–15)\nStaging / 5–10 Toko · 30–50 User"]
    C --> D["D. Evaluation\n(Minggu 16)\nGo / Revise / Stop"]
```

### A. Discovery (Minggu 1–2)
- Petakan cara belanja saat ini, daftar komoditas utama, dan kesediaan pembaruan pedagang.
- Kumpulkan sampel harga lintas hari hanya setelah izin diberikan; catat sumber, waktu, dan satuan.
- Dokumentasikan tingkat keparahan masalah termasuk **jawaban negatif / tidak butuh**.
- Evaluasi syarat izin dan akses sumber resmi (PIHPS/Bapanas); dilarang melakukan scraping tanpa otorisasi.

### B. Prototype Validation (Minggu 3)
Gunakan antarmuka lokal/prototipe untuk tugas tanpa petunjuk: mencari harga, menyusun daftar 2 item, memaknai perbandingan lengkap vs parsial, serta mengenali data stale. Catat tingkat keberhasilan, waktu, kebingungan, dan kesalahan sebelum mengubah desain.

### C. Limited Pilot (Minggu 14–15)
Setelah seluruh syarat teknis di [docs/runbooks/pilot-readiness.md](docs/runbooks/pilot-readiness.md) terpenuhi: lakukan onboarding pedagang, publikasikan observasi awal berizin, undang peserta, dan lakukan tinjauan harian atas kualitas data serta laporan. Jangan mengumpulkan data pribadi nyata pada lingkungan uji lokal yang tidak diamankan.

### D. Evaluation (Minggu 16)
Tinjau metrik kuantitatif, temuan kualitatif, keandalan teknis, biaya operasional lapangan, cakupan data, dan kepercayaan pengguna. Tetapkan keputusan akhir (**Go**, **Revise**, atau **Stop**) beserta dasarnya.

---

## 5. Field Survey Record Format

| Bidang | Format Standar |
|---|---|
| `observation_id` | Pengenal unik yang dihasilkan sistem |
| `observed_at` | RFC3339 UTC + tampilan `Asia/Jakarta` (WIB) |
| `merchant_code` | ID internal pedagang & nama publik yang disetujui |
| `commodity_variant` | Mutu/merek/jenis persis & satuan kanonik (`g`/`ml`) |
| `package_quantity` | Angka positif dan satuan masukan |
| `price_idr` | Integer Rupiah positif |
| `source_type` | `field_survey` / `merchant` / `community` |
| `evidence` | Referensi struk/label harga opsional (privat dan teredaksi) |
| `notes` | Stok tidak diketahui, catatan konteks perubahan, **tanpa data pribadi** |

Jangan menyalin informasi pribadi yang tidak relevan dari struk. Minta izin sebelum mengambil foto atau mempublikasikan nama toko.

---

## 6. Metrics & Collection Plan

| Metrik | Target | Metode Pengukuran |
|---|---|---|
| **Pengguna pilot terundang** | 30 sampai 50 | Daftar persetujuan sukarela (terpisah dari Git) |
| **Pedagang aktif** | 5 sampai 10 | Kontributor berkeanggotaan aktif |
| **Cakupan perbandingan** | >=70% permintaan valid memiliki >=1 opsi lengkap terkini | Analitik dengan penyebut eksplisit (termasuk permintaan tanpa hasil) |
| **Kesegaran harga** | Mayoritas observasi aktif berusia <=48 jam | Kueri observasi terbaru terhadap batas kebijakan |
| **Keberhasilan tugas** | Tetapkan baseline dan target pasca-prototipe | Sesi usability terpandu |
| **Variansi estimasi** | Diukur (tanpa ambang tebakan) | Perbandingan estimasi vs harga beli aktual atas izin peserta |
| **Penggunaan ulang** | Kunjungan kembali pada minggu kedua | Hitungan event minim-privasi dari peserta eligible |
| **Insiden kritis** | 0 insiden kritis terbuka saat rilis | Log insiden & keamanan |

Seluruh laporan angka wajib mencantumkan pembilang, penyebut, ukuran sampel, dan keterbatasan pengukuran.

---

## 7. Go / Revise / Stop Decision Criteria

- **Go:** pengguna menunjukkan manfaat berulang, alur pembaruan pedagang berkelanjutan, data setara dengan cakupan perbandingan memadai, pengguna memahami status stale/parsial, dan seluruh gerbang rilis teknis lulus.
- **Revise:** konsep terbukti berguna tetapi pembaruan harga terlalu jarang atau varian membingungkan -> perkecil cakupan wilayah/komoditas, sederhanakan pembaruan pedagang, lalu uji ulang.
- **Stop / Pivot:** pasokan data andal tidak dapat dipertahankan atau wawancara membuktikan tidak ada masalah keputusan belanja yang bermakna. Dilarang menggelembungkan jumlah pengguna atau menyisipkan harga fiktif untuk menutupi kegagalan.

---

## 8. Deliverables

Catatan wawancara anonim, matriks hasil hipotesis, log persetujuan pedagang, dataset sampel terdokumentasi, laporan usability, daftar insiden, ekspor metrik, perbandingan rencana vs aktual, serta memo keputusan akhir. Materi portofolio publik wajib menganonimkan pengguna dan memperoleh izin sebelum menyebut nama pedagang nyata.
