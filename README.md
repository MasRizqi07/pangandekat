# PanganDekat | Project Documentation

**Version:** 1.2.0 | **Baseline:** 20 Desember 2026 | **Status:** MVP lokal dengan data simulasi · Validasi pilot belum selesai

PanganDekat adalah Progressive Web Application berbasis data untuk membantu masyarakat Indonesia membandingkan estimasi harga kebutuhan pokok, merencanakan belanja, dan menemukan opsi belanja lokal yang dapat dipertanggungjawabkan.

## Decision baseline

- Working name: **PanganDekat**. Nama dan domain belum diperiksa ketersediaan atau mereknya.
- Problem: pengeluaran pangan besar dan perubahan harga, serta hipotesis adanya kesenjangan informasi pada keputusan belanja tingkat merchant.
- Pilot: satu kawasan Surabaya; 5–10 merchant, 30–50 pengguna, 10–15 komoditas.
- Architecture: modular monolith, Next.js PWA + NestJS REST API + PostgreSQL/Prisma.
- Infrastructure: Vercel, Railway, Supabase; Redis/BullMQ dan fitur lanjutan hanya setelah kebutuhan terukur.
- Release premise: data dipercaya, keamanan teruji, dan core flow menghasilkan manfaat nyata.
- Approval: Rizqi menyetujui rencana produk dan rekomendasi awal; approval ini bukan bukti market fit, clearance merek, akses data, atau production readiness.

## Document map

[Master Implementation Plan](MASTER_IMPLEMENTATION_PLAN.md) · Pelaksanaan Phase 1 dengan data sintetis.

| Document | Authority and purpose |
|---|---|
| [Context.md](Context.md) | Canonical project memory and execution instructions |
| [PRD.md](PRD.md) | Product requirements, priorities and acceptance criteria |
| [Research.md](Research.md) | Evidence, research limitations and hypotheses |
| [Design.md](Design.md) | User journeys, screens and responsive interaction specification |
| [Design_System.md](Design_System.md) | Visual tokens, components and accessibility |
| [Architecture.md](Architecture.md) | Twelve-layer architecture, boundaries and NFRs |
| [Database.md](Database.md) | Entities, constraints, indices and migration strategy |
| [API.md](API.md) | REST contracts, authorization and errors |
| [Data_Engineering.md](Data_Engineering.md) | Source lineage, normalization, moderation and comparison |
| [Security.md](Security.md) | Threat model, privacy, security controls and incident response |
| [Testing.md](Testing.md) | Test pyramid, cases, evidence and quality gates |
| [DevOps.md](DevOps.md) | Cloud topology, CI/CD, release, monitoring and recovery |
| [Roadmap.md](Roadmap.md) | Development phases, dependencies and release criteria |
| [Backlog.md](Backlog.md) | Prioritized implementation backlog and story acceptance |
| [Pilot.md](Pilot.md) | Field validation and real-user trial protocol |
| [ADRs.md](ADRs.md) | Architecture decision record |
| [AGENTS.md](AGENTS.md) | Repository-local rules for human and AI contributors |

## How to use these documents

1. Read Context, PRD, and Research before implementing.
2. Conduct week 1–2 discovery and record findings; preserve factual findings separately from hypotheses.
3. Review Design, Architecture, Database, API and Security; update the relevant baseline only after a documented decision.
4. Work from the ordered Backlog; implement a vertical slice and deploy to staging early.
5. Follow Testing and DevOps gates for every PR and release.
6. Run the Pilot protocol; use results to decide whether to proceed, revise, or stop.

## Source-of-truth precedence

If documents conflict: approved ADR and versioned PRD acceptance criteria take precedence over a descriptive diagram. Security and data accuracy controls must never be silently weakened. Code and production metrics must substantiate implementation claims. Capture conflicts in an issue and obtain owner approval before scope changes.

## Definition of documentation done

Every requirement has an ID, a priority, an acceptance criterion, an owner role, and a traceable implementation or verification task. Every architecture change has an ADR and a migration impact assessment. Update the baseline version, date and changelog across impacted files.

## Repository status

[Buka aplikasi lokal](http://127.0.0.1:3410) setelah server aktif. Izin pemilik untuk memulai implementasi mendahului PD-001–006. Wawancara, kelayakan sumber, dan uji lapangan masih terbuka sesuai [Research.md](Research.md) dan [Pilot.md](Pilot.md). Jangan memasukkan identitas nyata, data pribadi atau harga resmi ke simulasi.

| Direktori | Tujuan |
|---|---|
| `apps/web/src/app` | Struktur rute Next.js sesuai [Design.md](Design.md) |
| `apps/api` | Modul NestJS, konfigurasi, infrastruktur dan lokasi skema Prisma |
| `packages` | UI, tipe, validasi, klien API, konfigurasi ESLint dan TypeScript |
| `apps/worker`, `apps/api/src/modules/notifications` | Dicadangkan untuk P1 |
| `docs` | Direktori untuk tambahan dokumentasi teknis. Dokumen baseline tetap di root |
| `infrastructure/docker`, `tests/e2e`, `.github/workflows` | Lokasi untuk Docker, pengujian browser dan CI |

### Menjalankan demo di Windows

Gunakan PowerShell 7, PostgreSQL 18, pnpm 12.8.1 dan Node.js. Pengujian lokal memakai Node.js 26.12.1. Prisma menampilkan peringatan versi sehingga workflow CI menargetkan Node.js 24. Jalankan dari root proyek. Skrip database membuat cluster terpisah di `.private/pg` dan membuat `.env` berisi rahasia acak. Jangan commit kedua lokasi.

Instalasi pertama pada direktori baru

```sh
pnpm install --frozen-lockfile
pnpm check:workspace
./scripts/local-db.ps1
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Pada komputer ini database sudah diisi. Setelah reboot jalankan `./scripts/local-db.ps1` lalu `pnpm start` jika build masih ada. Gunakan `pnpm dev` untuk membangun ulang lalu menjalankan kedua server. Next.js ada di port 3410 dan meneruskan /api/v1 ke NestJS di port 3411. PostgreSQL mendengarkan di 127.0.0.1 port 55434. Ketiganya hanya untuk localhost. Hentikan server dari terminal dengan Ctrl+C. Hentikan database khusus ini dengan `& 'C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe' -D .private/pg -m fast stop` setelah server berhenti.

### Pengujian fitur

Mulai dari [beranda lokal](http://127.0.0.1:3410/). Pilih wilayah di bagian atas. Gunakan tombol bulan atau matahari untuk mengganti tema. Buka Filter untuk memilih satuan, mengurutkan bahan atau membatasi hasil ke harga terkini. Tekan nama bahan untuk melihat riwayat 30 hari dan menyaring per toko. Tombol tambah memasukkan 1 kg atau 1 liter ke daftar. Untuk jumlah lain, masukkan gram atau mililiter di halaman bahan.

Daftar menghitung ulang estimasi sesudah jeda input. Pilih Cetak daftar untuk mencetak jumlah dan estimasi tanpa formulir akun. Pada mode demo, label simulasi tetap terlihat. Peramban yang memblokir penyimpanan masih dapat membaca katalog. Daftar lokal membutuhkan izin penyimpanan dan masuk membutuhkan penyimpanan sesi.

1. Pilih Surabaya, tambahkan beras dan cabai, buka daftar, ubah gram dan anggaran, bandingkan. Isi ongkos satu toko dan ubah dasar perbandingan. Harga lama atau tidak tersedia menggugurkan total toko.
2. Masuk sebagai Pengguna untuk menyimpan daftar dan melaporkan harga. Keluar lalu pilih Moderator untuk memeriksa laporan. Pembuat laporan tidak dapat menyetujuinya sendiri.
3. Pedagang dapat memperbarui harga di toko yang ditugaskan. Admin dapat menarik harga, mengelola wilayah, katalog, toko dan keanggotaan serta melihat cakupan data. Permintaan privasi tercatat di audit dan perlu ditindaklanjuti operator.
4. Data simulasi mengikuti batas 48 jam. Harga akan kedaluwarsa. Gunakan portal pedagang untuk menambahkan catatan baru. Seed hanya untuk database demo kosong. Semua pengguna lokal berbagi persona dan data. Daftar kerja di perangkat tetap ada setelah keluar, gunakan Kosongkan untuk membersihkannya.

### Verifikasi

Di terminal lain saat server aktif, gunakan database simulasi bersih untuk hasil yang dapat diulang. Tes integrasi dan browser membuat transaksi simulasi termasuk audit, laporan dan penarikan.

```sh
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm exec playwright install chromium webkit
pnpm test:integration
pnpm test:e2e
pnpm exec playwright test --browser=webkit
pnpm benchmark
pnpm audit --prod
```

Build terpisah dengan `pnpm build` ketika server berhenti. Jangan jalankan benchmark berulang dalam satu menit karena pembatas permintaan. `./scripts/restore-local.ps1` menghasilkan dump privat dan database pemulihan baru lalu membandingkan agregat. Simpan hasil pemulihan secara terpisah. Rollback aplikasi dengan kembali ke commit stabil di checkout terpisah, gunakan database hasil restore yang kompatibel, dan uji readiness serta alur inti sebelum pengalihan. Jangan menimpa database asal.

### Batas operasional

Mode simulasi memerlukan LOCAL_DEMO=yes dan DEMO_KEY acak. Jangan mengekspos server demo ke jaringan. Di luar demo, pisahkan database dan rahasia dari semua fixture, nonaktifkan LOCAL_DEMO, atur AUTH_ISSUER ke issuer Supabase Auth dengan JWKS asimetris, serta NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY untuk build web. Template email perlu mengirim kode OTP. Konfigurasi ini dan otorisasi provider belum diuji. Gunakan hanya peran server yang disetujui untuk akses tabel dengan RLS. Jangan pernah menaruh kunci layanan di frontend. Peran lokal pemilik cluster tidak cocok untuk deployment.

`apps/api/src/public.ts` dan `private.ts` memuat rute aktif. Satu produk mewakili satu varian. Cakupan area berdasarkan ID persis. Unggah bukti dinonaktifkan. Kontrak OpenAPI terbitan, persetujuan sumber eksternal, peninjauan keamanan, monitoring eksternal, staging dan rilis masih terbuka.

Pemeriksaan mencakup nama dan status privat delapan paket, UTF-8 dokumen baseline, tujuan tautan Markdown lokal ke berkas Markdown dan inventaris Turbo. Berkas `.gitkeep` mempertahankan direktori kosong di Git.

## Pilot checks

[Staging and synthetic workload](docs/runbooks/pilot-readiness.md)

## Changelog

| Version | Date | Change |
|---|---|---|
| 1.2.0 | 2026-12-22 | Papan harga responsif, tema, riwayat toko, estimasi dan cetak daftar, akses per peran, verifikasi Chromium dan WebKit |
| 1.1.0 | 2026-12-22 | Local demo, schema, public and authenticated flows, verification and recovery steps |
| 1.0.1 | 2026-12-21 | Added local workspace structure and verification instructions |
| 1.0.0 | 2026-12-20 | Initial approved product blueprint translated into implementation documentation |
