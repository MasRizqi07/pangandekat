# Product UX/UI Design Specification | PanganDekat

[Galeri berdasarkan tugas](docs/GALERI.md) · [Pemeriksaan tampilan](docs/product/QA-2026-12-29.md)

Saat meninjau desain, ikuti satu daftar dari [input jumlah](docs/screenshots/belanja.png) sampai [hasil dengan anggaran](docs/screenshots/anggaran.png). Periksa apakah pengguna bisa menjelaskan selisih harga, data tidak lengkap dan ongkos kosong tanpa bergantung pada warna.

> **Navigasi:** [README](README.md) · [Design System](Design_System.md) · [PRD](PRD.md) · [API](API.md) · [Testing](Testing.md)

**Version:** 1.1.0 | **Updated:** 2026-12-25 | **Status:** Local Web UI Implemented (`apps/web`) · Moderated Usability Validation Pending

> [!NOTE]
> Antarmuka papan harga Surabaya, perencana daftar & anggaran, cetak daftar, tema terang/gelap, dan portal peran telah diimplementasikan di `apps/web/src/components/` (`market.tsx`, `detail.tsx`, `planner.tsx`, `account.tsx`, `guide.tsx`) serta diuji dengan Playwright + `@axe-core/playwright` pada Chromium dan WebKit. Pengujian kegunaan terpandu bersama 8 sampai 10 pengguna nyata (`PD-004`) tetap terbuka.

---

## 1. Design Mission

Membangun pengalaman web yang praktis, tenang, dan dapat dipercaya untuk keputusan belanja bahan pokok harian. Antarmuka harus menampilkan bukti nyata dan pilihan yang langsung dapat ditindaklanjuti tanpa mensyaratkan literasi teknis tinggi, login permanen, atau distraksi visual. PanganDekat bukan terminal perdagangan, bukan checkout marketplace, dan bukan tiruan portal pemerintah.

---

## 2. Interaction Principles

- **Satu aksi utama per layar:** bukti sumber, waktu, dan status kesegaran selalu diletakkan di sebelah setiap harga.
- **Mobile-first tanpa gulir horizontal:** pada lebar 360px (dan uji reflow 320px), perbandingan disajikan dengan kartu terstruktur dan *progressive disclosure*; pada layar lebar memakai baris/kolom sejajar.
- **Penjelajahan publik sebelum permintaan akun:** simpan daftar ke akun, pelaporan, dan portal peran memicu alur masuk hanya ketika benar-benar diperlukan.
- **Bahasa Indonesia yang lugas:** format mata uang (`Rp15.000`), satuan (`g`, `kg`, `ml`, `l`), dan zona waktu `Asia/Jakarta` (WIB). Galat teknis diterjemahkan menjadi pesan yang dapat ditindaklanjuti tanpa membocorkan detail internal.
- **Tanpa lencana "termurah" yang menyesatkan:** hanya opsi keranjang lengkap dan segar yang diperingkat; dasar perbandingan serta ketiadaan ongkos perjalanan selalu dijelaskan.
- **Peta bersifat opsional (P1):** penjelajahan berbasis daftar tetap berjalan lancar pada jaringan lambat dan tanpa izin lokasi.
- **Kejujuran terhadap keterbatasan:** jangan pernah mengesankan stok tersedia, pengesahan resmi toko, atau jaminan penghematan.

---

## 3. Information Architecture

| Kelompok | Rute | Peran / Akses |
|---|---|---|
| **Publik** | `/`, `/harga`, `/harga/[variant]`, `/belanja`, `/bandingkan`, `/pedagang/[merchant]`, `/tentang-data`, `/privasi`, `/bantuan` | Semua pengunjung (tanpa login) |
| **Akun** | `/masuk`, `/akun`, `/akun/daftar-belanja`, `/akun/laporan` | Pengguna terautentikasi |
| **Pedagang** | `/merchant`, `/merchant/harga`, `/merchant/riwayat` | Anggota toko aktif (ruang lingkup dicek server) |
| **Moderasi & Admin** | `/admin`, `/admin/laporan`, `/admin/katalog`, `/admin/pedagang` | Moderator / Admin (ruang lingkup dicek server) |

> [!TIP]
> Pada implementasi Next.js saat ini, seluruh rute aplikasi ditangani melalui catch-all App Router (`apps/web/src/app/[[...path]]/page.tsx` dan `client.tsx`) dengan guard navigasi sisi UI untuk pengalaman pengguna, sementara seluruh hak akses tetap ditegakkan secara mutlak oleh NestJS API.

Navigasi konsumen seluler menggunakan 4 tab utama (**Beranda**, **Harga**, **Belanja**, **Akun**). Header desktop memuat merek, **Harga**, **Belanja**, pemilih wilayah, pengalih tema terang/gelap, dan akun. Portal pedagang dan admin menggunakan workspace terpisah sehingga kontrol administratif tidak mengganggu konsumen.

---

## 4. User Flows

```mermaid
flowchart TD
    F1["F1: Cari Harga\nPilih Wilayah -> Filter Varian -> Lihat Sumber/Waktu/Riwayat"] --> F2["F2: Bandingkan Keranjang\nAtur Jumlah (g/ml) & Anggaran -> Opsi Lengkap vs Parsial"]
    F2 --> F2B["Cetak Daftar Belanja (Tanpa Login)"]
    F2 --> F3["F3: Simpan atau Lapor\nMasuk Akun -> Simpan Daftar / Kirim Laporan PENDING"]
    F3 --> F5["F5: Moderasi\nAntrean PENDING -> Approve / Reject + Alasan -> Publikasi Atomik"]
    M0["F4: Portal Pedagang\nMasuk -> Pilih Toko Aktif -> Input Harga -> Observasi Append-Only"] --> F1
```

### Rincian Alur Kritis

- **F1. Find a price:** Pilih wilayah secara manual -> cari/filter komoditas -> pilih varian persis -> lihat daftar harga dengan sumber, waktu, dan status segar/lama -> buka detail riwayat 30 hari -> tambahkan ke daftar. Wilayah tanpa cakupan menampilkan pemberitahuan eksplisit.
- **F2. Compare basket:** Tambah varian dan kuantitas (>0) -> atur anggaran dan ongkos perjalanan opsional per toko -> sistem memisahkan grup **Lengkap** dan **Parsial** -> pengguna memeriksa rincian item dan mengubah basis peringkat (harga barang saja vs total termasuk ongkos). Tidak ada substitusi item diam-diam.
- **F3. Save or contribute:** Tamu menekan simpan/lapor -> penjelasan tujuan masuk -> autentikasi -> kembali ke aksi tujuan -> simpan daftar atau kirim laporan harga dengan idempotensi formulir.
- **F4. Merchant:** Masuk -> cakupan otomatis pada toko berkeanggotaan aktif di wilayah terpilih -> pilih varian, paket, satuan, IDR, dan waktu observasi -> simpan sebagai observasi baru *append-only* + audit.
- **F5. Moderation:** Buka antrean `PENDING` -> tinjau detail laporan dan riwayat -> setujui atau tolak dengan alasan wajib -> transaksi atomik. Pembuat laporan tidak dapat menyetujui laporannya sendiri; keputusan bersamaan mengembalikan konflik agar moderator memuat ulang status terbaru.

---

## 5. Screen Specification

| Layar | Tujuan Pengguna | Konten Wajib | Aksi Utama |
|---|---|---|---|
| **Home / Papan Harga** | Mulai eksplorasi | Pemilih wilayah, pengalih tema, pencarian, filter satuan/kebaruan, kartu komoditas dengan sumber & waktu, catatan simulasi/cakupan | Cari / tambah ke daftar |
| **Commodity Detail** | Memahami bukti harga | Varian persis, perbandingan per toko, riwayat 30 hari, filter toko, input jumlah gram/ml khusus, status data hilang | Tambah ke belanja |
| **Merchant Profile** | Menilai satu gerai | Nama pedagang publik berizin, wilayah, daftar harga terbaru, waktu pembaruan | Lihat harga |
| **Shopping Planner** | Menyusun keranjang | Daftar item, ubah gram/ml, batas anggaran opsional, estimasi otomatis, cetak daftar, hapus/kosongkan | Bandingkan / Cetak |
| **Comparison** | Memilih tempat belanja | Grup lengkap vs parsial, dasar perhitungan, sumber/kesegaran, rincian per item, kolom ongkos perjalanan per toko | Lihat rincian / ubah daftar |
| **Account** | Mengelola aset pribadi | Daftar belanja tersimpan (simpan/ubah/pulihkan/arsipkan), status laporan pribadi, permintaan privasi | Kelola daftar / lapor |
| **Merchant Workspace** | Memperbarui harga toko | Cakupan toko sesuai wilayah aktif, formulir observasi baru, riwayat pembaruan toko sendiri | Perbarui harga |
| **Moderation & Admin** | Menjaga kualitas data | Antrean laporan, alasan keputusan, penarikan harga (*withdraw*), katalog/wilayah/toko/keanggotaan, audit log | Setujui / Tolak / Tarik |
| **About Data / Privacy / Help** | Memahami aturan & batas | Penjelasan sumber, normalisasi, jendela 48 jam, keterbatasan estimasi, hak privasi | Laporkan kendala |

---

## 6. Representative Responsive Layouts

### Mobile Home & Comparison

```text
[PanganDekat] [Surabaya v] [Tema]
Cari kebutuhan pokok...
[Filter: Semua | Segar | Urutkan]
---------------------------------
Beras Medium · 1 kg
Rp14.500 · Pasar Pucang · Segar
[+ 1 kg ke daftar]  [Riwayat]
---------------------------------
[Beranda] [Harga] [Belanja] [Akun]
```

```text
Daftar belanja (2 item) · Anggaran: Rp100.000
Basis: Total barang (atau + ongkos)

LENGKAP · 2 pilihan
[Pasar Pucang | Rp56.500 | 2/2 | Sisa Rp43.500]
  └ Rincian item, sumber, waktu observasi

TIDAK LENGKAP · 1 pilihan (tidak diperingkat)
[Toko Makmur | 1/2 | 1 item tidak tersedia/lama]
```

### Desktop Comparison

```text
[Header: PanganDekat | Harga | Belanja | Wilayah | Tema | Akun]
[Ringkasan Keranjang + Input Anggaran + Tombol Cetak Daftar]
+--------------+-----------+-----------+---------+---------+-----------+
| Pedagang     | Cakupan   | Barang    | Ongkos  | Total   | Status    |
+--------------+-----------+-----------+---------+---------+-----------+
| Pasar Pucang | 2/2       | Rp56.500  | Rp0     | Rp56.500| Lengkap   |
+--------------+-----------+-----------+---------+---------+-----------+
[Bagian Terpisah: Opsi Tidak Lengkap + Penjelasan Item Hilang/Lama]
```

---

## 7. Component & State Contract

- **Search & Filter:** pencarian dengan label aksesibel, kontrol keyboard, dan pemisahan tegas antara *loading*, *empty*, dan *error*.
- **PriceCard:** menampilkan varian, paket/satuan, harga terformat, waktu observasi, sumber, status kesegaran, dan nama toko. Badge `STALE` selalu menyampaikan makna pengecualian dari peringkat terkini.
- **PriceHistory:** daftar/tampilan kronologis yang dapat dibaca pembaca layar dan keyboard; celah hari tidak diinterpolasi.
- **BasketItem & Planner:** input jumlah tervalidasi (`>0`), kalkulasi ulang estimasi setelah jeda input, dukungan cetak daftar (*print stylesheet*), serta fungsi kosongan eksplisit.
- **ComparisonCard:** pembilang/penyebut cakupan, estimasi barang (`null` bila parsial), ongkos perjalanan (`null` bila kosong vs `0`), total bila lengkap dan ongkos diketahui, serta rincian per baris.
- **StatusBadge:** `PENDING`, `APPROVED`, `REJECTED`, `WITHDRAWN`, `FRESH`, `STALE` selalu menggunakan teks eksplisit, tidak mengandalkan warna saja.
- **Error & Retry States:** galat jaringan menyediakan aksi muat ulang (*retry*), dan peramban yang memblokir penyimpanan lokal tetap bisa membaca katalog publik.

---

## 8. Copy and Error States (Indonesian UI)

| Skenario | Salinan Standar UI |
|---|---|
| **Tidak ada cakupan aktif** | "Belum ada data terkini untuk wilayah ini. Pilih wilayah lain atau kembali nanti." |
| **Observasi kedaluwarsa** | "Terakhir diperbarui [waktu]. Harga ini tidak digunakan dalam rekomendasi terkini." |
| **Keranjang parsial** | "[x] dari [y] barang memiliki harga terkini. Total belanja lengkap belum dapat dihitung." |
| **Ongkos tidak diisi** | "Biaya perjalanan belum dimasukkan." |
| **Laporan terkirim** | "Laporan dikirim. Harga belum dipublikasikan hingga diperiksa." |
| **Izin lokasi ditolak** | "Pilih wilayah secara manual untuk melanjutkan." |
| **Validasi jumlah** | "Masukkan jumlah lebih dari nol dengan satuan yang sesuai." |
| **Konflik moderasi** | "Laporan ini telah diproses. Muat ulang status terbaru." |
| **Galat server** | "Data belum berhasil dimuat. Coba lagi." |

Hindari klaim absolut seperti "termurah", "pasti tersedia", atau "harga resmi toko". Gunakan rumusan yang jujur seperti **"Estimasi terendah di antara pilihan lengkap yang tersedia"**.

---

## 9. Accessibility & Device Acceptance

- Landmark semantik (`header`, `nav`, `main`), hierarki heading teratur, fokus keyboard terlihat jelas, dukungan `prefers-reduced-motion`, target sentuh minimal `44px`, zoom 200%, dan reflow 320px.
- Pengujian viewport mencakup ponsel (`360x800`, `390x844`), tablet (`768x1024`), dan desktop (`1280x800`, `1366x768`, `1920x1080`), navigasi keyboard-only, serta pemindaian `@axe-core/playwright`.
- Pengujian perangkat fisik nyata dan *screen reader* manual tetap diperlukan sebelum pilot (`PD-027`).

---

## 10. Design Validation Gate

Gunakan antarmuka lokal yang sudah berjalan untuk sesi tugas tanpa petunjuk bersama 8 sampai 10 calon pengguna (`PD-004`). Amati keberhasilan tugas, waktu penyelesaian, dan pemahaman pengguna terhadap data kedaluwarsa, opsi parsial, serta pengaruh ongkos perjalanan sebelum mengunci perubahan desain besar.
