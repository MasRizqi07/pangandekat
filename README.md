<div align="center">
  <img src="apps/web/public/icon.svg" alt="PanganDekat" width="76" height="76" />
  <h1>PanganDekat</h1>
  <p><strong>Berapa biaya belanja hari ini di tiap toko?</strong></p>
  <p>
    Bandingkan harga satu daftar belanja di beberapa toko. Periksa kapan harga dicatat dan berapa sisa anggaran setelah ongkos perjalanan.
  </p>

  <p>
    <a href="https://github.com/MasRizqi07/pangandekat/actions/workflows/ci.yml">
      <img src="https://github.com/MasRizqi07/pangandekat/actions/workflows/ci.yml/badge.svg" alt="CI Status" />
    </a>
    <img src="https://img.shields.io/badge/Status-Local_MVP_%C2%B7_Synthetic_Data-amber" alt="Status: Local MVP Synthetic Data" />
    <img src="https://img.shields.io/badge/Node.js-24_LTS_(CI)-339933?logo=nodedotjs&logoColor=white" alt="Node.js 24" />
    <img src="https://img.shields.io/badge/pnpm-12.10.0-F69220?logo=pnpm&logoColor=white" alt="pnpm 12.10.0" />
  </p>

  <p>
    <a href="docs/GALERI.md">Galeri layar</a> ·
    <a href="#fitur-utama">Fitur</a> ·
    <a href="#arsitektur-sistem">Arsitektur</a> ·
    <a href="#quick-start-lokal">Quick Start</a> ·
    <a href="#verifikasi--evidence-gate">Verifikasi</a> ·
    <a href="#peta-dokumentasi">Dokumentasi</a> ·
    <a href="#batas-operasional--status-saat-ini">Status &amp; Batasan</a>
  </p>
</div>

[![Papan harga PanganDekat dengan pencarian dan empat bahan di Surabaya, data simulasi](docs/screenshots/beranda.png)](docs/GALERI.md)

> [!IMPORTANT]
> **Demo lokal dengan data sintetis.** Nama toko, harga, akun, dan waktu di gambar berasal dari simulasi. Lihat [hasil QA 29 Desember](docs/product/QA-2026-12-29.md) dan [syarat pilot](Pilot.md) sebelum menilai kesiapan rilis.

## Belanja dengan batas Rp53.500

Dalam [contoh ini](docs/screenshots/bandingkan.png), pembeli memasukkan 1 kg beras, 1 kg telur, dan 250 g bawang merah. Dua dari tiga toko dengan harga lengkap masuk anggaran sebelum ongkos. Ongkos kosong tetap berarti belum diketahui. Masukkan angka nol untuk perjalanan gratis.

| Cek harga | Atur jumlah | Masukkan ongkos |
|:---:|:---:|:---:|
| [![Papan harga dalam tema gelap](docs/screenshots/malam.png)](docs/screenshots/malam.png) | [![Tiga bahan dan kontrol jumlah](docs/screenshots/belanja-ponsel.png)](docs/screenshots/belanja-ponsel.png) | [![Ongkos berbeda untuk setiap toko](docs/screenshots/ongkos.png)](docs/screenshots/ongkos.png) |

[Semua halaman dan peran](docs/GALERI.md) · [Rencana implementasi](docs/product/IMPLEMENTATION-PLAN.md) · [Cara menjalankan QA](Testing.md)

---

## Ringkasan Proyek

Pengeluaran pangan menyumbang porsi besar konsumsi rumah tangga Indonesia, sementara harga komoditas lokal bergerak dinamis antar waktu dan antar pedagang. Informasi harga agregat tingkat kota sering kali belum cukup untuk menjawab satu pertanyaan praktis: **jika saya membeli daftar belanja tertentu hari ini, berapa estimasi totalnya di masing-masing pedagang yang datanya lengkap dan masih baru?**

**PanganDekat** (nama kerja) menjawab kebutuhan tersebut sebagai alat bantu keputusan belanja berbasis bukti, bukan marketplace checkout, bukan otoritas harga resmi pemerintah, dan bukan jaminan stok atau harga termurah.

### Prinsip Desain & Rekayasa

- **Akurasi di atas volume:** hanya membandingkan varian dan satuan kanonik yang setara (`g` atau `ml`) dengan aritmetika integer `BigInt` pembulatan *half-up* per baris.
- **Kejujuran terhadap keterbatasan data:** harga di luar jendela 48 jam ditandai kedaluwarsa (`STALE`) dan dikecualikan dari peringkat terkini; pedagang dengan barang kurang dipisahkan sebagai opsi parsial dan tidak pernah dinyatakan termurah.
- **Berguna tanpa login:** eksplorasi harga, riwayat 30 hari, daftar belanja perangkat, perbandingan keranjang, dan cetak daftar dapat dipakai langsung oleh tamu. Akun hanya dibutuhkan untuk menyimpan daftar lintas sesi, mengirim laporan harga, atau mengakses portal peran.
- **Auditabilitas dan privasi sejak awal:** observasi harga bersifat *append-only*, laporan komunitas wajib melalui moderasi transaksional (*atomic publish*), RLS PostgreSQL mencabut akses langsung peran browser, dan data pribadi diminimalkan.

---

## Fitur Utama

| Area | Kapabilitas Terimplementasi (MVP Lokal) |
|---|---|
| **Eksplorasi Harga Publik** | Pemilihan wilayah manual (Surabaya dan Sukolilo), pencarian komoditas, filter satuan/kategori/harga terkini, tampilan kartu responsif, serta tema terang dan gelap yang tersimpan. |
| **Detail & Riwayat Harga** | Riwayat observasi hingga 30 hari per komoditas dengan filter toko, label sumber (`MERCHANT`, `COMMUNITY`, `SYNTHETIC`), stempel waktu WIB (disimpan UTC), dan indikator kesegaran 48 jam. |
| **Mesin Perbandingan Keranjang** | Perhitungan proporsional `BigInt` (`round_half_up`), pemisahan ketat opsi **Lengkap** vs **Parsial**, perbandingan berbasis total barang atau total dengan ongkos perjalanan per toko, dan sisa/kekurangan anggaran. |
| **Daftar Belanja & Cetak** | Penyusunan keranjang lokal untuk tamu (bertahan saat muat ulang), cetak daftar siap belanja tanpa login, serta simpan/ubah/arsipkan daftar ke akun setelah masuk. |
| **Pelaporan & Moderasi** | Pengiriman laporan harga dengan `Idempotency-Key`, antrean moderasi atomik (`approve`/`reject` dengan alasan wajib), pencegahan *self-approval*, dan pencegahan publikasi ganda akibat persaingan transaksi (*concurrency*). |
| **Portal Pedagang & Admin** | Pembaruan harga khusus pedagang sesuai keanggotaan toko aktif (*server-side scope*), riwayat harga toko, penarikan harga (*withdraw*) dengan alasan, manajemen wilayah/katalog/toko/keanggotaan, audit log, dan pencatatan permintaan privasi. |

---

## Arsitektur Sistem

PanganDekat dibangun sebagai **modular monolith** dalam monorepo pnpm + Turborepo untuk menjaga kecepatan pengembangan, kesederhanaan operasi, dan batas kontrak yang tegas.

```mermaid
flowchart LR
    U["Pengguna / Tamu / Pedagang / Moderator / Admin"] --> W["Next.js 16.5 Web & PWA\n(@pangandekat/web · :3410)"]
    W -->|"/api/v1/* rewrite / HTTPS"| A["NestJS 12.7 REST API\n(@pangandekat/api · :3411)"]

    subgraph Core["Modul Inti API"]
        direction TB
        PUB["PublicApi\n(Catalog, Prices, History, Comparisons)"]
        PRIV["PrivateApi + Guard\n(Lists, Reports, Merchant, Moderation, Admin)"]
        CMP["Pure Comparison Engine\n(BigInt Half-Up · 48h Freshness)"]
        AUTH["Auth Verifier\n(Local Demo / Supabase ES256 & RS256 JWKS)"]
    end

    A --> PUB
    A --> PRIV
    PUB --> CMP
    PRIV --> AUTH
    PUB --> DB[("PostgreSQL 18 + Prisma 7\n(:55434 lokal · UTC · RLS aktif)")]
    PRIV --> DB
```

### Tech Stack

| Lapisan | Teknologi | Versi Terverifikasi | Peran |
|---|---|---|---|
| **Monorepo** | pnpm + Turborepo | `pnpm 12.10.0` · `turbo 2.11.17` | Manajemen workspace 8 paket privat |
| **Frontend & PWA** | Next.js + React + TypeScript | `Next.js 16.5.3` · `React 19.3.1` · `TS ~5.9.3` | UI mobile-first, SSR/CSR, manifest PWA, tema terang/gelap |
| **Tipografi & Ikon** | Fontsource + Lucide | `Fraunces` · `Plus Jakarta Sans` · `lucide-react 1.94.0` | Tipografi angka tabular dan ikon antarmuka |
| **Backend API** | NestJS + Express + Zod | `NestJS 12.7.3` · `Express 5.3.0` · `Zod 4.6.7` | REST API `/api/v1`, validasi ketat, rate limit, `helmet` |
| **Autentikasi** | `jose` + Supabase JS | `jose 6.3.1` · `@supabase/supabase-js 2.120.1` | Verifikasi JWT JWKS (`ES256`/`RS256`) & mode demo lokal terisolasi |
| **Database & ORM** | PostgreSQL + Prisma (`adapter-pg`) | `PostgreSQL 18` · `Prisma 7.10.1` · `pg 8.23.1` | Penyimpanan relasional, migrasi SQL, RLS, jam sesi UTC |
| **Pengujian & QA** | Node Test + Playwright + Axe | `Playwright 1.66.1` · `@axe-core/playwright 4.14.1` | Unit, integrasi, skala pilot sintetis, E2E Chromium & WebKit, a11y |
| **Kualitas Kode** | ESLint + Prettier | `ESLint 9.39.5` · `Prettier 3.10.3` | Linting strict dan konsistensi format |

### Struktur Repositori

```text
pangandekat/
├── apps/
│   ├── web/                    # Next.js 16 App Router PWA (papan harga, planner, portal peran)
│   ├── api/                    # NestJS 12 REST API, skema Prisma, migrasi SQL, dan seed sintetis
│   └── worker/                 # Dicadangkan untuk background jobs P1 (notifikasi/impor terjadwal)
├── packages/
│   ├── api-client/             # Kontrak & klien API bersama (privat)
│   ├── types/                  # Definisi tipe bersama (privat)
│   ├── ui/                     # Paket komponen UI bersama (privat)
│   ├── validation/             # Skema validasi bersama (privat)
│   ├── eslint-config/          # Konfigurasi ESLint workspace
│   └── tsconfig/               # Konfigurasi TypeScript strict workspace
├── docs/
│   ├── screenshots/            # PNG dari browser lokal untuk README dan galeri
│   ├── product/                # Rencana implementasi, hasil QA dan bukti Phase 1
│   └── runbooks/               # Runbook staging, jam UTC, dan uji skala (pilot-readiness.md)
├── scripts/                    # Utilitas workspace, DB lokal Windows, restore drill, server & benchmark
├── tests/e2e/                  # Pengujian browser Playwright (design.spec.ts, site.spec.ts)
├── infrastructure/docker/      # PostgreSQL 18 untuk demo dan pengujian
└── .github/                    # Workflow CI GitHub Actions, template issue/PR, kebijakan keamanan
```

---

## Quick Start Lokal

### Prasyarat

- **Node.js 24 LTS** untuk mengikuti GitHub Actions. [Pengujian lokal 29 Desember](docs/product/QA-2026-12-29.md) menggunakan Node 22.23.4.
- **pnpm 12.10.0** (`corepack enable` atau `npm i -g pnpm@12.10.0`)
- **Docker Desktop** dengan Compose atau PostgreSQL 18 lokal

### Demo dengan Docker dan PowerShell 7

Pilih satu cara menjalankan PostgreSQL. Kedua cara memakai port 55434. Jalankan dari root repo di terminal yang sama. Compose menjalankan database, sedangkan Node menjalankan web dan API.

```powershell
pnpm install --frozen-lockfile
./scripts/docker-demo.ps1 up
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Buka [PanganDekat lokal](http://127.0.0.1:3410). Jalankan seed hanya pada database kosong. Saat membuka terminal baru, ulangi `./scripts/docker-demo.ps1 up` lalu `pnpm start` jika build sudah ada. Tekan Ctrl+C dan jalankan `./scripts/docker-demo.ps1 stop` untuk menghentikan layanan tanpa menghapus volume. Skrip menyimpan kunci di `.private/docker-demo.key` dan tidak menimpa `.env`. Lihat [runbook](docs/runbooks/pilot-readiness.md) untuk database terpisah bagi galeri, pengujian dan pemulihan.

### Menjalankan Demo di Windows (PowerShell)

Skrip `./scripts/local-db.ps1` membuat cluster PostgreSQL terisolasi di `.private/pg` pada port `55434` dan menulis `.env` lokal dengan `DEMO_KEY` acak. Kedua lokasi tersebut otomatis diabaikan oleh `.gitignore`.

```powershell
# 1. Instal dependensi dengan lockfile terkunci dan cek integritas workspace
pnpm install --frozen-lockfile
pnpm check:workspace

# 2. Inisialisasi dan jalankan cluster PostgreSQL lokal terisolasi (.private/pg)
./scripts/local-db.ps1

# 3. Generate Prisma Client, terapkan migrasi, dan isi data sintetis demo
pnpm db:generate
pnpm db:migrate
pnpm db:seed

# 4. Build dan jalankan server Web + API
pnpm dev
```

Setelah server aktif, buka **[http://127.0.0.1:3410](http://127.0.0.1:3410)**.

| Layanan | Alamat Lokal | Catatan |
|---|---|---|
| **Web PWA (Next.js)** | `http://127.0.0.1:3410` | Meneruskan `/api/v1/*` ke server API lokal |
| **REST API (NestJS)** | `http://127.0.0.1:3411/api/v1` | Terikat ke loopback saja pada mode demo |
| **PostgreSQL 18** | `127.0.0.1:55434` | Volume Docker atau cluster di `.private/pg` dengan sesi UTC |

<details>
<summary><strong>Menjalankan ulang setelah restart &amp; menghentikan layanan</strong></summary>

Jika build sebelumnya masih tersedia setelah reboot komputer:

```powershell
./scripts/local-db.ps1
pnpm start
```

Untuk menghentikan server, tekan `Ctrl+C` di terminal. Setelah server berhenti, matikan cluster PostgreSQL lokal dengan:

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe' -D .private/pg -m fast stop
```

</details>

<details>
<summary><strong>Menjalankan di Linux / macOS (atau PostgreSQL mandiri)</strong></summary>

1. Pastikan PostgreSQL 18 aktif pada `127.0.0.1:55434` (atau sesuaikan `DATABASE_URL` ke host `127.0.0.1`/`localhost`).
2. Buat file `.env` lokal (jangan pernah commit):
   ```env
   LOCAL_DEMO=yes
   DEMO_KEY=<minimal-40-karakter-acak>
   DATABASE_URL=postgresql://postgres@127.0.0.1:55434/postgres?schema=public
   ```
3. Jalankan:
   ```bash
   pnpm install --frozen-lockfile
   pnpm check:workspace
   pnpm db:generate
   pnpm db:migrate
   pnpm db:seed
   pnpm dev
   ```

</details>

### Panduan Eksplorasi Fitur & Persona Demo

Pada mode `LOCAL_DEMO=yes`, aplikasi menyediakan 5 persona simulasi (`Pengguna`, `Pedagang`, `Moderator`, `Admin`, `Pengguna lain`) dengan 12 komoditas sintetis dan 6 toko simulasi di wilayah **Surabaya** serta **Sukolilo, Surabaya**.

| Persona Demo | Peran Server | Skenario Pengujian Utama |
|---|---|---|
| **Tamu (tanpa login)** | Publik | Pilih Surabaya, saring bahan, lihat riwayat 30 hari, atur jumlah dan anggaran, bandingkan cakupan toko, ubah ongkos perjalanan, lalu cetak daftar. |
| **Pengguna** | `USER` | Simpan/ubah/arsipkan daftar belanja sendiri, kirim laporan harga baru (berstatus `PENDING`), dan ajukan permintaan privasi. |
| **Pedagang** | `USER` + anggota toko aktif | Perbarui harga hanya pada toko yang ditugaskan (`PATCH /merchants/:id/prices`) dan lihat riwayat pembaruan toko sendiri. |
| **Moderator** | `MODERATOR` | Tinjau antrean laporan komunitas, setujui atau tolak dengan alasan wajib. Pembuat laporan tidak dapat menyetujui laporannya sendiri. |
| **Admin** | `ADMIN` | Tarik harga (*withdraw*) dengan alasan, kelola wilayah/katalog/toko/keanggotaan pedagang, dan pantau audit log serta cakupan data. |

> [!NOTE]
> Data simulasi mengikuti aturan kesegaran 48 jam. Jika seluruh harga demo telah kedaluwarsa karena selisih hari, gunakan portal **Pedagang** untuk menambahkan observasi baru atau buat ulang database demo kosong sebelum menjalankan `pnpm db:seed`.

---

## Verifikasi & Evidence Gate

Seluruh skrip verifikasi dapat direproduksi dari root repositori. Untuk tes integrasi dan browser, jalankan pada terminal terpisah saat server demo aktif dengan database simulasi bersih.

```bash
# Kualitas statis, integritas workspace & unit test (offline)
pnpm check:workspace
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build

# Integrasi, E2E lintas browser (Chromium & WebKit), skala pilot & audit
pnpm exec playwright install chromium webkit
pnpm test:integration
pnpm test:e2e
pnpm exec playwright test --browser=webkit
pnpm benchmark
pnpm audit --prod
```

### Ringkasan Cakupan Pengujian

| Suite | Perintah | Cakupan Utama |
|---|---|---|
| **Workspace & Docs** | `pnpm check:workspace` | Memeriksa paket privat, UTF-8, jalur lokal, tautan ke judul dan berkas PNG galeri. |
| **Galeri** | `pnpm docs:gallery` | Merekam ulang layar, memeriksa lebar halaman dan menjalankan axe. Gunakan [database khusus](docs/runbooks/pilot-readiness.md). |
| **Unit Tests** | `pnpm test` | 11 kasus uji: validasi issuer HTTPS & verifikasi JWT `ES256`/`RS256` offline (`auth.test.ts`), aritmetika `BigInt` half-up, batas tepat 48 jam, ongkos nol vs kosong, seri deterministik, dan normalisasi UUID (`compare.test.ts`). |
| **Integration Tests** | `pnpm test:integration` | Alur penuh pada DB terisolasi: perbandingan publik, auth, isolasi kepemilikan daftar, pencabutan keanggotaan, moderasi atomik anti-duplikat, dan paginasi kursor (`api.test.mjs`). |
| **Synthetic Pilot Scale** | `pnpm test:pilot` | 10 toko × 15 varian × 90 hari = 13.408 observasi sintetis dengan stempel waktu PostgreSQL UTC independen; 20 klien serentak memverifikasi p95 baca publik <700 ms (lihat [pilot-readiness.md](docs/runbooks/pilot-readiness.md)). |
| **Browser E2E & A11y** | `pnpm test:e2e` & `--browser=webkit` | Tema, keyboard, cetak, anggaran, urutan harga, data terlambat, perpindahan wilayah, otorisasi, paginasi dan axe. |
| **Recovery Drill (Windows)** | `./scripts/restore-local.ps1` | Dump format custom dan restore ke database pemulihan baru, lalu membandingkan 8 agregat data tanpa menimpa database sumber. |

> [!TIP]
> [Workflow CI](.github/workflows/ci.yml) memakai Node 24 dan PostgreSQL 18 untuk pemeriksaan statis, build, unit, skala sintetis, integrasi, Chromium dan WebKit. Audit dependensi, benchmark, galeri dan pemulihan Docker dijalankan terpisah. Cocokkan hasil CI dengan SHA cabang yang ditinjau.

---

## Peta Dokumentasi

Dokumen baseline proyek tetap ditempatkan di root repositori (dan diverifikasi otomatis oleh `scripts/check-workspace.mjs`), dilengkapi dengan runbook serta bukti teknis di direktori [docs/README.md](docs/README.md).

### 1. Produk, Riset & Perencanaan

| Dokumen | Fokus & Otoritas |
|---|---|
| [Context.md](Context.md) | Memori kanonik proyek, prinsip produk, kosakata domain, dan batas kontrak ruang lingkup |
| [PRD.md](PRD.md) | Kebutuhan fungsional (`FR-01` sampai `FR-22`), kebutuhan non-fungsional (`NFR-01` sampai `NFR-10`), dan aturan bisnis |
| [Research.md](Research.md) | Bukti riset pustaka (Kementan, Pemkot Surabaya, BI PIHPS, APJII, BPS), register hipotesis (`H1` sampai `H6`), dan panduan wawancara |
| [Roadmap.md](Roadmap.md) | Peta milestone 16 minggu (`M0` sampai `M12`), jalur kritis, tata kelola anggaran, dan register risiko |
| [Backlog.md](Backlog.md) | Daftar pekerjaan terprioritas (`PD-001` sampai `PD-303`) beserta status implementasi lokal vs gerbang terbuka |
| [Pilot.md](Pilot.md) | Protokol validasi lapangan Surabaya, rekrutmen berizin, pencatatan survei, dan kriteria *go/revise/stop* |
| [MASTER_IMPLEMENTATION_PLAN.md](MASTER_IMPLEMENTATION_PLAN.md) | Rencana transisi dari demo lokal menuju pilot Surabaya berbasis bukti |

### 2. Arsitektur, Data & Antarmuka

| Dokumen | Fokus & Otoritas |
|---|---|
| [Architecture.md](Architecture.md) | Model 12 lapisan rekayasa, batas modul NestJS, diagram urutan, semantik kegagalan, dan gerbang skala |
| [ADRs.md](ADRs.md) | Catatan keputusan arsitektur (`ADR-001` sampai `ADR-016`), trade-off, dan pemicu peninjauan ulang |
| [Database.md](Database.md) | ERD logis, rekonsiliasi skema Prisma aktual (9 tabel + RLS + migrasi), aturan integritas, indeks, dan retensi |
| [API.md](API.md) | Kontrak REST `/api/v1`, amplop respons/galat standar, batas laju, dan pemetaan rute aktif |
| [Data_Engineering.md](Data_Engineering.md) | Taksonomi sumber, pipeline ingesti, ontologi komoditas, formula aritmetika `BigInt`, dan metrik kualitas data |
| [Design.md](Design.md) | Arsitektur informasi, alur pengguna (`F1` sampai `F5`), spesifikasi layar responsif, dan salinan UI bahasa Indonesia |
| [Design_System.md](Design_System.md) | Token warna terang/gelap terimplementasi, tipografi, skala ruang, kontrak komponen, dan daftar periksa WCAG 2.2 AA |

### 3. Keamanan, Pengujian, Operasi & Tata Kelola

| Dokumen | Fokus & Otoritas |
|---|---|
| [Security.md](Security.md) | Model ancaman (`T01` sampai `T18`), matriks RBAC, pengerasan aplikasi, privasi (acuan UU PDP), dan runbook insiden |
| [Testing.md](Testing.md) | Piramida pengujian, 36 kasus uji kritis (`TC-01` sampai `TC-36`), performa, aksesibilitas, dan evidence gate |
| [DevOps.md](DevOps.md) | Topologi cloud target (Vercel, Railway, Supabase), pipeline CI/CD, pemantauan, dan pemulihan bencana |
| [docs/runbooks/pilot-readiness.md](docs/runbooks/pilot-readiness.md) | Runbook verifikasi skala sintetis, konsistensi jam UTC, dan konfigurasi staging non-demo |
| [docs/product/PHASE1-EVIDENCE.md](docs/product/PHASE1-EVIDENCE.md) | Log mentah dan catatan audit verifikasi Phase 1 |
| [AGENTS.md](AGENTS.md) | Aturan kerja dan standar rekayasa untuk kontributor manusia dan agen AI |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Panduan kontribusi, gaya commit, alur PR, dan standar pembuktian |
| [CHANGELOG.md](CHANGELOG.md) | Riwayat perubahan proyek terstruktur per versi |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Kode etik komunitas dan kolaborasi repositori |
| [.github/SECURITY.md](.github/SECURITY.md) | Kebijakan pelaporan kerentanan keamanan repositori |

---

## Batas Operasional & Status Saat Ini

### Aturan Konfigurasi Non-Demo

- Mode simulasi hanya aktif jika `LOCAL_DEMO=yes`, `NODE_ENV !== "production"`, `DATABASE_URL` menunjuk `127.0.0.1`/`localhost`, `DEMO_KEY` minimal 40 karakter, dan `AUTH_ISSUER` kosong. **Jangan pernah mengekspos server demo ke jaringan publik.**
- Di luar mode demo, server menolak melayani database yang masih berisi profil demo atau observasi `SYNTHETIC`.
- Lingkungan staging/pilot wajib menggunakan database dan rahasia terpisah, `AUTH_ISSUER` HTTPS kanonik Supabase (`/auth/v1`), template email OTP numerik, serta peran database terbatas (bukan superuser pemilik cluster). Jangan menaruh kunci layanan atau `DATABASE_URL` pada variabel `NEXT_PUBLIC_*`.

### Hal yang Masih Terbuka (Belum Terverifikasi)

1. **Riset & Validasi Lapangan:** wawancara 15 sampai 20 pengguna, perekrutan 5 sampai 10 pedagang berizin, dan pengujian kegunaan prototipe (`PD-001` sampai `PD-006`).
2. **Keabsahan Sumber & Merek:** pemeriksaan merek/domain *PanganDekat* dan izin pemanfaatan data referensi eksternal (PIHPS/Bapanas).
3. **Integrasi Cloud & Keamanan Lanjutan:** uji live Supabase Auth OTP + JWKS, spesifikasi OpenAPI terbitan, unggah bukti privat (saat ini dinonaktifkan sesuai `PD-026`), pemantauan eksternal (Sentry/uptime), deployment staging, dan pilot dua minggu (`PD-033` sampai `PD-034`).

### Urutan Otoritas Dokumen

Jika terdapat perbedaan antar dokumen: keputusan ADR yang disetujui dan kriteria penerimaan PRD berversi mengungguli diagram deskriptif, sementara kode terverifikasi dan bukti pengujian aktual menandai setiap dokumen yang perlu diperbarui. Kontrol keamanan dan akurasi data tidak boleh dilemahkan secara diam-diam.

---

## Riwayat Singkat

Lihat catatan lengkap di [CHANGELOG.md](CHANGELOG.md).

| Versi | Tanggal | Ringkasan |
|---|---|---|
| **Belum dirilis** | 2026-12-29 | Filter anggaran, urutan waktu dan cakupan toko, portal pedagang, paginasi privat, Docker dan [galeri](docs/GALERI.md) |
| **1.3.0** | 2026-12-25 | Pembaruan menyeluruh dokumentasi GitHub, diagram Mermaid, rekonsiliasi skema/API aktual, serta panduan kontribusi dan template komunitas |
| **1.2.1** | 2026-12-22 | Penguatan perbandingan regional, paginasi kursor, jaminan UTC PostgreSQL, uji skala sintetis 13.408 baris, dan pemulihan proxy read sementara |
| **1.2.0** | 2026-12-22 | Papan harga responsif, tema terang/gelap, riwayat toko, estimasi dan cetak daftar, portal peran, serta verifikasi Chromium dan WebKit |
| **1.1.0** | 2026-12-22 | MVP demo lokal, skema Prisma & RLS, alur publik/terautentikasi, serta skrip verifikasi dan pemulihan |
| **1.0.0** | 2026-12-20 | Blueprint produk dan paket dokumentasi baseline awal |
