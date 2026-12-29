---
name: Laporan Bug
about: Laporkan bug fungsional, perhitungan harga, UI/aksesibilitas, atau kesalahan dokumentasi
title: "[Bug]: "
labels: ["bug"]
assignees: ""
---

## Ringkasan Bug

<!-- Jelaskan secara singkat apa yang terjadi. -->

## Tingkat Keparahan (lihat Testing.md)

- [ ] `S0` Kritis (integritas harga/data salah, kerentanan non-publik -> laporkan via `.github/SECURITY.md` jika sensitif, layanan gagal total)
- [ ] `S1` Tinggi (alur inti belanja/perbandingan/moderasi terblokir)
- [ ] `S2` Sedang (terganggu tetapi masih ada workaround)
- [ ] `S3` Rendah (kosmetik atau kesalahan ketik dokumentasi)

## Lingkungan

- **Commit SHA / Branch:** `...`
- **OS & Browser:** (mis. Windows 11 / Ubuntu 24.04 · Chromium / WebKit / Mobile 390px)
- **Node.js / pnpm / PostgreSQL:** `...`
- **Mode:** `LOCAL_DEMO=yes` / lainnya
- **Untuk masalah tampilan** tulis rute, peran simulasi, ukuran layar, tema dan langkah terakhir. Sebutkan nama gambar di `docs/GALERI.md` bila relevan.
- **Untuk selisih harga** sertakan jumlah, satuan, umur harga dan ongkos sintetis. Bedakan ongkos nol dari kolom kosong.

## Langkah Reproduksi

1. ...
2. ...
3. ...

## Perilaku Diharapkan vs Aktual

- **Diharapkan:** ...
- **Aktual:** ...

## Bukti / Log (Tanpa Data Pribadi atau Rahasia)

```text
Tempelkan requestId, log konsol, atau pesan galat yang sudah disamarkan di sini.
```
