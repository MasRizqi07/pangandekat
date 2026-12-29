# Overall Development Roadmap | PanganDekat

Status P0 per 29 Desember tersedia di [laporan pengujian](docs/product/QA-2026-12-29.md). Gunakan [syarat lapangan](Pilot.md) sebelum memulai P1.

> **Navigasi:** [README](README.md) · [Backlog](Backlog.md) · [Pilot](Pilot.md) · [Master Plan](MASTER_IMPLEMENTATION_PLAN.md) · [PRD](PRD.md)

**Version:** 1.1.0 | **Project Owner:** Rizqi | **Updated:** 2026-12-25 | **Status:** Local MVP Built (`M3`–`M8` Local Slice) · `M0` Discovery, Staging & Pilot Release Approval Open

> [!IMPORTANT]
> Implementasi teknis lokal (monorepo, DB/RLS, papan harga, planner, moderasi, E2E Chromium/WebKit, dan uji skala sintetis) dibangun lebih awal dengan persetujuan pemilik proyek, tetapi **validasi lapangan (`M0`–`M1`), deployment staging (`M10`), dan pilot Surabaya (`M11`–`M12`) tetap menjadi gerbang wajib sebelum rilis nyata**.

---

## 1. Planning Assumptions

Rencana indikatif disusun untuk **16 minggu paruh waktu** (~10 sampai 15 jam/minggu; estimasi 160 sampai 240 jam total) dengan fokus satu kawasan pasar Surabaya, pedagang terbatas, dan himpunan komoditas inti. Durasi dan kapasitas adalah estimasi perencanaan, bukan janji tanggal rilis. P0 dijaga tetap ketat: Redis, OCR, peta, AI, multi-kota, dan pembayaran tidak boleh menunda alur inti.

---

## 2. Milestone Progression

```mermaid
flowchart LR
    M0["M0 Discovery\n(Terbuka)"] --> M1["M1 Usability\n(Terbuka)"]
    M1 --> M2["M2 Architecture\n(Baseline + Review)"]
    M2 --> M3["M3–M8 Core Build\n(Slice Lokal Teruji)"]
    M3 --> M9["M9 Security & Auth Live\n(Parsial · Provider Terbuka)"]
    M9 --> M10["M10 Staging & DR\n(Terbuka)"]
    M10 --> M11["M11 Pilot Surabaya\n(2 Minggu · Terbuka)"]
    M11 --> M12["M12 Evaluation\n(Go / Revise / Stop)"]
```

| Minggu | Milestone | Pekerjaan Inti | Gerbang Keluar (Exit Gate) | Status Aktual |
|---|---|---|---|---|
| 1–2 | **M0 Discovery** | 15 sampai 20 wawancara; survei pedagang; cek izin sumber & satuan; *competitor walkthrough* | Masalah berulang dan rencana data lokal kredibel terdokumentasi; keputusan pemilik *go/no-go* | Terbuka |
| 3 | **M1 Product Design** | Alur tugas, prototipe seluler, sesi kegunaan terpandu, prioritisasi kebutuhan | Pengguna memahami estimasi parsial dan data stale; temuan usability tercatat | Terbuka |
| 4 | **M2 Architecture Baseline** | ERD, kontrak API, ADR, model ancaman, tinjauan biaya hosting | Trade-off disetujui; risiko terbuka tercatat | Baseline aktif · Review pra-staging terbuka |
| 5 | **M3 Foundation** | Monorepo pnpm/Turbo, Next.js/NestJS, DB lokal, migrasi awal, CI, kerangka staging | Setup reprodusibel, bukti CI mentah, dan health endpoint | Lokal & CI lolos · Staging terbuka |
| 6–7 | **M4 Price Vertical Slice** | Wilayah/katalog/pedagang/observasi, eksplorasi publik, riwayat, mesin perbandingan | Tes harga eksak/satuan/stale/hilang lolos; slice staging aktif | Lokal & CI lolos · Staging terbuka |
| 8 | **M5 Planner** | Daftar tamu, anggaran, integrasi auth, daftar tersimpan, UX perbandingan | Alur tamu selesai; isolasi pemilik terverifikasi | Lokal & CI lolos · Live auth terbuka |
| 9 | **M6 Merchant** | Keanggotaan pedagang, pembaruan *append-only*, riwayat, koreksi | Tes anggota aktif/dicabut dan lintas toko lolos; alur mitra nyata diuji | Lokal & CI lolos · Mitra nyata terbuka |
| 10 | **M7 Community Data** | Laporan komunitas, antrean moderasi, audit, bukti opsional jika aman | Isolasi `PENDING`, konkurensi, dan idempotensi lolos | Lokal & CI lolos (upload dimatikan) |
| 11 | **M8 Responsive Quality** | Ponsel/tablet/desktop, aksesibilitas keyboard/label, tema, manifest PWA | Uji lintas viewport dan a11y lulus | Chromium & WebKit lolos · Perangkat fisik terbuka |
| 12 | **M9 Security** | Guard peran/kepemilikan, RLS DB langsung, rahasia/rate limit, tinjauan privasi | Nol temuan kritis; keputusan risiko terdokumentasi | Lokal & offline JWKS teruji · Audit penuh terbuka |
| 13 | **M10 Release Candidate** | Staging cloud, uji beban, restore drill, monitoring, runbook, UAT | Seluruh gerbang P0 lolos; persetujuan rilis pemilik | Skala & restore lokal lolos · Cloud staging terbuka |
| 14–15 | **M11 Pilot** | Target 30 sampai 50 pengguna terundang, 5 sampai 10 pedagang, 10 sampai 15 varian, tinjauan harian | Bukti penggunaan, akurasi, cakupan, dan log insiden | Terbuka |
| 16 | **M12 Evaluation** | Perbaikan cacat prioritas tinggi, pengukuran akhir, keputusan lanjut/revisi/henti | Memo keputusan berbasis bukti aktual | Terbuka |

---

## 3. Critical Path

Validasi masalah -> sumber data berizin + kebijakan varian setara -> katalog & observasi -> harga publik -> mesin perbandingan -> perencana belanja -> pemeliharaan data pedagang/moderasi -> keandalan/keamanan staging -> pilot.

Integrasi data resmi (PIHPS/Bapanas) **bukan** jalur kritis yang boleh memblokir pilot karena pengumpulan manual/pedagang berizin disiapkan sebagai jalur mandiri.

---

## 4. Stage Gate Details

- **M0:** Catatan riset anonim, sampel harga & taksonomi satuan dari pedagang, rencana rekrutmen, dan evaluasi izin sumber. Jika sinyal masalah lemah, revisi atau hentikan.
- **M2:** ID kebutuhan & kriteria penerimaan PRD, review arsitektur, kontrak API, rencana migrasi, register ancaman, batas anggaran cloud, dan kebijakan koreksi data.
- **M4:** Pencarian publik + detail + perbandingan keranjang lengkap vs parsial berjalan dengan tes pembulatan eksak, batas 48 jam, dan pemisahan referensi wilayah.
- **M7:** Pembaruan pedagang dan moderasi laporan bersifat transaksional; nol penulisan tanpa izin; privasi laporan terjaga.
- **M10:** Seluruh gerbang rilis pada [Testing.md](Testing.md), [Security.md](Security.md), dan [DevOps.md](DevOps.md) terpenuhi. Deployment produksi hanya setelah persetujuan eksplisit pemilik.
- **M12:** Bandingkan target vs hasil aktual pilot; putuskan ekspansi berdasarkan bukti pengguna dan operasi data, bukan jumlah baris kode.

---

## 5. Sprint Cadence & Status Definitions

Gunakan *timebox* 1 minggu dengan batas WIP <=2 item signifikan. Alokasi indikatif 10 sampai 15 jam/minggu: 60–70% rekayasa, 20% umpan balik lapangan, 10–20% verifikasi & dokumentasi (dibalik saat minggu riset). Jika waktu meleset, pangkas fitur opsional, **bukan** keamanan, kebenaran data, atau tes inti.

| Status | Makna |
|---|---|
| `Backlog` | Belum dijadwalkan atau masih menunggu dependensi |
| `Ready` | Ruang lingkup, kriteria penerimaan, dan dependensi jelas |
| `In progress` | Sedang dikerjakan pada branch aktif |
| `Review` | Perubahan dan bukti verifikasi tersedia untuk ditinjau |
| `Verified` | Pemeriksaan relevan lolos dan kriteria penerimaan terkonfirmasi |
| `Done` | Digabung/diterapkan sesuai target; dokumentasi dan bukti tercatat |
| `Blocked` | Dependensi/risiko eksplisit menghambat; tidak menyamarkan penyelesaian parsial |

---

## 6. Ownership Matrix & Budget Governance

| Area Kerja | Responsible | Accountable |
|---|---|---|
| Riset & produk | Product owner + researcher | Rizqi |
| UX & arsitektur | Designer / architect role | Rizqi |
| Pengembangan | Full-stack engineer | Rizqi |
| Pengujian & keamanan | QA / reviewer role | Rizqi |
| Moderasi data | Authorized steward / moderator | Rizqi |
| Deployment & operasi | Operator | Rizqi |

Belum ada biaya cloud yang dikomitmenkan. Sebelum provisioning staging/pilot, verifikasi tarif aktual provider (Vercel, Railway, Supabase, Sentry, domain), batas kuota, backup, dan tetapkan batas pengeluaran bulanan yang disetujui pemilik.

---

## 7. Risk Register & Contingency

| Risiko | Peluang / Dampak | Pemicu & Respons |
|---|---|---|
| **Frekuensi pembaruan rendah** | Tinggi / Tinggi | Data stale mendominasi -> perkecil jumlah komoditas/toko, terapkan alur survei terpandu |
| **Permintaan pengguna lemah** | Sedang / Tinggi | Wawancara & uji tugas gagal -> revisi premis produk atau hentikan |
| **Data resmi tidak berizin** | Sedang / Sedang | Izin tidak jelas -> jalankan pilot hanya dengan data pedagang/survei berizin |
| **Scope creep** | Tinggi / Tinggi | Pekerjaan P1+ masuk sebelum inti selesai -> bekukan dan keluarkan dari sprint |
| **Cacat auth / izin akses** | Sedang / Tinggi | Tes negatif gagal -> blokir rilis hingga diperbaiki dan ada tes regresi |
| **Kesalahan normalisasi satuan** | Tinggi / Tinggi | Ketidaksesuaian mutu/satuan -> revisi kamus varian dan tambah tes |
| **Kapasitas pengerjaan solo** | Tinggi / Sedang | Dua milestone meleset -> kurangi fitur non-inti atau perpanjang jadwal |
| **Penyalahgunaan privasi / sumber** | Sedang / Tinggi | Insiden terjadi -> isolasi, cabut akses, audit, dan remediasi sesuai [Security.md](Security.md) |
| **Gangguan / biaya cloud** | Sedang / Sedang | Melampaui SLO/anggaran -> tinjau, rollback, atau pakai prosedur pemulihan |

---

## 8. Expansion Criteria (P1–P3)

- **P1** baru dimulai sesudah utilitas inti dan operasi pembaruan data pilot terbukti stabil.
- **P2** (OCR/anomali lanjutan) memerlukan sampel berlabel memadai, metrik akurasi terukur, dan peninjauan manusia berkelanjutan.
- **P3** (multi-kota, B2B agregat, API publik) memerlukan model onboarding dan moderasi lokal yang teruji, ADR infrastruktur tersendiri, serta perlindungan privasi agregasi.
