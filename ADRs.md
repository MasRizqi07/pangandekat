# Architecture Decision Records (ADRs) | PanganDekat

[Rencana P0](docs/product/IMPLEMENTATION-PLAN.md) memakai keputusan yang ada. Indeks harga di web dihitung dari respons publik. Tidak ada penyimpanan turunan baru atau layanan tambahan.

> **Navigasi:** [README](README.md) · [Architecture](Architecture.md) · [Database](Database.md) · [API](API.md) · [Security](Security.md)

**Version:** 1.1.0 | **Updated:** 2026-12-25 | **Status:** 16 Baseline Decisions Recorded · Local Implementation Follows Baseline

> [!NOTE]
> Setiap keputusan signifikan mencatat alasan, alternatif yang ditolak beserta *trade-off*-nya, serta pemicu peninjauan ulang (*revisit trigger*). Perubahan material memerlukan nomor ADR baru sambil mempertahankan riwayat ADR lama (`Superseded`).

---

## Ringkasan Keputusan Arsitektur

| ADR | Status | Keputusan & Rasional | Alternatif & Trade-off | Pemicu Peninjauan Ulang (Revisit Trigger) |
|---|---|---|---|---|
| **ADR-001** | `Accepted` | **Modular monolith NestJS** untuk tim kecil, integritas transaksi tunggal, dan operasi sederhana | Microservices menyebar kompleksitas jaringan & deployment terlalu dini; monolith menuntut disiplin batas modul | Bottleneck skala, kepemilikan tim, atau siklus rilis independen terbukti |
| **ADR-002** | `Accepted` | **TypeScript strict**, Next.js web + NestJS API dalam monorepo `pnpm` + Turborepo | Satu framework full-stack lebih ringkas namun kurang memisahkan batas kontrak API; dua aplikasi menambah beban deploy | Biaya pemeliharaan atau kebutuhan produk menggugurkan pemisahan |
| **ADR-003** | `Accepted` | **PostgreSQL + Prisma** (dengan SQL migrasi tertinjau untuk RLS & indeks parsial) demi integritas relasional, riwayat, dan audit | Document DB fleksibel namun lemah pada kueri relasional & constraint kompleks | Bukti kebutuhan pola akses data yang tidak cocok di PostgreSQL |
| **ADR-004** | `Accepted` | **Versioned REST (`/api/v1`)** + kontrak OpenAPI untuk publik & terproteksi | GraphQL menambah kompleksitas otorisasi & cache; tRPC mengikat ketat ke satu klien TS | Muncul kebutuhan multi-klien yang membenarkan protokol lain |
| **ADR-005** | `Accepted` | **Mobile-first responsive Web PWA**; aplikasi native ditunda | Native app memberi akses perangkat lebih dalam tetapi melipatgandakan kode & distribusi | Celah kapabilitas browser terbukti menghambat adopsi nyata |
| **ADR-006** | `Accepted` | **Observasi harga *immutable* (*append-only*)** dengan sumber/waktu/varian dan penarikan eksplisit (`withdrawn`) | Menimpa harga terbaru lebih sederhana tetapi menghancurkan riwayat dan kepercayaan | Kewajiban retensi/privasi menuntut pemangkasan yang ditangani secara aman |
| **ADR-007** | `Accepted` | **Laporan komunitas `PENDING` wajib moderasi manusia**; pembaruan pedagang terikat keanggotaan aktif | Crowdsourcing langsung lebih cepat namun rawan spam, manipulasi harga, dan hilangnya kepercayaan | Metrik kualitas historis mendukung otomasi tertinjau dengan fallback manusia |
| **ADR-008** | `Accepted` | **Perbandingan deterministik eksak pada P0**; AI/OCR ditunda ke P2 | Prediksi AI menarik tetapi rawan halusinasi dan merusak kepercayaan saat data belum cukup | Dataset berlabel memadai, akurasi & manfaat terukur, dan tinjauan privasi selesai |
| **ADR-009** | `Accepted` | **Managed cloud (Vercel, Railway, Supabase)** untuk memangkas beban administrasi server | VPS mandiri/Kubernetes meningkatkan beban operasi solo; managed service membawa risiko biaya & *vendor lock-in* | Kendala kapabilitas, biaya, keandalan, atau portabilitas provider |
| **ADR-010** | `Implemented Locally / Live Pending` | **Managed Auth (Supabase)**; NestJS memverifikasi JWT (`ES256`/`RS256` JWKS) + lookup peran/keanggotaan server; nol akses DB langsung dari browser (RLS) | Auth kustom atau cek peran di klien tampak mudah namun rawan celah keamanan fatal | Bukti integrasi staging atau perubahan model keamanan |
| **ADR-011** | `Implemented` | **Uang integer IDR (`BigInt`)**, satuan kanonik (`g`/`ml`), pembulatan *half-up* per baris; tanpa konversi lintas dimensi | Float JS atau harga satuan terbulat lebih cepat ditulis namun menimbulkan galat pembulatan | Ditemukan aturan pembelian per kemasan tetap di lapangan |
| **ADR-012** | `Implemented` | **Hanya keranjang lengkap & segar (<=48 jam) yang diperingkat**; opsi parsial & ongkos kosong (`null`) dipisahkan tegas | Memeringkat total parsial memberi ilusi seolah toko lebih murah padahal item kurang | Uji kegunaan membuktikan presentasi alternatif yang tetap aman |
| **ADR-013** | `Accepted` | **Ingesti manual/pedagang berizin terlebih dahulu**; adapter sumber resmi (PIHPS/Bapanas) nonaktif hingga izin jelas | Bergantung pada scraping/asumsi API berisiko blokir hukum dan teknis | Antarmuka resmi berizin dan pemetaan varian terverifikasi |
| **ADR-014** | `Accepted` | **Redis, BullMQ, dan PostGIS ditunda** sampai terbukti dibutuhkan | Menghindari kompleksitas prematur vs potensi pekerjaan ulang di masa depan | Beban kueri, rate limit multi-instance, atau pencarian geografis terukur |
| **ADR-015** | `Implemented` | **Baca publik tanpa login**; keranjang tamu disimpan sementara di perangkat | Login wajib mempermudah persistensi namun menurunkan aksesibilitas awal secara drastis | Bukti privasi/pengguna mengharuskan penyesuaian |
| **ADR-016** | `Implemented (Disabled in P0)` | **Unggah bukti opsional hanya jika storage privat & pemindaian konten aman tersedia**; jika belum, dinonaktifkan di P0 (`PD-026`) | Unggah publik atau tanpa scan tidak aman; mematikan sementara mengurangi kekayaan bukti | Alur unggah privat tervalidasi dan aman telah siap |

---

## Template Pembuatan ADR Baru

Setiap penambahan ADR baru di dokumen ini (atau di `docs/adr/` untuk catatan panjang) harus mengikuti struktur berikut:

```markdown
### ADR-0XX: Judul Singkat Keputusan

- **Tanggal:** YYYY-MM-DD
- **Status:** Proposed | Accepted | Superseded | Rejected
- **Owner / Approver:** Rizqi

**Konteks:** Masalah konkret, kendala, dan bukti yang mendasari keputusan.
**Keputusan:** Ruang lingkup keputusan secara presisi.
**Alternatif:** Opsi lain yang dipertimbangkan beserta biaya, kompleksitas, dan dampak keamanan.
**Konsekuensi:** Dampak positif, dampak negatif, serta implikasi migrasi dan rollback.
**Verifikasi:** Tes, benchmark, atau riset yang membuktikan keputusan ini bekerja.
**Revisit Trigger:** Kondisi terukur yang mengharuskan keputusan ditinjau ulang.
```

---

## Open Review Gates Before Staging & Pilot

Sebelum keputusan permanen di lingkungan staging/produksi, verifikasi hal berikut:
1. Izin penggunaan sumber resmi (PIHPS/Bapanas) bila akan diintegrasikan.
2. Pemeriksaan merek dagang dan ketersediaan domain untuk nama kerja *PanganDekat*.
3. Pengujian konfigurasi provider live (Supabase Auth OTP + JWKS, connection pooler UTC, RLS).
4. Penetapan kamus 10 sampai 15 varian setara dan kebijakan jendela kesegaran pasca-riset lapangan.
5. Persetujuan batas biaya bulanan cloud dan uji pemulihan backup terisolasi di lingkungan target.
