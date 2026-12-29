# Master Implementation Plan | PanganDekat

[Eksekusi F0–F5](docs/product/IMPLEMENTATION-PLAN.md) dan [hasil lokal](docs/product/QA-2026-12-29.md) melengkapi rencana induk. Gerbang penelitian dan izin pilot tetap berlaku.

> **Navigasi:** [README](README.md) · [Backlog](Backlog.md) · [Pilot](Pilot.md) · [Phase 1 Evidence](docs/product/PHASE1-EVIDENCE.md) · [Pilot Readiness Runbook](docs/runbooks/pilot-readiness.md)

**Baseline Awal:** 22 Desember 2026 (`5d70944`) | **Pembaruan Status:** 25 Desember 2026 (`8560e7b`) | **Status:** Phase 1 & Penguatan Teknis Lokal Selesai · Riset Lapangan, Staging Cloud & Pilot Terbuka

> [!NOTE]
> Rencana ini menjembatani **demo lokal PanganDekat menuju pilot Surabaya** secara disiplin. [Backlog.md](Backlog.md) tetap menjadi daftar pekerjaan berurutan, [Pilot.md](Pilot.md) menjadi acuan pengukuran lapangan, dan [docs/product/PHASE1-EVIDENCE.md](docs/product/PHASE1-EVIDENCE.md) menyimpan bukti audit mentah Phase 1.

---

## 1. Bukti Baseline & Progres Terverifikasi

Rizqi menetapkan PanganDekat sebagai fokus utama untuk membuktikan dua hal nyata: apakah warga dapat memilih tempat belanja berdasarkan harga yang setara dan cukup baru, serta apakah pedagang lokal mampu menjaga kebaruan harga tersebut.

| Area Pemeriksaan | Status Awal (`5d70944`) | Progres Terbaru (`b7c8fcd` -> `35c2f5c` -> `8560e7b`) |
|---|---|---|
| **Integritas workspace & statis** | `check:workspace` (8 paket, 18 dokumen), unit test (3/3), lint, format, typecheck lulus | 19 dokumen baseline + paket docs GitHub; 11/11 unit test (`compare.test.ts` + `auth.test.ts`), lint, format, typecheck, build lulus |
| **CI GitHub Actions** | [Run `50860362181`](https://github.com/MasRizqi07/pangandekat/actions/runs/50860362181) lulus (Node 24, PG 18, Chromium saja) | Workflow `.github/workflows/ci.yml` kini mencakup uji skala pilot sintetis 13.408 baris, Chromium, dan WebKit |
| **Mesin perbandingan & UI** | Pemisahan parsial dan ongkos `null` vs `Rp0` terverifikasi manual | Regresi permanen di unit, integrasi, dan 17 E2E Playwright (termasuk race condition wilayah, retry laporan idempoten, dan pemulihan proxy baca sementara) |
| **Kueri & skala** | API publik masih memotong halaman setelah membaca seluruh hasil | Paginasi kursor terbatas (`windowArgs` / `LIMIT`), indeks parsial aktif, sesi PostgreSQL `UTC` terverifikasi (`verifyClock`), dan `pnpm test:pilot` memverifikasi 13.408 baris (20 klien serentak, p95 lokal 86 ms untuk `prices` & 177 ms untuk `comparisons`, target <700 ms) |
| **Belum terbukti (Terbuka)** | Wawancara, izin sumber, kemampuan pedagang, usability, live Supabase, staging, produksi | **Tetap terbuka** dan menjadi prioritas gerbang berikutnya |

---

## 2. Iterasi Pertama: Jalur A (Lapangan) & Jalur B (Teknis)

Jalur A memerlukan partisipasi sukarela di Surabaya; Jalur B telah diselesaikan secara teknis pada lingkungan sintetis lokal. **Jangan pernah memasukkan data kontak atau bukti pribadi ke Git.**

### Jalur A: Validasi Kebutuhan & Pasokan Data (`PD-001` sampai `PD-003`) · *Terbuka*

1. **Wawancara Pengguna:** Rizqi memilih responden dan mengatur persetujuan mengikuti [Research.md](Research.md). Gali pengalaman belanja terakhir, alasan memilih toko, cara membandingkan, selisih harga yang mengubah keputusan, serta alasan menolak aplikasi. Catat 15 sampai 20 wawancara anonim termasuk jawaban negatif.
2. **Pemetaan Pedagang:** Petakan 5 sampai 10 calon pedagang. Catat kode toko, izin publikasi, varian & satuan, penanggung jawab pembaruan, frekuensi, beban waktu kerja, serta mekanisme koreksi/pencabutan. Pisahkan izin tertunda dari izin yang sudah disetujui; ambil sampel lintas hari hanya setelah izin diberikan.
3. **Keputusan Lanjut/Revisi/Henti:** Bandingkan kebiasaan belanja saat ini dengan prototipe. Bila cakupan rendah, perkecil daftar komoditas atau wilayah. Jangan menampilkan harga sintetis sebagai bukti lapangan.

### Jalur B: Satu Alur Belanja Teruji End-to-End (`PD-004`, `PD-012`–`017`, `PD-027`, `PD-030`) · *Teknis Selesai · Usability `PD-004` Terbuka*

| Skenario Kritis | Perilaku Wajib & Status Verifikasi |
|---|---|
| **Tamu cari 2 bahan, ubah jumlah & anggaran** | Varian, satuan, sumber, dan waktu jelas; pembulatan `BigInt` half-up konsisten; sisa/kekurangan sesuai basis perhitungan. *(Teruji otomatis)* |
| **Batas tepat 48 jam vs 48 jam + 1 ms & item hilang** | Tepat 48 jam inklusif masih segar; lewat 1 ms menjadi `STALE` dan dikecualikan; toko parsial tidak pernah dinyatakan termurah. *(Teruji dengan waktu tetap)* |
| **Ongkos kosong (`null`), `Rp0`, positif & hasil seri** | Peringkat total hanya untuk ongkos diketahui; `Rp0` dibedakan dari kosong; seri deterministik stabil. *(Teruji otomatis)* |
| **Harga ditarik (`withdrawn`) atau referensi wilayah** | Harga ditarik hilang dari daftar aktif; data acuan tidak dipakai sebagai penawaran toko; audit tetap tersimpan. *(Teruji otomatis)* |
| **Koneksi lambat, ganti wilayah, hasil kosong & proxy error** | Respons lama tidak menimpa wilayah baru; pemulihan pesan/retry tersedia; lolos keyboard, mobile 390px, Chromium & WebKit dengan label simulasi terlihat. *(Teruji otomatis)* |

> [!TIP]
> Langkah berikutnya untuk `PD-004` adalah menggunakan aplikasi lokal ini pada sesi tugas tanpa petunjuk bersama calon pengguna nyata, mencatat waktu, kebingungan, dan pemahaman data parsial/ongkos sebelum memodifikasi [Design.md](Design.md).

---

## 3. Tahap Lanjutan & Syarat Masuk Gerbang

| Tahap | Pekerjaan & Lokasi Terkait | Bukti Wajib untuk Lanjut |
|---|---|---|
| **Kebijakan data (`PD-005`–`008`, `010`–`012`, `028`)** | Sesudah Jalur A, kunci kamus 10 sampai 15 varian, aturan konversi, kebijakan sumber, dan masa berlaku (saat ini `48` jam tertanam di `apps/api/src/modules/shopping/compare.ts` dan `public.ts`). Tinjau [Data_Engineering.md](Data_Engineering.md) dan `apps/api/prisma/schema.prisma`. | Kamus varian disetujui; uji deduplikasi, seri, masa berlaku, koreksi, penarikan, serta migrasi DB terisolasi lulus. |
| **Identitas & kontribusi (`PD-018`–`026`, `029`–`030`)** | Verifikasi OTP Supabase live non-demo pada `session.ts`, `verify.ts`, `private.ts`, dan `account.tsx` di lingkungan staging berizin. Unggah bukti tetap nonaktif sampai aman. | Akses lintas akun ditolak, satu publikasi pada persetujuan serentak, mode demo nonaktif, log bebas PII. Tinjau [Security.md](Security.md). |
| **Staging & pemulihan (`PD-009`, `031`–`032`)** | Jalankan ulang CI pada SHA kandidat, verifikasi staging cloud mengikuti [docs/runbooks/pilot-readiness.md](docs/runbooks/pilot-readiness.md), [Testing.md](Testing.md), dan [DevOps.md](DevOps.md). | 20 sesi serentak, p95 baca publik <700 ms, restore terisolasi (target RPO <=24 jam, RTO <=4 jam), nol insiden kritis, persetujuan pemilik sebelum pilot. |
| **Pilot & keputusan (`PD-033`–`034`)** | Satu kawasan Surabaya terpilih, 5 sampai 10 toko berizin, 30 sampai 50 undangan selama 2 minggu pasca-staging. Pantau keluhan, kesegaran, kualitas, dan beban kerja harian. | Laporkan pembilang, penyebut, ukuran sampel, kunjungan ulang minggu kedua, variansi harga (jika disetujui), dan keputusan *go/revise/stop*. |

**Definisi Cakupan Perbandingan:** jumlah permintaan perbandingan valid dengan minimal 1 opsi lengkap & terkini dibagi seluruh permintaan perbandingan valid pilot (target >=70%). Permintaan tanpa hasil tetap masuk penyebut; pisahkan data pengujian/sintetis; jika penyebut 0, hasil dinyatakan belum dapat dinilai.

---

## 4. Aturan Eksekusi & Pemulihan

- Pertahankan arsitektur modular monolith Next.js, NestJS, dan PostgreSQL; tunda perluasan wilayah, transaksi pembayaran, AI/OCR, dan layanan terpisah.
- Catat SHA commit, versi alat, perintah, kode keluar, dan log teredaksi pada setiap perubahan. Ikuti [README.md](README.md) untuk database demo terisolasi; jangan pernah menjalankan seed pada database bersama.
- Bila ditemukan kesalahan perhitungan perbandingan atau regresi stempel waktu UTC, hentikan publikasi versi terdampak, tambahkan tes reproduksi permanen, dan lakukan rollback ke commit terverifikasi dengan database yang kompatibel. Selalu pertahankan riwayat observasi dan jejak audit.
- Akses data nyata, biaya layanan cloud, perubahan arsitektur besar, dan migrasi produksi memerlukan persetujuan eksplisit pemilik sesuai [AGENTS.md](AGENTS.md).
