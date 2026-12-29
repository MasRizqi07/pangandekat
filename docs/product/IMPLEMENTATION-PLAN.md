# PanganDekat | Papan harga dan belanja harian

29 Desember 2026 · [Rencana pilot](../../MASTER_IMPLEMENTATION_PLAN.md) · [Dokumentasi](../README.md) · [Bukti eksekusi](QA-2026-12-29.md) · [Galeri](../GALERI.md)

Persetujuan pemilik mencakup eksekusi seluruh tahapan lokal di bawah. Dasar kerja ialah cabang `feat/pilot-readiness` pada `7e0c8eb`, dengan 11 uji unit awal lulus. Riset dan izin lapangan masih terbuka.

| Tahap | Tujuan dan berkas | Kriteria selesai |
|---|---|---|
| F0 · PD-007, PD-031 | Periksa kontrak, skrip, kondisi Git, mesin Docker dan isolasi demo | Jalankan PostgreSQL 18 hanya di loopback, pertahankan .env dan cluster lama |
| F1 · PD-012, PD-013, PD-028 | Benahi urutan harga terbaru dan ringkasan cakupan di market, detail dan lib | Observasi terbaru tiap bahan independen dari harga termurah. Pisahkan harga lama, uji kemasan berbeda dan wilayah kosong |
| F2 · PD-016, PD-017 | Perjelas perbandingan dan kontrol anggaran di planner | Bisa membaca opsi lengkap yang masuk anggaran, ongkos nol dan kosong tetap berbeda, tanpa peringkat parsial. Uji perubahan, cetak dan kondisi kosong |
| F3 · PD-019 hingga PD-025, PD-029 | Periksa rute akun, pedagang, moderasi dan admin, serta konsistensi paginasi | Tujuan navigasi sesuai tugas, pembatasan peran tetap di server, data lintas akun terpisah |
| F4 · PD-027, PD-030 hingga PD-032 | Jalankan build, unit, integrasi, Playwright dua mesin, pemeriksaan aksesibilitas, benchmark, skala dan pemulihan lokal | Simpan log dan kode keluar per langkah, ulang setelah koreksi. Pisahkan lingkungan yang belum diuji |
| F5 · PD-009, PD-027 | Rekam rute di browser pada data sintetis, perbarui README dan indeks, tautkan spesifikasi dan runbook | Galeri berisi hasil aplikasi nyata tanpa kredensial. Periksa gambar dan tautan relatif lintas Markdown |

## Keputusan sebelum implementasi

Papan harga pasar untuk rumah tangga dan mahasiswa di ponsel. ENERGY 2 / RHYTHM 2 / MOTION 1. Variasi 5, gerak 2, kepadatan 6 dari 10. Fokus pada perbandingan angka dan daftar seperti nota belanja. Pertahankan ilustrasi pasar, Fraunces, Plus Jakarta Sans, hijau pinus, aksen kuning dan dua tema yang sudah ada. Penilaian desain internal DFII = 4 + 5 + 4 + 4 - 2 = 15. Kelayakan komponen FFCI = 5 + 4 + 4 - 3 - 2 = 8. Keduanya pertimbangan perencanaan, bukan hasil pengukuran.

Pertahankan Next App Router, Nest, Prisma dan hitungan eksak. Gunakan proyeksi baca langsung dari observasi yang sudah ada. Hindari cache privat, perubahan skema, biaya, layanan baru, data nyata dan ekspansi P1. Uji regresi harus mempertahankan izin, UTC, kesegaran 48 jam dan pembulatan per baris.

## Pemulihan

Kembalikan commit per tahap dalam urutan terbalik, bangun ulang, jalankan cek dasar dan E2E. Hentikan layanan demo dan kontainer khusus tanpa menghapus volume. Tidak ada migrasi baru. Rilis publik menunggu [gerbang pilot](../../Pilot.md).
