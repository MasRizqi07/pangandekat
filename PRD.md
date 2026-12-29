# Product Requirements Document (PRD) | PanganDekat

[Contoh alur pembeli](docs/GALERI.md#menghitung-satu-daftar) memperlihatkan tiga bahan, dua toko dalam anggaran dan satu toko di atas batas. Data parsial tetap terlihat ketika pembeli menyaring peringkat.

> **Navigasi:** [README](README.md) · [Context](Context.md) · [Research](Research.md) · [Design](Design.md) · [Backlog](Backlog.md) · [Testing](Testing.md)

**Version:** 1.1.0 | **Owner:** Rizqi | **Updated:** 2026-12-25 | **Status:** Approved Concept · Local MVP Slice Built · User & Field Validation Pending

> [!NOTE]
> Kebutuhan P0 (`FR-01` sampai `FR-16`) telah memiliki implementasi vertikal lokal dengan data sintetis (kecuali unggah bukti opsional yang sengaja dinonaktifkan sesuai `PD-026` dan autentikasi OTP live provider yang belum diuji). Validasi lapangan dan persetujuan pilot tetap terbuka.

---

## 1. Executive Summary

PanganDekat mengurangi hambatan informasi saat masyarakat merencanakan belanja kebutuhan pokok sehari-hari. Platform ini menyajikan observasi harga terbaru yang jelas sumber dan waktunya, membandingkan total keranjang belanja setara antar pedagang lokal, dan membantu pengguna mencocokkan rencana belanja dengan batas anggaran. Rilis pilot berfokus membuktikan manfaat nyata di satu kawasan Surabaya sebelum ekspansi geografis apa pun.

---

## 2. Problem Statement and Objective

- **Bukti makro terverifikasi:** pengeluaran kelompok makanan di Indonesia tercatat Rp825.308 per kapita per bulan pada publikasi Statistik Makro Sektor Pertanian 2026 (sekitar 49,8% dari total pengeluaran konsumsi dalam klasifikasi tersebut), harga pangan lokal fluktuatif, dan portal referensi resmi telah tersedia (rincian dan batas interpretasi lihat [Research.md](Research.md)).
- **Hipotesis masalah:** konsumen kesulitan menerjemahkan informasi harga agregat menjadi estimasi total belanja yang setara di tingkat pedagang lokal karena data tersebar, usang, atau berbeda satuan. Frekuensi masalah, solusi alternatif saat ini, serta kemauan kontribusi harus dibuktikan di lapangan.

**North-Star Outcome:** perbandingan keranjang lengkap yang berguna dan dapat dipercaya oleh pengguna yang sedang merencanakan belanja nyata.

### Success Criteria (Target Pilot, Bukan Hasil Teramati)

| Dimensi | Target Pilot |
|---|---|
| **Skala pilot** | 5 sampai 10 pedagang berizin, 30 sampai 50 pengguna terundang, 10 sampai 15 varian komoditas |
| **Cakupan perbandingan** | Minimal 70% permintaan perbandingan valid memiliki sedikitnya 1 opsi pedagang lengkap dan terkini |
| **Kesegaran harga** | Mayoritas observasi aktif diperbarui dalam jendela <=48 jam (dipantau per komoditas dan sumber) |
| **Retensi pengguna** | Minimal 30 pengguna pilot; ukur kunjungan ulang mingguan dan perbandingan berulang tanpa mengklaim konversi |
| **Kualitas teknis** | Alur kritis lolos E2E, nol isu keamanan kritis terbuka, restore drill terverifikasi, p95 baca publik <700 ms pada profil beban pilot |
| **Akurasi estimasi** | Ukur selisih estimasi vs harga beli aktual atas persetujuan peserta; tetapkan toleransi sesudah baseline tersedia |

---

## 3. Personas and Jobs-to-be-Done

| Persona | Tugas Utama (Job) | Konteks & Kendala |
|---|---|---|
| **Household shopper** | Mengestimasi total belanja mingguan lintas kebutuhan | Waktu dan anggaran terbatas; sering memprioritaskan pasar dekat rumah |
| **Student** | Menyusun belanja pokok sesuai uang saku tetap | Ponsel spesifikasi menengah/rendah, jaringan tak selalu stabil, keranjang kecil |
| **Worker** | Menemukan opsi tempat belanja paling masuk akal secara cepat | Waktu dan ongkos perjalanan berpengaruh; sering belanja sepulang kerja |
| **Merchant operator** | Mempublikasikan harga terkini secara akurat | Waktu operasional padat; alur pembaruan harus ringkas |
| **Moderator** | Meninjau laporan komunitas dan menyelesaikan sengketa | Membutuhkan bukti jelas, riwayat harga sebelumnya, dan jejak audit |

Segmen awal utama adalah mahasiswa dan rumah tangga; segmen sekunder adalah pedagang kontributor. Analitik pemerintah dan API publik bukan target akuisisi awal.

---

## 4. Product Scope and Non-Goals

| Prioritas | Ruang Lingkup |
|---|---|
| **P0 Must Have** | Eksplorasi harga/katalog publik, pemilihan wilayah, perbandingan keranjang, perencana daftar & anggaran, laporan terautentikasi, portal pedagang, moderasi atomik, keamanan dan operasi inti |
| **P1 Should Have** | Peta dan jarak kasar, notifikasi opt-in, favorit, daftar berulang, peningkatan bukti verifikasi, mode baca publik offline, pencarian lanjutan |
| **P2 Could Have** | Bantuan OCR bukti teredaksi, deteksi anomali statistik, eksperimen tren dan rekomendasi yang dapat dijelaskan |
| **P3 Future** | Multi-kota, analitik agregat B2B opt-in, API mitra berizin |
| **Excluded (Non-Goals)** | Checkout/pembayaran, kurir/pengiriman, pesanan marketplace, nasihat investasi, jaminan stok/penghematan, scraping otomatis tanpa izin |

---

## 5. User Journeys

```mermaid
flowchart LR
    subgraph Consumer["Alur Konsumen (Tamu -> Akun)"]
        direction LR
        C1["Pilih Wilayah Manual"] --> C2["Cari Varian Komoditas"]
        C2 --> C3["Cek Sumber, Waktu & Riwayat"]
        C3 --> C4["Tambah ke Daftar & Atur Anggaran"]
        C4 --> C5["Bandingkan Lengkap vs Parsial"]
        C5 --> C6["Cetak / Simpan Daftar / Lapor Harga"]
    end
```

```mermaid
flowchart LR
    subgraph Merchant["Alur Pedagang"]
        direction LR
        M1["Masuk Akun"] --> M2["Verifikasi Keanggotaan Toko Aktif"]
        M2 --> M3["Input Varian, Satuan, IDR & Waktu"]
        M3 --> M4["Append Observasi Baru + Audit"]
    end

    subgraph Moderator["Alur Moderator"]
        direction LR
        R1["Buka Antrean PENDING"] --> R2["Cek Sumber, Waktu & Histori"]
        R2 --> R3["Approve / Reject + Alasan"]
        R3 --> R4["Publikasi Atomik + Jejak Audit"]
    end
```

---

## 6. Functional Requirements

| ID | Priority | Requirement | Acceptance Criterion |
|---|---|---|---|
| `FR-01` | P0 | Katalog publik dan varian | Tamu dapat menjelajah/mencari/menyaring; label varian dan satuan tidak ambigu; status kosong jelas jika tidak cocok |
| `FR-02` | P0 | Pemilihan lokasi | Pengguna memilih wilayah didukung tanpa izin lokasi; wilayah belum didukung menampilkan informasi cakupan |
| `FR-03` | P0 | Daftar harga | Hanya data terpublikasi yang memenuhi syarat tampil; pedagang/sumber, waktu observasi, satuan, varian, dan kesegaran terlihat |
| `FR-04` | P0 | Detail dan riwayat harga | Menampilkan observasi kronologis dan celah data tanpa interpolasi fiktif; membedakan referensi wilayah dari data pedagang |
| `FR-05` | P0 | Keranjang tamu | Tambah/ubah/hapus jumlah barang; validasi >0 dan satuan valid; bertahan saat refresh di perangkat tanpa menyimpan data sensitif |
| `FR-06` | P0 | Daftar tersimpan terautentikasi | Pengguna masuk dapat menyimpan/membaca/mengubah/mengarsipkan daftar sendiri; akses ke ID daftar milik orang lain ditolak |
| `FR-07` | P0 | Perbandingan keranjang | Membandingkan varian setara dengan uang integer eksak; memisahkan opsi lengkap vs parsial; hanya opsi lengkap yang diperingkat |
| `FR-08` | P0 | Anggaran belanja | Menerima batas anggaran positif; menampilkan estimasi, sisa atau kekurangan; ongkos perjalanan hanya dihitung jika diisi dan berlabel; tanpa data perbankan |
| `FR-09` | P0 | Akun pengguna | Masuk/keluar, penanganan kedaluwarsa token, dan pemulihan terdukung; penjelajahan publik tetap bebas login |
| `FR-10` | P0 | Laporan harga komunitas | Akun terverifikasi mengirim pedagang, varian, satuan, waktu observasi, dan harga; status awal `PENDING`; bukti opsional sesuai kebijakan |
| `FR-11` | P0 | Keanggotaan pedagang | Admin menetapkan/mencabut keanggotaan aktif; pedagang hanya mengubah toko miliknya; ditegakkan di server |
| `FR-12` | P0 | Pembaruan harga pedagang | Pedagang berwenang menambah observasi baru tanpa menimpa riwayat sebelumnya; tervalidasi dan tercatat di audit |
| `FR-13` | P0 | Moderasi laporan | Moderator menyetujui/menolak laporan `PENDING` dengan alasan wajib; persetujuan ganda mustahil; persetujuan menerbitkan observasi secara atomik |
| `FR-14` | P0 | Admin katalog & wilayah | Admin mengelola metadata yang diizinkan dengan audit; referensi varian historis tetap terjaga |
| `FR-15` | P0 | Kontrol privasi pengguna | Pemberitahuan privasi dan permintaan akses/koreksi/penghapusan tersedia; data pribadi dan bukti tidak pernah publik |
| `FR-16` | P0 | Penanganan status & galat | Status *loading*, *offline*, *empty*, *partial*, *stale*, *unauthorized*, dan gagal layanan dibedakan secara jelas dan actionable |
| `FR-17` | P1 | Peta & kedekatan | Izin lokasi opsional atau pencarian manual; alternatif daftar tetap utama; ongkos perjalanan tidak dikarang |
| `FR-18` | P1 | Notifikasi | Peringatan opt-in dengan opsi berhenti berlangganan; tidak ada notifikasi dari data tak terverifikasi |
| `FR-19` | P1 | Daftar berulang & favorit | Pengguna terautentikasi mengelola favorit dan duplikasi daftar sendiri secara aman |
| `FR-20` | P1 | Mode baca publik offline | Data publik terakhir bertanda stale/offline; tidak ada API privat yang di-cache; pengiriman menunggu koneksi |
| `FR-21` | P2 | Bantuan OCR & anomali | Hasil ekstraksi wajib ditinjau pengguna/moderator sebelum publikasi; akurasi dipantau |
| `FR-22` | P2 | Tren & rekomendasi | Menjelaskan bukti, kelengkapan, dan kesegaran; tanpa prediksi harga atau jaminan penghematan tanpa dasar |

---

## 7. Business Rules

1. Harga disimpan sebagai integer IDR untuk kuantitas paket eksplisit dan dinormalisasi ke satuan dasar kanonik (`g`/`ml`). Dilarang membandingkan merek, mutu, atau satuan yang tidak kompatibel.
2. Observasi terpublikasi bersifat *append-only*, kecuali status penarikan (`withdrawn`) dengan alasan dan kebijakan retensi.
3. Batas kesegaran dapat dikonfigurasi per kategori/sumber dengan baseline pilot **48 jam inklusif**. Data kedaluwarsa boleh tampil di riwayat, tetapi dikecualikan dari peringkat terkini.
4. Kekurangan satu item saja menjadikan opsi pedagang berstatus **parsial** (`goodsEstimateIdr: null`) dan tidak diperingkat bersama keranjang lengkap.
5. Data referensi wilayah tidak pernah ditampilkan sebagai penawaran toko. Tidak ada jaminan ketersediaan stok.
6. Laporan `PENDING` dan `REJECTED` bersifat privat bagi pelapor, moderator, dan operator berwenang. Bukti lampiran bersifat privat.
7. Label "terverifikasi" hanya boleh dipakai jika verifikasi identitas benar-benar dilakukan; label sumber tetap terpisah.
8. Koreksi dilakukan lewat observasi pengganti baru atau penarikan dengan alasan dan jejak audit.
9. Ongkos perjalanan yang kosong (`null`) harus dibedakan secara tegas dari ongkos bernilai nol (`Rp0`).

---

## 8. Non-Functional Requirements

| ID | Area | Persyaratan & Cara Pengukuran |
|---|---|---|
| `NFR-01` | Performance | p95 baca API publik <700 ms pada benchmark beban pilot (20 klien serentak, dataset realistis, laporkan kondisi aktual) |
| `NFR-02` | Web UX | Target seluler LCP <=2,5 dtk, INP <=200 ms, CLS <=0,1; pisahkan pengukuran lab dari pengukuran lapangan |
| `NFR-03` | Availability | SLO ketersediaan bulanan 99,5% pasca-peluncuran dengan periode observasi dilaporkan jujur |
| `NFR-04` | Accessibility | Target WCAG 2.2 AA: navigasi keyboard, kontras, asosiasi galat formulir, *reduced motion*; uji otomatis + manual |
| `NFR-05` | Compatibility | Browser modern (Chrome/Edge/Firefox/Safari) di ponsel dan desktop dengan tata letak responsif |
| `NFR-06` | Data integrity | Transaksi atomik, *unique constraints*, idempotensi, satuan ternormalisasi, nol publikasi parsial saat rollback |
| `NFR-07` | Security | Identitas terverifikasi, *deny-by-default*, batas laju/ukuran, privasi, tanpa rahasia di klien, gerbang nol temuan kritis |
| `NFR-08` | Recoverability | Target awal RPO <=24 jam, RTO <=4 jam; latihan restore sebelum pilot dengan waktu pemulihan terukur |
| `NFR-09` | Maintainability | TypeScript strict, kontrak modular terdokumentasi, migrasi deterministik, review dan evidence gate |
| `NFR-10` | Observability | Request ID, log terstruktur teredaksi, pemantauan galat, metrik kesegaran/cakupan, dan runbook |

---

## 9. Privacy-Minimized Product Analytics

Catat event tingkat wilayah kasar/anonim: `price_search`, `commodity_view`, `basket_created`, `comparison_requested`, `comparison_complete`, `comparison_partial`, `report_submitted`, `report_resolved`, `merchant_price_published`. Dilarang merekam nama pengguna, koordinat presisi, isi keranjang mentah, atau bukti lampiran di analitik/log.

**Rumus KPI inti:**
- **Comparison Coverage** = permintaan perbandingan valid dengan >=1 opsi lengkap / total permintaan perbandingan valid.
- **Price Freshness** = observasi eligible dalam jendela 48 jam / total observasi eligible dalam katalog pantauan.
- **Repeat Use** = pengguna pilot yang kembali pada minggu terukur berikutnya / total pengguna eligible.
- **Evidence-Based Benefit** = perbandingan estimasi vs struk nyata berizin, bukan klaim pemasaran.

---

## 10. Acceptance, Release Process & Open Gates

P0 baru dinyatakan diterima penuh setelah alur tamu dan terautentikasi berjalan end-to-end, isolasi moderasi dan akurasi perbandingan lolos pengujian, pemeriksaan keamanan bersih, staging mendukung pemulihan, dan rencana pilot siap dijalankan.

### Pertanyaan Terbuka (Wajib Dijawab Lewat Riset Lapangan)

1. Apakah pengguna saat ini membandingkan lebih dari satu pedagang? Seberapa sering?
2. Varian komoditas apa saja yang paling bermakna dan setara secara lokal? Berapa interval pembaruan yang realistis?
3. Apakah pedagang sanggup memperbarui harga mandiri, atau diperlukan pendampingan survei lapangan?
4. Sumber data resmi mana yang secara sah mengizinkan pemakaian ulang pada granularitas yang dibutuhkan?
5. Berapa selisih estimasi dan tingkat cakupan keranjang yang masih dianggap berguna oleh pengguna?
6. Apakah operasional akuisisi dan pembaruan pedagang berkelanjutan untuk mendasari ekspansi?
