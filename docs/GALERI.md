# Galeri PanganDekat

[README](../README.md) · [Panduan desain](../Design.md) · [Bukti QA](product/QA-2026-12-29.md) · [Cara merekam ulang](runbooks/pilot-readiness.md)

27 tangkapan layar Chromium lokal mencakup 20 pola rute, enam variasi tampilan dan satu halaman alamat salah. Harga, toko dan akun memakai data sintetis. Klik gambar untuk memperbesar. Setiap gambar memperlihatkan bagian yang terlihat di layar saat perekaman.

## Belanja di ponsel

| Beranda | Tema gelap | Daftar kosong |
|:---:|:---:|:---:|
| ![Pencarian bahan dan navigasi bawah](screenshots/beranda-ponsel.png) | ![Papan harga dalam tema gelap](screenshots/malam.png) | ![Daftar kosong dan tombol untuk memilih bahan](screenshots/kosong.png) |

| Atur jumlah | Saring dengan anggaran | Ongkos perjalanan |
|:---:|:---:|:---:|
| ![Jumlah per bahan dalam gram](screenshots/belanja-ponsel.png) | ![Filter toko yang masuk anggaran](screenshots/anggaran.png) | ![Isian biaya per toko, nol dan kosong berbeda](screenshots/ongkos.png) |

## Membaca harga

![Beranda dengan pilihan wilayah dan kategori pangan](screenshots/beranda.png)

| Katalog dan filter | Harga terakhir dan riwayat |
|---|---|
| ![Baris bahan dengan filter terbuka](screenshots/harga.png) | ![Detail beras dengan satuan, waktu, toko dan riwayat](screenshots/bahan.png) |
| `/harga` · Urutkan menurut nama, waktu atau cakupan toko. | `/harga/[id]` · Bandingkan satu varian lalu saring riwayatnya per toko. |

<details>
<summary>Harga di satu toko · /pedagang/[id]</summary>

![Bahan dengan harga terkini di toko pilihan](screenshots/toko.png)

</details>

## Menghitung satu daftar

![Daftar tiga bahan dan estimasi awal sebelum ongkos](screenshots/belanja.png)

Dari `/belanja`, buka `/bandingkan`. Untuk 1 kg beras, 1 kg telur dan 250 g bawang merah, batasnya Rp53.500 sebelum perjalanan. Toko yang belum punya seluruh harga tetap terlihat di luar peringkat.

| Toko simulasi | Estimasi barang | Selisih dari batas |
|---|---:|---:|
| Pasar Keputran | Rp53.125 | Sisa Rp375 |
| Pasar Pucang | Rp53.375 | Sisa Rp125 |
| Pasar Wonokromo | Rp54.000 | Kurang Rp500 |

Ketika ongkos Pucang diisi Rp0, Wonokromo Rp4.000 dan Keputran dibiarkan kosong, hanya Pucang dan Wonokromo bisa diurutkan berdasarkan total perjalanan dan barang.

![Perbandingan per toko dengan sisa atau kekurangan anggaran](screenshots/bandingkan.png)

## Akun dan laporan

| Masuk ke simulasi | Pengaturan akun |
|---|---|
| ![Persona lokal di halaman masuk](screenshots/masuk.png) | ![Akun demo dan permintaan data pribadi](screenshots/akun.png) |
| `/masuk` | `/akun` |
| ![Daftar yang tersimpan di akun](screenshots/akun-daftar-belanja.png) | ![Form laporan harga dan ukuran kemasan](screenshots/akun-laporan.png) |
| `/akun/daftar-belanja` | `/akun/laporan` |

## Pedagang

`/merchant` memisahkan bahan yang perlu diperbarui. Pilih **Perbarui** di samping nama bahan untuk membawa pilihan toko dan bahan ke formulir.

![Cakupan harga toko dan bahan yang perlu diperbarui](screenshots/merchant.png)

| Terbitkan harga | Periksa riwayat |
|---|---|
| ![Form harga pedagang dengan satuan dan waktu](screenshots/merchant-harga.png) | ![Riwayat yang bisa dimuat bertahap](screenshots/merchant-riwayat.png) |
| `/merchant/harga` | `/merchant/riwayat` |

## Moderasi dan administrasi

| Ringkasan dan audit | Keputusan moderator |
|---|---|
| ![Moderasi, cakupan data dan riwayat audit](screenshots/admin.png) | ![Antrean laporan menurut status](screenshots/admin-laporan.png) |
| `/admin` | `/admin/laporan` |
| ![Form bahan, kategori, toko dan wilayah](screenshots/admin-katalog.png) | ![Pengaturan anggota toko simulasi](screenshots/admin-pedagang.png) |
| `/admin/katalog` | `/admin/pedagang` |

## Penjelasan untuk pengguna

| Sumber dan batas data | Permintaan privasi | Bantuan belanja |
|---|---|---|
| ![Penjelasan sumber dan batas waktu](screenshots/tentang-data.png) | ![Informasi penyimpanan di perangkat dan akun](screenshots/privasi.png) | ![Petunjuk perencanaan belanja](screenshots/bantuan.png) |
| `/tentang-data` | `/privasi` | `/bantuan` |

<details>
<summary>Jika alamat halaman salah</summary>

<img src="screenshots/tidak-ditemukan.png" width="320" alt="Halaman tidak ditemukan dengan tautan kembali ke beranda" />

</details>
