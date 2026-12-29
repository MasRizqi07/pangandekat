# Security, Privacy and Threat Model | PanganDekat

[Uji akses dan mutasi sintetis](docs/product/QA-2026-12-29.md) mencakup alur anggota toko dan penarikan harga. Gunakan database terpisah untuk rekaman. Tinjau gambar akun dan riwayat sebelum publikasi karena label simulasi saja tidak menjamin isi bebas data pribadi.

> **Navigasi:** [README](README.md) · [Security Policy](.github/SECURITY.md) · [Architecture](Architecture.md) · [Database](Database.md) · [API](API.md) · [Testing](Testing.md)

**Version:** 1.1.0 | **Updated:** 2026-12-25 | **Status:** Core Local Controls & Offline Auth Verification Implemented · Live Staging Auth, External Audit & Privacy Notice Finalization Pending

> [!IMPORTANT]
> Kontrol keamanan inti telah diterapkan di kode lokal (`helmet`, rate limiting, validasi Zod `strictObject`, RLS PostgreSQL + pencabutan hak peran browser, verifikasi JWT JWKS `ES256`/`RS256` teruji offline, guard peran/kepemilikan, serta isolasi mode demo). Namun, **verifikasi OTP/JWKS live Supabase, tinjauan keamanan pra-pilot, dan legal review UU PDP masih berstatus terbuka**. Dokumen ini bukan sertifikasi keamanan atau kepatuhan hukum.

---

## 1. Scope and Objectives

Melindungi identitas pengguna, integritas data harga, batas kewenangan pedagang dan moderator, kerahasiaan laporan serta bukti, serta ketersediaan layanan. PanganDekat meminimalkan pengumpulan data pribadi dan mengandalkan pustaka kriptografi standar (`jose`) serta penyedia identitas terkelola (Supabase Auth), bukan skema kriptografi kustom.

---

## 2. Assets & Trust Boundaries

```mermaid
flowchart LR
    B["Browser / PWA\n(Untrusted Client)"] -->|Boundary 1: HTTPS + Headers| W["Next.js Web Proxy"]
    W -->|Boundary 2: Rate Limit + Zod + JWT| A["NestJS API\n(PublicApi & PrivateApi)"]
    A -->|Boundary 3: Asymmetric JWKS ES256/RS256| I["Supabase Auth Issuer"]
    A -->|Boundary 4: Parameterized Prisma + RLS| D[("PostgreSQL 18\n(Restricted Role + UTC)")]
    E["External / Field Sources"] -->|Boundary 5: Quarantine & Moderation| A
```

| Aset | Sensitivitas | Kontrol Utama |
|---|---|---|
| **Harga & katalog publik terpublikasi** | Publik, integritas kritis | Provenans sumber, audit, observasi *append-only*, penarikan eksplisit |
| **Profil, daftar tersimpan & anggaran** | Privat | Isolasi kepemilikan sisi server (`userId`), tanpa cache publik, data minimal |
| **Laporan komunitas & bukti** | Terbatas | ACL pelapor/moderator, storage privat (upload dimatikan di P0 per `PD-026`) |
| **Keanggotaan pedagang (`Member`)** | Terbatas | Grant/revoke oleh Admin, cek keanggotaan aktif per toko + audit |
| **Token, rahasia & kredensial DB** | Sangat rahasia | Secret store terpisah, token berumur pendek, nol logging/klien |
| **Audit & log operasional** | Terbatas | Redaksi PII/token, *append-only*, akses dibatasi |
| **Backup & restore** | Terbatas | Kontrol akses, enkripsi provider, latihan restore terisolasi |

---

## 3. Threat Register (`T01`–`T18`)

| ID | Ancaman | Dampak | Mitigasi & Status Pengujian |
|---|---|---|---|
| `T01` | IDOR / BOLA pada daftar tersimpan | Kebocoran/ubah data pribadi | Cek `userId` di server + tes ID asing (`api.test.mjs`) |
| `T02` | Pemalsuan `userId`/peran dari klien | Eskalasi hak akses | Principal selalu dari JWT/sesi + lookup `Profile` server |
| `T03` | Perubahan harga lintas pedagang | Kerusakan integritas harga | Cek `Member` aktif + `SELECT ... FOR UPDATE`; tes anggota dicabut & asing |
| `T04` | Aksi admin tidak sah | Manipulasi katalog/peran | Guard `admin()` ketat + audit; tes matriks peran |
| `T05` | Laporan palsu & spam | Misinformasi & beban moderasi | Rate limit, `Idempotency-Key`, status awal `PENDING`, keputusan manusia |
| `T06` | Moderasi ganda / *self-approval* | Publikasi harga dobel | Tolak `userId === actor` (`403`), `updateMany WHERE status='PENDING'`, FK `reportId` unik |
| `T07` | Injeksi / keracunan sumber data | Harga salah di katalog | Ingesti berizin, validasi satuan/waktu, filter `SYNTHETIC` di non-demo |
| `T08` | SQL Injection / XSS | Kompromi akun & data | Prisma parameterized + `Prisma.sql`, Zod strict, `helmet()`, header `nosniff`/`DENY` |
| `T09` | Unggahan berbahaya / path traversal | Kompromi storage/server | Upload bukti dinonaktifkan secara eksplisit di P0 (`PD-026`) |
| `T10` | Replay / kedaluwarsa token | Penyalahgunaan sesi | Verifikasi `iss`, `aud="authenticated"`, `exp`, `iat`, `sub` UUID, `ES256`/`RS256` (`auth.test.ts`) |
| `T11` | Misconfig CORS / CSRF | Penyalahgunaan lintas situs | Origin allowlist ketat; mode demo menolak request `cross-site` dan host non-loopback |
| `T12` | Kebocoran rahasia di repo/klien/log | Kompromi infrastruktur | `.gitignore` blokir `.env*`/`*.key`/`*.pem`, log hanya metadata permintaan |
| `T13` | Penyalahgunaan kueri / DoS | Gangguan layanan | Batas body `64kb`, paginasi maks `100`, keranjang maks `30` item, rate limit per rute |
| `T14` | Akses database langsung tanpa izin | Kebocoran tabel privat | Migrasi `002_access` aktifkan RLS & `REVOKE ALL` dari peran `anon` dan `authenticated` |
| `T15` | Penyalahgunaan privasi lokasi/bukti | Paparan identitas warga | Tanpa paksaan geolokasi (`Permissions-Policy: geolocation=()`), endpoint `/privacy-requests` |
| `T16` | Kerentanan rantai pasok dependensi | Kompromi aplikasi | `--frozen-lockfile`, `pnpm audit --prod` (0 kerentanan pada bukti Phase 1) |
| `T17` | Kesalahan backup atau migrasi | Kehilangan data | Migrasi SQL terkelola, restore drill lokal teruji, isolasi lingkungan wajib |
| `T18` | Peringkat harga menyesatkan | Salah keputusan pengguna | Peringkat khusus keranjang lengkap & segar (<=48 jam), label simulasi & batas jelas |

---

## 4. Authentication & Authorization Matrix

### Verifikasi Token (`apps/api/src/modules/auth/verify.ts`)
- Di luar mode `LOCAL_DEMO=yes`, `AUTH_ISSUER` wajib berupa URL HTTPS kanonik Supabase yang diakhiri `/auth/v1` (tanpa trailing slash, query, atau kredensial URL).
- Verifikasi menggunakan `jose` (`createRemoteJWKSet` + `jwtVerify`) khusus algoritma asimetris **`ES256`** dan **`RS256`** dengan pemeriksaan `issuer`, `audience: "authenticated"`, `role: "authenticated"`, penolakan `is_anonymous === true`, klaim `exp`/`iat`/`sub` UUID valid, serta *fail closed* bila gagal.
- Mode demo lokal menolak dijalankan bila `NODE_ENV=production`, `DATABASE_URL` non-loopback, `DEMO_KEY < 40` karakter, atau `AUTH_ISSUER` aktif. Mode non-demo juga menolak startup jika mendeteksi profil demo atau baris `SYNTHETIC` di database.

### Matriks RBAC Server-Side

| Aksi | Tamu | `USER` | Anggota Toko Aktif | `MODERATOR` | `ADMIN` |
|---|---|---|---|---|---|
| Jelajah harga, riwayat & perbandingan | Ya | Ya | Ya | Ya | Ya |
| Daftar tersimpan & permintaan privasi sendiri | Tidak | Milik sendiri | Milik sendiri | Milik sendiri | Milik sendiri |
| Kirim & cek laporan komunitas | Tidak | Milik sendiri | Milik sendiri | Milik sendiri | Milik sendiri |
| Perbarui harga & riwayat toko | Tidak | Tidak | Toko ditugaskan saja | Tidak (kecuali ditugaskan) | Tidak (kecuali ditugaskan) |
| Tinjau & putuskan antrean moderasi | Tidak | Tidak | Tidak | Ya (bukan laporan sendiri) | Ya (bukan laporan sendiri) |
| Lihat log audit | Tidak | Tidak | Tidak | Ya | Ya |
| Tarik harga (`withdraw`), kelola katalog/wilayah/toko/keanggotaan | Tidak | Tidak | Tidak | Tidak | Ya |

---

## 5. Application Hardening Summary

- **Web Security Headers (`apps/web/next.config.mjs`):** `poweredByHeader: false`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy: geolocation=(), camera=(), microphone=()`.
- **API Hardening (`apps/api/src/main.ts`):** `helmet()`, `Cache-Control: private, no-store`, `json({ limit: "64kb" })`, rate limiter global & khusus (`/comparisons`, `/price-reports`), pengikatan host default `127.0.0.1` (hanya `0.0.0.0` bila non-demo + `BIND_PUBLIC=yes` di belakang ingress berizin), serta pesan galat terstandar tanpa stack trace atau detail SQL.

---

## 6. Privacy & Data Lifecycle

- Data yang dikumpulkan dibuat seminimal mungkin: UUID subject auth, daftar belanja tersimpan sukarela, dan laporan harga. PanganDekat tidak meminta data rekening bank, KTP, alamat rumah, atau geolokasi presisi persisten.
- Sebelum pilot nyata, pemilik proyek perlu menetapkan pemberitahuan privasi final, kontak pengelola data, dasar pemrosesan yang sah, prosedur respons `Akses`/`Koreksi`/`Penghapusan`, dan jadwal retensi dengan memperhatikan prinsip **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)**.

---

## 7. Incident Response Runbook

1. **Deteksi & Klasifikasi:** catat waktu (UTC), `requestId`, dan dampak tanpa menuliskan PII.
2. **Isolasi (Containment):** cabut kredensial/keanggotaan terdampak, nonaktifkan rute/sumber bermasalah, atau hentikan publikasi harga. Operasi destruktif wajib disetujui pemilik.
3. **Preservasi Bukti:** simpan log dan jejak audit pada penyimpanan terbatas; jangan pernah menghapus riwayat untuk menutupi insiden.
4. **Remediasi & Verifikasi:** perbaiki akar masalah, tambah tes regresi, rotasi rahasia bila relevan, uji di staging, dan lakukan pemulihan data hanya lewat rencana terverifikasi.
5. **Tindak Lanjut Insiden Integritas Harga:** tarik observasi terdampak melalui `/admin/observations/:id/withdraw` dengan alasan eksplisit, evaluasi sumber terkait, dan komunikasikan koreksi secara jujur.

---

## 8. Pre-Pilot Security Checklist

- [x] Verifier JWT asimetris (`ES256`/`RS256`) dan validasi issuer HTTPS diuji offline (`auth.test.ts`).
- [x] RLS PostgreSQL dan pencabutan hak `anon`/`authenticated` diterapkan pada seluruh 9 tabel (`002_access`).
- [x] Tes negatif kepemilikan daftar, pencabutan keanggotaan toko, *self-approval*, dan moderasi serentak lulus (`api.test.mjs`).
- [x] `pnpm audit --prod` bersih pada bukti Phase 1 dan upload bukti dinonaktifkan aman (`PD-026`).
- [ ] Verifikasi live OTP/JWKS Supabase pada lingkungan staging non-demo.
- [ ] Review CORS/reverse proxy, batas laju lintas klien nyata, pemberitahuan privasi final, dan audit keamanan pra-pilot.
