# Pilot Readiness Runbook · Staging, UTC & Synthetic Scale Checks

> **Navigasi:** [README](../../README.md) · [DevOps](../../DevOps.md) · [Testing](../../Testing.md) · [Pilot](../../Pilot.md) · [Phase 1 Evidence](../product/PHASE1-EVIDENCE.md)

**29 Desember 2026** · [QA lokal](../product/QA-2026-12-29.md) · Database Docker, skala sintetis, pemulihan, galeri, waktu UTC dan konfigurasi staging.

---

## 1. Local Synthetic Scale & Auth Verification

Gunakan **Node.js 24** (sama dengan CI), **pnpm 12.10.0**, dan **PostgreSQL 18**.

### Database Docker yang terpisah

Ikuti [instalasi awal](../../README.md#quick-start-lokal). Di PowerShell 7, jalankan skrip dari root. Server web dan API memakai port 3410 dan 3411. Hentikan server lama sebelum berganti database. Perubahan variabel lingkungan hanya memengaruhi proses yang dimulai sesudahnya.

| Perintah | Tujuan |
|---|---|
| `./scripts/docker-demo.ps1 up` | Mulai PostgreSQL loopback 55434 dan pilih `pangan_demo`. Volume menyimpan data sampai operator menghapusnya. |
| `./scripts/docker-demo.ps1 env` | Pilih kembali konfigurasi demo pada terminal baru. |
| `./scripts/docker-demo.ps1 pilot` | Buat database kosong, migrasikan dan jalankan skala pada port 3412 dengan build API lokal. |
| `./scripts/docker-demo.ps1 restore` | Dump `pangan_demo` dan pulihkan ke database baru. Bandingkan jumlah baris sembilan tabel saat tidak ada penulisan. Ini tidak membuktikan kesamaan isi tiap kolom. |
| `./scripts/docker-demo.ps1 operations` | Buat database sintetis sekali pakai untuk mutasi admin. Jalankan `pnpm start`. Di terminal kedua, jalankan `./scripts/docker-demo.ps1 env` dan `node scripts/operations.mjs --synthetic-writes` hanya jika port 3410 melayani database uji tadi. |
| `./scripts/docker-demo.ps1 gallery` | Buat `pd_gallery_<waktu>` dengan data baru agar observasi belum melewati 48 jam. Jalankan `pnpm start`, lalu `pnpm docs:gallery` di terminal kedua. |

Skrip galeri membuka Chromium pada loopback dan menulis ulang gambar di [galeri](../GALERI.md). Periksa bahwa semua data memang sintetis dan tidak ada catatan pribadi sebelum merekam. Jalankan `pnpm check:workspace` dan tinjau perubahan PNG di Git. Untuk menutup layanan, tekan Ctrl+C di terminal server lalu jalankan `./scripts/docker-demo.ps1 stop`. Database uji dan dump di kontainer tidak dibersihkan otomatis. Jangan menghapus volume atau kunci lama tanpa persetujuan.

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
```

> [!NOTE]
> Tes penandatanganan JWT (`apps/api/test/auth.test.ts`) menggunakan pasangan kunci sementara (*disposable key pairs*) untuk `ES256` dan `RS256` dengan klaim simulasi. Tidak ada pengiriman email atau panggilan ke layanan provider eksternal pada pengujian ini.

### Menjalankan Uji Skala Pilot (`pnpm test:pilot`)

1. Buat database lokal kosong baru dengan nama berawalan `pd_pilot_test_` diikuti angka (misalnya `pd_pilot_test_1`) pada `127.0.0.1:55434`.
2. Atur variabel lingkungan **hanya untuk proses pengujian** (jangan menimpa `.env` demo utama):
   - `DATABASE_URL=postgresql://postgres@127.0.0.1:55434/pd_pilot_test_1?schema=public`
   - `LOCAL_DEMO=yes`
   - `DEMO_KEY=<minimal-40-karakter-acak>`
   - Pastikan `AUTH_ISSUER` **tidak** disetel.
3. Jalankan migrasi lalu uji skala **tanpa** menjalankan `pnpm db:seed`:
   ```bash
   pnpm db:migrate
   pnpm test:pilot
   ```

**Perilaku & Asersi yang Diverifikasi (`apps/api/test/pilot.mjs`):**
- Menolak database yang sudah terisi dan memulai/menghentikan server API sendiri di port `3412`. Gunakan database kosong baru untuk setiap eksekusi.
- Menyisipkan `10 toko × 15 varian × 90 hari - 92 observasi = 13.408 baris` sintetis langsung melalui SQL (`now() - ...`) untuk menguji independensi stempel waktu PostgreSQL. Satu pasangan sengaja kosong (`MISSING`) dan satu pasangan hanya memiliki observasi lama (`STALE`).
- Dua halaman paginasi kursor `/prices?limit=100` harus menghasilkan tepat `149` observasi terbaru unik (`100 + 49`).
- Setiap `POST /comparisons` 15 item harus mengembalikan tepat `8` toko lengkap, `2` toko parsial (`MISSING` dan `STALE`), serta estimasi terendah `Rp151.620`.
- Menjalankan 20 pemanasan dan 80 permintaan terukur (20 klien serentak × 4 permintaan) termasuk decoding JSON serta asersi, dengan syarat **p95 baca publik (`/prices`) < 700 ms**.

> [!WARNING]
> Ini adalah pengujian beban lokal singkat untuk mendeteksi regresi kueri dan paginasi, bukan uji kapasitas produksi berkelanjutan.

---

## 2. Clock Discipline & Data Separation

- Setiap koneksi Prisma wajib menggunakan sesi **UTC** (`options: "-c timezone=UTC"` pada `PrismaPg`). Startup API dan skrip seed memverifikasi hal ini melalui `verifyClock()` terhadap sebuah instant `TIMESTAMPTZ` tetap (`2026-01-01 07:00:00+07` harus terbaca `2026-01-01T00:00:00.000Z`).
- Baris demo historis yang dibuat sebelum perbaikan ini dapat memiliki pergeseran lama. Simpan dataset lama secara terpisah dan bandingkan stempel waktu mentah terhadap observasi yang diketahui secara independen sebelum melakukan perbaikan; **jangan pernah** menambahkan offset 7 jam secara membabi buta.
- Validasi bahwa connection pooler cloud (seperti PgBouncer/Supabase pooler) mendukung opsi startup sesi UTC sebelum menggunakannya di staging.
- Pertahankan pemformatan tampilan waktu **WIB (`Asia/Jakarta`)** di antarmuka pengguna.

---

## 3. Staging Configuration Checklist (Non-Demo)

### Isolasi Layanan & Database
- [ ] Gunakan proyek/layanan terpisah yang disetujui pemilik beserta batas anggaran tertulis. Jangan pernah mengarahkan staging ke database demo maupun produksi.
- [ ] Gunakan peran database terbatas untuk runtime aplikasi, tinjau RLS (`002_access`), dan jalankan migrasi lewat koneksi berwenang terpisah.
- [ ] Jangan pernah menjalankan `pnpm db:seed` (akun/harga demo) di staging. Periksa backup sebelum menjalankan migrasi apa pun.

### Variabel & Runtime API (`apps/api`)
- [ ] Setel: `DATABASE_URL`, `AUTH_ISSUER` (persis origin HTTPS Supabase + `/auth/v1`), `PORT`, `NODE_ENV=production`.
- [ ] Setel `BIND_PUBLIC=yes` **hanya** jika berjalan di belakang ingress/reverse proxy berizin.
- [ ] Hapus/kosongkan `LOCAL_DEMO` dan `DEMO_KEY`.
- [ ] Jalankan `node apps/api/dist/main.js` dari root repositori.
- [ ] Probe `/api/v1/health/live` dan `/api/v1/health/ready` secara terpisah; periksa log terstruktur (`requestId`, `method`, template `path`, `status`, `ms`) bebas token/PII.

### Variabel & Build Web (`apps/web`)
- [ ] Setel: `API_BASE_URL` (origin HTTPS API saja), `NEXT_PUBLIC_SUPABASE_URL`, dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` (kunci klien publik saja).
- [ ] Build dari monorepo dengan root proyek web `apps/web`. Pastikan tidak ada request browser yang mengarah ke `localhost` dan tidak ada `DATABASE_URL` atau kunci layanan di bundle klien.

### Autentikasi & Verifikasi Operasional
- [ ] Login pilot menggunakan email *pre-enrolled*, template email OTP numerik, dan JWKS asimetris; nonaktifkan *public signups* di provider.
- [ ] Uji: kode OTP valid berhasil, kode kedaluwarsa ditolak, sesi habis memaksa login ulang, dan logout menghapus sesi tab. Catatan: verifikasi JWT berjalan offline sesudah JWKS diambil, sehingga pencabutan seketika access token yang sudah terbit tidak dijamin.
- [ ] Uji akun terpisah (pengguna vs pedagang), pencabutan keanggotaan toko, klaim peran, halaman terproteksi, header forwarding proxy, dan rate limit lintas klien nyata sebelum mengundang peserta.
- [ ] Lakukan latihan restore dan rollback secara terisolasi. Tidak ada peluncuran publik sampai persetujuan peserta, kualitas sumber data, pemantauan operasional, dan tinjauan akhir selesai.

---

## 4. Rollback Rule

Lakukan rollback ke deployment terverifikasi sebelumnya hanya apabila skema database masih kompatibel. Jika penanganan stempel waktu UTC mengalami regresi, **hentikan sementara publikasi harga dan perbandingan** hingga verifikasi UTC kembali lulus. Selalu pertahankan riwayat observasi dan jejak audit.
