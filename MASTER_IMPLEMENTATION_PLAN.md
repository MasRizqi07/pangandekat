# PanganDekat · Dari demo lokal ke pilot Surabaya

22 Desember 2026 · Phase 1 disetujui Rizqi · bukti awal sebelum perubahan · Basis main `5d7094455d94eebeb9dbb54e81e2bd678192db6d`

Rizqi memilih PanganDekat sebagai fokus utama. Tujuan pertama adalah mengetahui apakah warga dapat memilih tempat belanja berdasarkan harga yang setara dan cukup baru, serta apakah pedagang mampu memperbaruinya. Keputusan pilot dan rilis masih terbuka. [Backlog](Backlog.md) tetap menjadi daftar pekerjaan, [Pilot](Pilot.md) menjadi acuan pengukuran.

## 1. Bukti awal dan batas pemeriksaan

| Pemeriksaan | Hasil yang dapat diulang |
|---|---|
| Git sebelum dokumen ini | main dan referensi lokal origin/main menunjuk SHA di atas. Working tree bersih. Pernyataan “documentation only” di AGENTS.md tertinggal dari implementasi. |
| Lokal Windows, Node 26.12.1, pnpm 12.8.1 | pnpm check:workspace (8 paket, 18 dokumen terdaftar, 25 tautan), test (3/3), lint, format:check, typecheck masing-masing exit 0. Pemeriksaan dokumen bawaan memakai daftar tetap. |
| [CI push](https://github.com/MasRizqi07/pangandekat/actions/runs/50860362181) | Job check sukses pada SHA di atas. Node 24, PostgreSQL 18, build, migrasi dan seed demo, integrasi dan Chromium. WebKit hanya memiliki bukti lokal sesi sebelumnya. |
| Kode dan uji kecil | [Mesin perbandingan](apps/api/src/modules/shopping/compare.ts) memisahkan data parsial. Dua toko dengan barang Rp10.000, anggaran Rp11.000, mode total. Ongkos Rp0 menghasilkan sisa Rp1.000. Ongkos kosong menghasilkan basis dan sisa null. [UI](apps/web/src/components/planner.tsx) memberi label belum dapat diurutkan. Tambahkan regresi permanen. |
| Risiko skala | [API publik](apps/api/src/public.ts) membaca seluruh hasil sebelum [memotong halaman](apps/api/src/common/http.ts). Ukur biaya pada data pilot dengan riwayat sebelum mengubah kueri. |
| Belum terbukti | Wawancara, izin sumber, kemampuan memperbarui harga, penerimaan desain, Supabase non-demo, staging, pemulihan lingkungan target dan produksi. |

## 2. Iterasi pertama yang diusulkan

Jalankan A dan B dalam periode yang sama. A memerlukan partisipasi sukarela. B dapat dikerjakan sepenuhnya dengan data sintetis. Jangan memasukkan data kontak atau bukti pribadi ke Git.

### A. Validasi kebutuhan dan pasokan data · PD-001–003

1. Rizqi memilih calon responden dan mengatur persetujuan. Ikuti [panduan riset](Research.md). Tanyakan belanja terakhir, pilihan toko, cara membandingkan, selisih yang mengubah keputusan dan alasan mengabaikan aplikasi. Catat 15–20 wawancara anonim termasuk jawaban negatif.
2. Petakan 5–10 calon pedagang. Catat kode toko, izin publikasi, varian dan satuan, penanggung jawab pembaruan, frekuensi, waktu kerja, mekanisme koreksi serta pencabutan. Pisahkan izin tertunda dari izin yang sudah diberikan. Ambil sampel lintas hari hanya setelah diizinkan.
3. Bandingkan cara yang dipakai sekarang dengan prototipe. Buat keputusan lanjut, revisi atau berhenti berdasarkan masalah berulang dan sumber lokal yang bisa dipertahankan. Bila cakupan rendah, perkecil jenis barang atau wilayah. Jangan menampilkan harga sintetis sebagai bukti lapangan.

### B. Satu alur belanja yang dapat diuji · PD-004, 012–017, 027, 030

Mulai dari [tes unit](apps/api/test/compare.test.ts), [integrasi](apps/api/test/api.test.mjs) dan [browser](tests/e2e/site.spec.ts). Tambahkan kasus yang belum tercakup. Ubah implementasi hanya jika ditemukan selisih dengan [kontrak API](API.md) atau [PRD](PRD.md).

| Skenario | Hasil yang harus terlihat |
|---|---|
| Tamu mencari dua bahan, mengubah jumlah dan anggaran | Varian, satuan, sumber dan waktu jelas. Pembulatan rupiah per baris konsisten. Sisa atau kekurangan sesuai dasar perhitungan. |
| Toko murah kehilangan satu harga, harga berusia 48 jam, lalu 48 jam + 1 ms | Batas tepat masih berlaku. Setelah batas, harga dikecualikan. Toko parsial tidak dinyatakan termurah. Gunakan waktu tetap pada unit test. |
| Ongkos kosong, nol, positif dan hasil seri | Peringkat total hanya untuk ongkos diketahui. Bedakan nol dari kosong. Perubahan urutan dan sisa anggaran konsisten. Seri stabil. |
| Harga ditarik atau sumber hanya berupa rata-rata wilayah | Harga yang ditarik tidak muncul sebagai harga aktif. Data acuan tidak dipakai sebagai penawaran toko. Verifikasi riwayat dan jejak audit. |
| Koneksi lambat, ganti wilayah, hasil kosong | Respons lama tidak menimpa wilayah baru. Ada pesan dan aksi pemulihan. Uji keyboard, layar ponsel, Chromium dan WebKit dengan label simulasi terlihat. |

Gunakan prototipe untuk tugas tanpa petunjuk. Minta peserta menjelaskan pilihan, data yang hilang dan pengaruh ongkos. Catat keberhasilan, waktu, kebingungan dan kesalahan sebelum mengubah [desain](Design.md). PD-004 tetap terbuka sampai PD-003 dan observasi pengguna tersedia.

## 3. Tahap berikut dan syarat masuk

| Tahap | Pekerjaan dan lokasi | Bukti untuk lanjut |
|---|---|---|
| Kebijakan data · PD-005–008, 010–012, 028 | Setelah A, tetapkan kamus 10–15 varian, konversi, aturan sumber dan masa berlaku. Saat ini 48 jam ditulis langsung di compare.ts dan public.ts. Tinjau [data](Data_Engineering.md), [schema](apps/api/prisma/schema.prisma), ADR dan kontrak sebelum migrasi. | Contoh disetujui, uji deduplikasi, harga seri, masa berlaku, koreksi dan penarikan. Uji instalasi dan migrasi DB terisolasi. |
| Identitas dan kontribusi · PD-018–026, 029–030 | Verifikasi OTP Supabase non-demo, session.ts, private.ts dan account.tsx di lingkungan yang diizinkan. Uji akses daftar sendiri, pencabutan anggota, laporan berulang, dua moderator, penolakan dan audit. Unggah bukti tetap mati. | Akses lintas akun ditolak, satu publikasi untuk persetujuan bersamaan, mode demo nonaktif, log tanpa data pribadi. Tinjau [Security](Security.md). |
| Staging dan pemulihan · PD-009, 031–032 | Ulang CI pada SHA kandidat. Ukur kueri dan penggunaan memori untuk beberapa halaman. Bila perlu, batasi pembacaan di DB dengan urutan stabil dan uji tanpa duplikasi. Terapkan [Testing](Testing.md) dan [DevOps](DevOps.md). | 20 sesi bersamaan, p95 baca publik <700 ms, perbandingan diukur terpisah. Catat galat, p99, volume, durasi dan koneksi. Uji restore terisolasi, target RPO ≤24 jam dan RTO ≤4 jam. Tidak ada insiden kritis terbuka. Persetujuan pemilik sebelum pilot. |
| Pilot dan keputusan · PD-033–034 | Satu kawasan Surabaya yang dipilih setelah riset, 5–10 toko berizin, 30–50 undangan, dua minggu setelah kesiapan staging. Pantau keluhan, pembaruan, kualitas dan biaya kerja setiap hari. | Laporkan pembilang, penyebut, ukuran sampel, penggunaan kembali minggu kedua, selisih harga bila disetujui, dan keputusan lanjut, revisi atau berhenti. |

**Cakupan perbandingan** = jumlah permintaan valid dengan minimal satu opsi lengkap dan terkini dibagi semua permintaan perbandingan valid pilot. Target ≥70%. Sertakan permintaan tanpa hasil dalam penyebut. Pisahkan pengujian dan data sintetis. Jika penyebut nol, hasil belum dapat dinilai. Ukur juga proporsi harga terbaru yang berusia ≤48 jam. Cakupan harga tidak menjamin stok.

## 4. Eksekusi dan pemulihan

- Iterasi B tidak memerlukan migrasi. Pertahankan arsitektur Next.js, NestJS dan PostgreSQL. Tunda perluasan wilayah, transaksi pembayaran, AI dan layanan terpisah.
- Catat SHA, versi alat, perintah, exit code dan log yang disamarkan per perubahan. Ikuti [README](README.md) untuk build dan pengujian dengan database demo terisolasi. Jangan menjalankan seed pada database bersama.
- Jika hasil perbandingan salah, hentikan publikasi versi tersebut, pertahankan tes reproduksi dan kembalikan versi aplikasi terakhir yang telah diverifikasi kompatibel. Untuk perubahan skema berikutnya, uji migrasi dan pemulihan terpisah sebelum promosi. Pertahankan observasi serta audit.
- Akses data riil, biaya layanan, perubahan arsitektur besar dan migrasi produksi memerlukan persetujuan sesuai [AGENTS](AGENTS.md). Belum ada pengiriman undangan atau deployment dalam tahap perencanaan ini.
