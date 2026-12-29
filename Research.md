# Research and Problem Evidence | PanganDekat

Untuk uji pemahaman, gunakan [contoh ongkos](docs/GALERI.md#belanja-di-ponsel). Tanyakan toko mana yang bisa dibandingkan jika satu ongkos belum diketahui. Catat alasan peserta sebelum menjelaskan arti kolom kosong. Contoh ini belum diuji pada pengguna lapangan.

> **Navigasi:** [README](README.md) · [Context](Context.md) · [PRD](PRD.md) · [Pilot](Pilot.md) · [Backlog](Backlog.md)

**Version:** 1.0.1 | **Updated:** 2026-12-25 | **Status:** Desk Research Verified · Primary Field Validation Not Yet Performed

> [!WARNING]
> Dokumen ini memisahkan secara tegas antara **bukti riset pustaka publik** dan **hipotesis produk yang belum diuji di lapangan**. Hingga `PD-001` sampai `PD-003` diselesaikan, belum ada bukti wawancara pengguna, komitmen pedagang, atau izin API resmi.

---

## 1. Research Question

Apakah observasi harga lokal yang teratribusi, ternormalisasi, dan disajikan dalam bentuk perbandingan keranjang belanja dapat meningkatkan kualitas keputusan belanja harian secara nyata bagi populasi pilot kecil di Indonesia?

---

## 2. Verified Desk Research

| Bukti Publik | Interpretasi | Batasan & Kualifikasi |
|---|---|---|
| **Kementerian Pertanian**, *Statistik Makro Sektor Pertanian 2026* (Gambar 6.1 / Tabel 6.2): pengeluaran kelompok makanan Rp825.308 dan non-makanan Rp831.974 per kapita per bulan pada 2026. | Kelompok makanan mencakup ~49,8% total pengeluaran konsumsi pada klasifikasi publikasi tersebut. | Kategori mencakup makanan jadi dan tembakau; tidak seluruhnya termasuk keranjang bahan pokok PanganDekat. Rata-rata nasional bukan anggaran rumah tangga spesifik. |
| **Pemerintah Kota Surabaya**: laporan pergerakan harga Oktober sampai November 2026 untuk bawang merah (Rp34.471 ke Rp37.412/kg) dan cabai rawit (Rp68.421 ke Rp72.000/kg). | Harga bahan pokok lokal bergerak cukup dinamis antar periode. | Angka agregat hasil pemantauan kota, bukan bukti harga di setiap kios individu. |
| **Bank Indonesia (PIHPS Nasional)**: memantau harga pangan strategis lintas pasar tradisional, modern, pedagang besar, dan produsen. | Dataset referensi nasional dan kanal informasi harga sudah mapan. | Akses baca publik di situs web tidak otomatis berarti izin pengambilan data otomatis, ketersediaan API, atau granularitas per kios. |
| **APJII (2026)**: penetrasi internet Indonesia tercatat 81,72% (~235 juta pengguna). | Aplikasi berbasis web (PWA) memiliki jangkauan potensial yang luas. | Penetrasi internet tidak membuktikan permintaan produk, literasi aplikasi, maupun spesifikasi perangkat segmen sasaran. |

---

## 3. Primary Sources

1. Kementerian Pertanian, *Statistik Makro Sektor Pertanian 2026* (Tabel 6.2 & Gambar 6.1): https://satudata.pertanian.go.id/assets/docs/publikasi/d7c7ac7ba7a520f26db5cbbf58adf007.pdf
2. Pemerintah Kota Surabaya, *Jaga Stabilitas Harga Jelang Natal dan Tahun Baru, Pemkot Surabaya Intensifkan Pasar Murah di 31 Kecamatan*: https://surabaya.go.id/id/berita/25991/jaga-stabilitas-harga-jelang-natal-dan-tahun-baru-pemkot-surabaya-intensifkan-pasar-murah-di-31-kecamatan
3. Bank Indonesia, *Pusat Informasi Harga Pangan Strategis (PIHPS) Nasional Hadir di Website BI* (27 Juni 2023): https://www.bi.go.id/id/publikasi/ruang-media/news-release/Pages/sp_2517423.aspx
4. Bank Indonesia, *Portal Harga Pangan PIHPS*: https://www.bi.go.id/hargapangan/
5. Badan Pangan Nasional (Bapanas), *Panel Harga Pangan*: https://panelharga.badanpangan.go.id/
6. APJII, *Tiga Dekade APJII, Dorong Konektivitas Inklusif hingga Wilayah 3T*: https://www.apjii.or.id/berita/d/tiga-dekade-apjii-dorong-konektivitas-inklusif-hingga-wilayah-3t
7. Badan Pusat Statistik (BPS), *Pengeluaran untuk Konsumsi Penduduk Indonesia Maret 2025*: https://www.bps.go.id/id/publication/2025/10/10/755ea866289ba29e5104e58d/pengeluaran-untuk-konsumsi-penduduk-indonesia-maret-2025.html

Periode data masing-masing sumber berbeda; jangan menyimpulkan ketersediaan stok lokal *real-time* dari publikasi di atas.

---

## 4. Product Landscape & Differentiation Hypothesis

| Pendekatan Eksisting | Nilai yang Sudah Dikenal | Hipotesis Diferensiasi PanganDekat |
|---|---|---|
| **PIHPS / Panel Harga Pangan** | Pemantauan referensi strategis per komoditas dan wilayah | Menambahkan data teratribusi tingkat pedagang (jika berizin), alur keputusan keranjang total, kesegaran, dan indikator kelengkapan |
| **Kunjungan / telepon / tanya tetangga** | Pengetahuan langsung mengenai kondisi dan harga aktual di pasar | Mengurangi upaya membandingkan antar tempat, selama data lokal cukup segar |
| **Catatan belanja & anggaran manual** | Sederhana, akrab, dan tanpa biaya tambahan | Menambahkan estimasi keranjang terhitung secara cepat tanpa wajib membuat akun |
| **Pembaruan langsung oleh pedagang** | Publikasi harga cepat dari sumber pertama | Menjamin atribusi, riwayat *append-only*, mekanisme koreksi, dan moderasi sengketa |

Perbandingan di atas bersifat konseptual, bukan audit fitur kompetitif yang sudah selesai. Selama tahap discovery, lakukan *competitor walkthrough* terstruktur (tanggal, perangkat, wilayah, data yang tersedia, filter, cakupan, dan alur keranjang).

---

## 5. Hypothesis Register

| ID | Hipotesis | Eksperimen Validasi | Sinyal Kegagalan (Failure Signal) |
|---|---|---|---|
| `H1` | Pengguna secara rutin kesulitan mengestimasi total belanja pangan lokal | Wawancara 15 sampai 20 responden dengan contoh belanja terakhir | Mayoritas tidak merasa bermasalah atau cara sekarang sudah memadai |
| `H2` | Perbandingan keranjang memberi nilai lebih dibanding sekadar daftar/grafik harga | Uji tugas prototipe bersama 8 sampai 10 pengguna | Pengguna gagal menyelesaikan alur atau tidak merasa terbantu |
| `H3` | Pedagang lokal mampu memperbarui 10 sampai 15 varian secara berkala | Rekrut 5 sampai 10 pedagang; amati operasi 2 minggu | Pembaruan terlalu jarang atau tidak akurat sehingga keranjang lengkap minim |
| `H4` | Harga komoditas dapat dibandingkan secara setara lintas pedagang | Pengambilan sampel harga beserta satuan dan mutu lintas hari | Ketidakcocokan varian terlalu sering atau cakupan antar toko terlalu rendah |
| `H5` | Pengguna kembali memakai aplikasi berulang kali | Pilot terbatas dengan pencatatan event minim-privasi | Penggunaan ulang rendah dan tidak ada bukti manfaat kualitatif |
| `H6` | Sumber resmi dapat dipakai secara sah dan sesuai ketentuan | Tinjauan ketentuan akses dan antarmuka data resmi | Izin atau granularitas tidak tersedia; gunakan data survei/pedagang berizin saja |

---

## 6. Field Interview Guide

Selalu minta persetujuan (*informed consent*) dan hindari pengumpulan data pribadi yang tidak perlu.

- **Pertanyaan konsumen:** Apa yang terakhir dibeli? Bagaimana memilih tempat belanja? Kapan terakhir membandingkan harga? Apa yang terjadi ketika estimasi meleset? Bagaimana mengatur anggaran? Informasi apa yang benar-benar mengubah pilihan toko? Tunjukkan prototipe tanpa mengarahkan jawaban.
- **Pertanyaan pedagang:** Seberapa sering harga berubah? Bagaimana catatan harga disimpan hari ini? Berapa lama waktu yang masuk akal untuk memperbarui harga? Satuan dan mutu apa yang paling jelas dan tidak ambigu?

Catat ID anonim, segmen, contoh konkret, tingkat keparahan/frekuensi, cara kerja saat ini, **bukti penyanggah (jawaban negatif)**, serta status persetujuan. Simpan informasi kontak secara terpisah dari catatan riset dan repositori Git. Jangan menafsirkan pujian sopan sebagai bukti permintaan.

---

## 7. Research Decision Gate

Lanjutkan ke pilot P0 hanya jika tim memiliki bukti hambatan keputusan yang berulang, daftar tugas pengguna yang jelas, sumber pembaruan lokal yang kredibel, kamus normalisasi komoditas yang disepakati, dan komitmen rekrutmen awal. Jika pembaruan mandiri pedagang belum memadai, uji alur survei lapangan terpandu terlebih dahulu. Jika pengguna ternyata hanya memerlukan rata-rata harga wilayah, evaluasi ulang premis produk.

---

## 8. Explicit Limitations

Belum ada wawancara primer, kesepakatan pedagang tertulis, pemeriksaan hukum merek dagang, validasi akses API resmi, maupun pengukuran pilot yang selesai. Seluruh target adopsi merupakan asumsi perencanaan, bukan bukti *product-market fit*, penghematan terukur, permintaan nasional, atau kemitraan resmi.
