# PanganDekat | Persistent Project Context

> **Navigasi:** [README](README.md) · [PRD](PRD.md) · [Research](Research.md) · [Architecture](Architecture.md) · [Backlog](Backlog.md) · [Pilot](Pilot.md)

**29 Desember 2026** · MVP lokal dengan data sintetis · Riset lapangan dan pilot masih terbuka.

> [!IMPORTANT]
> Implementasi lokal berbasis data sintetis (`LOCAL_DEMO=yes`) berjalan untuk memvalidasi mekanisme teknis inti lebih awal atas persetujuan pemilik proyek. Namun, riset lapangan (`PD-001` sampai `PD-006`), clearance merek/domain, izin sumber eksternal, autentikasi live Supabase, staging, dan pilot Surabaya tetap berstatus **terbuka**.

---

## 1. Identity and Mission

**PanganDekat** (working name), dengan tagline **"Belanja lebih cerdas, hemat, dan terencana."**, adalah platform inteligensi harga pangan dan alat bantu keputusan belanja untuk masyarakat Indonesia.

PanganDekat **bukan**:
- layanan checkout atau transaksi e-commerce,
- otoritas harga resmi pemerintah,
- penasihat keuangan,
- atau jaminan ketersediaan stok dan harga termurah.

**Misi:** menyediakan informasi harga pangan yang transparan, setara secara varian/satuan, dan relevan secara lokal agar pengguna dapat mengestimasi total keranjang belanja dan memilih opsi paling praktis sambil memahami umur serta sumber bukti harganya.

### Product Principles

- **Accuracy before volume; freshness before presentation:** lebih baik menampilkan cakupan parsial secara jujur daripada memalsukan harga atau melabeli data lama sebagai terkini.
- **Useful without login:** pengguna tamu bisa menjelajah harga, riwayat, daftar belanja perangkat, perbandingan, dan cetak daftar; akun hanya diminta saat menyimpan daftar lintas sesi atau berkontribusi.
- **Local first, national-ready architecture:** fokus membuktikan kegunaan di satu kawasan Surabaya tanpa ekspansi prematur.
- **Explain the comparison:** pisahkan opsi lengkap vs parsial, tampilkan dasar peringkat, dan jangan pernah mengesankan keranjang parsial lebih murah.
- **Privacy by default:** tanpa paksaan geolokasi presisi, minim data pribadi, dan UI mobile-first yang aksesibel.
- **Ship a testable vertical slice first:** bangun dan uji alur inti sebelum menambah kompleksitas infrastruktur.

---

## 2. Project Owner and Collaboration

**Rizqi** bertindak sebagai *product owner*, *lead developer*, dan otoritas persetujuan akhir. Peran kolaborasi untuk pilot mencakup *researcher*, *moderator*, *merchant liaison*, *QA reviewer*, dan *operator*. Dalam proyek independen atau mahasiswa, satu orang dapat menjalankan lebih dari satu peran, tetapi pemisahan hak akses tetap ditegakkan secara ketat di dalam aplikasi (`USER`, `MODERATOR`, `ADMIN`, serta keanggotaan pedagang per toko).

```mermaid
flowchart LR
    D["Discover"] --> V["Validate"] --> DS["Design"] --> I["Implement"] --> VR["Verify"] --> ST["Stage"] --> PL["Pilot"] --> M["Measure"] --> IT["Iterate"]
```

Setiap operasi berdampak destruktif, migrasi produksi, penghapusan data nyata, atau komitmen biaya layanan wajib mendapat persetujuan eksplisit pemilik proyek. Jangan pernah mengasumsikan lingkungan produksi sudah aktif.

---

## 3. Locked Baseline and Open Assumptions

| Topik | Baseline Disetujui | Status Aktual (2026-12-25) |
|---|---|---|
| **Produk** | Perbandingan harga dan keranjang berbasis lokasi | Approved · Slice lokal berjalan |
| **Nama** | PanganDekat | Working name · Clearance merek & domain terbuka |
| **Segmen pengguna** | Rumah tangga dan mahasiswa di Surabaya | Hipotesis pilot (belum divalidasi lapangan) |
| **Akses** | Responsive Web PWA | Approved · Web lokal + manifest PWA aktif |
| **Arsitektur** | Modular monolith | Approved · Implemented di `apps/web` + `apps/api` |
| **Core stack** | Next.js, TypeScript, NestJS, Prisma, PostgreSQL | Approved · Terverifikasi di lokal & CI |
| **Autentikasi** | Supabase Auth; API memverifikasi JWT & peran server | Verifier `ES256`/`RS256` teruji offline; OTP live belum diuji |
| **Geografi** | Pemilihan wilayah manual; kedekatan kasar opsional | Approved · Manual region selector aktif |
| **Sumber harga** | Referensi resmi berizin, pedagang, laporan komunitas, survei lapangan | Izin sumber resmi & mitra pedagang masih terbuka |
| **PWA offline** | Cache baca publik bertanda stale; tanpa cache privat | P1 (belum aktif pada P0) |
| **AI / OCR** | Ditunda sampai kualitas data dan bukti terukur | P2 (belum dimulai) |
| **Model komersial** | Gratis untuk konsumen; potensi analitik B2B bertahap | Hipotesis, belum diluncurkan |

---

## 4. Product Vocabulary

| Istilah | Definisi Kanonik |
|---|---|
| **Commodity** | Kategori generik bahan pokok seperti beras, telur, minyak goreng, atau cabai. |
| **Variant** | Spesifikasi kualitas/merek/jenis yang dapat dibandingkan secara setara beserta satuan kanonik (`g`, `ml`, atau `piece`). |
| **Merchant** | Gerai, kios, lapak, atau toko yang melaporkan/memiliki catatan harga. Satu pasar dapat menaungi banyak merchant. |
| **Observation** | Catatan harga terpublikasi yang bersifat *immutable* (*append-only*) pada waktu observasi dan sumber tertentu. |
| **Report** | Masukan harga dari komunitas yang belum dipercaya (`PENDING`) menunggu moderasi; bukan bukti harga publik. |
| **Fresh** | Observasi berada dalam jendela kesegaran yang dikonfigurasi (baseline pilot: 48 jam inklusif). |
| **Basket** | Daftar belanja berisi varian dan kuantitas eksplisit yang dihitung secara independen untuk setiap merchant. |
| **Complete comparison** | Seluruh item wajib pada keranjang memiliki observasi terkini dan kompatibel pada merchant tersebut. |
| **Estimate** | Nilai kalkulasi berbasis data harga terbaru; bukan reservasi, tagihan akhir, atau jaminan stok. |

---

## 5. Scope Contract

- **P0 (Wajib untuk Pilot):** riset penemuan, eksplorasi harga anonim, katalog dan pemilihan wilayah, riwayat harga, mesin perbandingan, perencana belanja dan anggaran, pelaporan terautentikasi, portal pedagang, moderasi atomik, keamanan dan operasi dasar, serta deployment pilot. Tamu dapat menyusun keranjang lokal sementara tanpa login.
- **P1 (Pasca-evaluasi P0):** peta dan jarak kasar, notifikasi opt-in, favorit, daftar berulang, baca publik offline bertanda stale, peningkatan verifikasi pedagang.
- **P2 (Eksperimen Terukur):** bantuan OCR bukti teredaksi, deteksi anomali lanjutan, tren dan rekomendasi yang dapat dijelaskan.
- **P3 (Ekspansi):** multi-kota, analitik agregat B2B yang menjaga privasi, API mitra berizin.
- **Di luar ruang lingkup P0:** pembayaran/checkout, pengiriman barang, alur pesanan marketplace, peringkat berbayar/iklan, dan peluncuran nasional sekaligus.

---

## 6. Constraints and Invariants

1. **Aritmetika uang & satuan eksak:** Rupiah (IDR) menggunakan integer eksak (`BigInt`); kuantitas dinormalisasi ke satuan dasar (`g`, `ml`) dengan pembulatan *half-up* per baris. Dilarang memakai *floating point* biner.
2. **Kompatibilitas varian ketat:** hanya bandingkan varian dan satuan dimensi yang setara. Jangan pernah mengonversi liter ke kilogram tanpa faktor spesifik komoditas yang terdokumentasi.
3. **Riwayat *append-only*:** perubahan harga selalu membuat observasi baru; riwayat lama tidak pernah ditimpa.
4. **Pemisahan laporan vs harga terpublikasi:** laporan `PENDING`/`REJECTED` tidak pernah muncul di katalog publik. Observasi pedagang terikat keanggotaan aktif dan audit.
5. **Kejujuran data parsial/kedaluwarsa:** data hilang atau stale ditampilkan eksplisit; dilarang mengarang harga, menyimpulkan stok, atau memeringkat keranjang parsial sebagai opsi termurah.
6. **Transparansi ongkos perjalanan:** ongkos perjalanan harus dimasukkan pengguna atau diberi label estimasi jelas; `null` (tidak diketahui) berbeda dari `Rp0`.
7. **Identitas & otorisasi sisi server:** API menentukan identitas hanya dari token terverifikasi; peran dan kepemilikan diverifikasi dari state database di server.
8. **Privasi & rahasia:** data pribadi dan bukti laporan bersifat privat secara default. Rahasia infrastruktur tidak boleh masuk ke variabel lingkungan frontend (`NEXT_PUBLIC_*`).
9. **Integritas sumber:** data resmi hanya diambil dengan izin dan atribusi jelas; seluruh data simulasi wajib bertanda `SYNTHETIC` dan dipisahkan dari lingkungan non-demo.
10. **Evidence gate:** implementasi tidak dianggap selesai sampai lint, typecheck, unit/integrasi/E2E test, build, dan verifikasi fungsional lolos dengan bukti mentah.

---

## 7. Working Environment & Deployment Target

- Monorepo menggunakan `pnpm@12.10.0` dan `turbo@2.11.17` dengan `apps/web`, `apps/api`, `apps/worker` (cadangan P1) serta enam paket bersama. [Galeri](docs/GALERI.md) dan [hasil QA terbaru](docs/product/QA-2026-12-29.md) mendokumentasikan demo Docker lokal.
- **Standar kode:** TypeScript strict, ESLint, Prettier, Conventional Commits, API terversi `/api/v1`, migrasi SQL terkelola, dan setup lokal deterministik.
- **Target deployment cloud (belum diprovisioning):** Vercel (web), Railway (API/worker), Supabase (PostgreSQL, Auth, Storage privat). Hindari Redis, antrean terdistribusi, PostGIS, atau Kubernetes sebelum terukur kebutuhannya.

---

## 8. Definition of Done & Evidence Gate

Sebuah item kerja dinyatakan selesai hanya apabila kriteria penerimaan terpenuhi, tes unit/integrasi/E2E terkait tersedia, lint/typecheck/build sukses, dampak keamanan serta aksesibilitas ditinjau, dokumentasi diperbarui, dan perintah beserta hasil mentah dicatat. Untuk rilis produksi dibutuhkan tambahan review migrasi, latihan *backup restore*, smoke test, monitoring, dan penanggung jawab rollback. Jika suatu gerbang belum tersedia, tandai **NOT VERIFIED**.

---

## 9. Immediate Priority

Fokus berikutnya bukan ekspansi fitur P1, melainkan menutup gerbang validasi nyata: wawancara 15 sampai 20 pengguna, rekrutmen dan persetujuan 5 sampai 10 pedagang, verifikasi kamus 10 sampai 15 varian komoditas, pemeriksaan izin sumber resmi, serta uji staging Supabase non-demo. Lihat [MASTER_IMPLEMENTATION_PLAN.md](MASTER_IMPLEMENTATION_PLAN.md), [Pilot.md](Pilot.md), [Roadmap.md](Roadmap.md), dan [Backlog.md](Backlog.md).

---

## 10. Change Discipline

Perbarui file ini hanya untuk keputusan jangka panjang yang tahan lama. Perubahan arsitektur atau ruang lingkup memerlukan pembaruan di [ADRs.md](ADRs.md) atau [PRD.md](PRD.md). Pertahankan keterbukaan atas item yang belum terpecahkan, dan selalu sinkronkan konteks ini dengan bukti implementasi terbaru.
