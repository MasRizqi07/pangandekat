# Implementation Backlog | PanganDekat

Lihat [pemetaan tugas ke tahap dan uji](docs/product/IMPLEMENTATION-PLAN.md) dan [bukti per tahap](docs/product/QA-2026-12-29.md). Cakupan uji lokal belum menutup pekerjaan lapangan.

> **Navigasi:** [README](README.md) · [Roadmap](Roadmap.md) · [PRD](PRD.md) · [Master Plan](MASTER_IMPLEMENTATION_PLAN.md) · [Phase 1 Evidence](docs/product/PHASE1-EVIDENCE.md)

**Version:** 1.1.0 | **Updated:** 2026-12-25 | **Status:** Local MVP Slice & Synthetic Scale Verified · Discovery, Live Provider & Pilot Gates Open

> [!IMPORTANT]
> **Ringkasan Status Aktual (per commit `8560e7b`):**
> - **`PD-001`–`PD-006`:** Masih **terbuka** untuk riset lapangan primer, kalibrasi kebijakan varian, uji kegunaan terpandu, dan review akhir. Pemilik menyetujui implementasi teknis paralel.
> - **`PD-007`–`PD-017`:** **Slice lokal terverifikasi.** Monorepo, dua migrasi SQL + RLS, seed sintetis, eksplorasi publik, paginasi kursor, perbandingan `BigInt`, anggaran, cetak daftar, dan CI berjalan (staging & publikasi OpenAPI masih terbuka).
> - **`PD-018`–`PD-027`:** **Cakupan lokal & offline terverifikasi.** Peran, kepemilikan daftar, moderasi atomik, keanggotaan toko, verifikasi JWKS `ES256`/`RS256` offline, dan E2E Chromium + WebKit lulus. OTP/JWKS live Supabase dan perangkat fisik nyata belum diuji. Upload bukti dinonaktifkan sesuai `PD-026`.
> - **`PD-028`–`PD-032`:** **Bukti lokal tersedia.** Uji skala pilot sintetis 13.408 baris (`pnpm test:pilot`), benchmark lokal, audit dependensi, dan restore drill Windows terisolasi lolos. Staging cloud, pemantauan eksternal, dan tinjauan keamanan akhir masih terbuka.
> - **`PD-033`–`PD-034` & P1–P3:** Terkunci sampai persetujuan pilot, sumber data berizin, dan kesiapan staging selesai.

---

## 1. Planning Conventions

Epic `E0` sampai `E9` selaras dengan milestone di [Roadmap.md](Roadmap.md). Prioritas `P0`/`P1`/`P2`/`P3` mengacu pada [PRD.md](PRD.md). Story points adalah estimasi ukuran relatif, bukan jaminan jam kerja. Setiap item memerlukan bukti penerimaan dan pengujian yang relevan sebelum dinyatakan `Done`.

---

## 2. Ordered P0 Backlog

| ID | Work Item | Depends On | Status Aktual | Acceptance Evidence | Pts |
|---|---|---|---|---|---:|
| `PD-001` | Wawancara pengguna; petakan alur belanja saat ini | none | Open | 15 sampai 20 catatan anonim; bukti masalah berulang dan jawaban negatif | 3 |
| `PD-002` | Sampel pedagang & tinjauan izin sumber data | none | Open | 5 sampai 10 calon mitra & jalur persetujuan; sampel satuan aktual; status izin sumber resmi | 5 |
| `PD-003` | Tinjauan kompetitor & hipotesis (`H1`–`H6`) | `001`, `002` | Open | Memo keputusan *go/revise/stop* beserta referensi sumber | 3 |
| `PD-004` | Validasi prototipe discovery -> basket -> compare | `003` | Open (UI lokal siap diuji) | Alur mobile/desktop; tugas terpandu; bukti pemahaman stale/parsial | 5 |
| `PD-005` | Tetapkan kamus varian & kebijakan kesegaran | `002`, `003` | Open (baseline 48 jam di kode) | Varian setara, aturan konversi, dataset sampel, versi kebijakan | 3 |
| `PD-006` | Review arsitektur, keamanan & kontrak API | `003`, `005` | Open | ADR, kontrak skema/API, tinjauan ancaman, asumsi biaya | 3 |
| `PD-007` | Inisialisasi monorepo pnpm + web/API | `006` | Local Verified | Install deterministik, `check:workspace`, lint/type/build, README | 5 |
| `PD-008` | DB lokal & migrasi Prisma baseline (+ RLS) | `007` | Local Verified | Migrasi terisolasi (`001_init`, `002_access`), constraints, jam UTC | 5 |
| `PD-009` | CI & kerangka staging | `007`, `008` | CI Verified · Staging Open | CI PR checks (Node 24, PG 18, Chromium, WebKit), health endpoints | 5 |
| `PD-010` | Baca wilayah/katalog/varian + seed admin | `005`, `008` | Local Verified | DTO ketat, constraints data, tes tamu wilayah/katalog | 5 |
| `PD-011` | Metadata pedagang & skema sumber | `008`, `010` | Local Verified | Pedagang aktif per wilayah, pemisahan `sourceKind` | 3 |
| `PD-012` | Kueri observasi, riwayat 30 hari & kesegaran | `010`, `011` | Local Verified | Urutan terbaru deterministik, batas 48 jam inklusif, uji penarikan | 5 |
| `PD-013` | Eksplorasi harga publik & halaman detail | `012`, `004` | Local Verified | Ponsel/desktop, tanpa login, sumber/waktu/satuan/empty states | 5 |
| `PD-014` | Mesin perbandingan keranjang murni (`BigInt`) | `012`, `005` | Local Verified | Pembulatan *half-up*, stale/missing/parsial, ongkos `null` vs `0` | 8 |
| `PD-015` | Endpoint perbandingan & klien terketik | `014` | Local Verified | Request terbatas (1–30 item), kontrak ketat, rate limit | 5 |
| `PD-016` | UI daftar belanja tamu, anggaran & cetak | `013`, `015` | Local Verified | Tambah/ubah/hapus, tahan refresh, anggaran & cetak tanpa login | 5 |
| `PD-017` | Layar perbandingan lengkap vs parsial | `015`, `016` | Local Verified | Rincian baris, batas data, ongkos per toko, E2E Chromium/WebKit | 5 |
| `PD-018` | Integrasi Supabase Auth & API guards | `007`, `006` | Partial (Offline JWKS Verified) | Verifikasi `ES256`/`RS256` offline lolos; uji OTP live staging terbuka | 5 |
| `PD-019` | Persistensi daftar tersimpan & anggaran milik sendiri | `016`, `018`, `008` | Local Verified | CRUD kepemilikan, arsipkan daftar, penolakan ID milik orang lain | 5 |
| `PD-020` | Keanggotaan pedagang & hak akses | `018`, `011` | Local Verified | Admin grant/revoke, cakupan per toko, tes keanggotaan dicabut | 5 |
| `PD-021` | Pembaruan harga & riwayat portal pedagang | `020`, `012` | Local Verified | Observasi *append-only*, idempotensi, audit, tes lintas toko | 5 |
| `PD-022` | Pelaporan harga komunitas | `018`, `011`, `010` | Local Verified | `Idempotency-Key`, status awal `PENDING`, akses status milik sendiri | 5 |
| `PD-023` | Transaksi moderasi approve/reject atomik | `022`, `012` | Local Verified | Publikasi atomik, anti *self-approval*, tes konkurensi ganda | 8 |
| `PD-024` | Portal moderator & tinjauan audit | `023`, `004` | Local Verified | Antrean, alasan wajib, konflik status, audit; E2E peran | 5 |
| `PD-025` | Koreksi & penarikan harga (*withdraw*) | `012`, `023` | Local Verified | Alasan wajib + audit; pengecualian harga aktif & riwayat | 3 |
| `PD-026` | Gerbang keamanan unggah bukti opsional | `022`, `018` | Explicitly Disabled in P0 | Laporan terstruktur aktif; unggah berkas dimatikan sampai pemindaian aman tersedia | 5 |
| `PD-027` | Responsivitas, aksesibilitas & PWA baseline | `013`, `017`, `024` | Partial (Browser Verified) | Axe terang/gelap, keyboard, manifest PWA; perangkat fisik nyata terbuka | 5 |
| `PD-028` | Alur ingesti data & metrik kualitas | `012`, `021`, `023` | Partial (Local Coverage) | Tampilan cakupan & seed tervalidasi; data lapangan nyata terbuka | 5 |
| `PD-029` | Pengerasan keamanan & privasi | `018`, `020`, `023`, `026` | Partial (Local Hardened) | RLS, `helmet`, rate limit, permintaan privasi; audit pra-staging terbuka | 8 |
| `PD-030` | Cakupan E2E otomatis & kontrak | `017`, `019`, `021`, `024` | Local & CI Verified | 11 unit, 2 integrasi, 17 E2E Chromium & WebKit; OpenAPI terbitan terbuka | 5 |
| `PD-031` | Performa & observabilitas operasional | `009`, `028`, `030` | Partial (Local Scale Verified) | Uji skala 13.408 baris (p95 <700 ms), log teredaksi; monitoring cloud terbuka | 5 |
| `PD-032` | Latihan rilis & pemulihan bencana | `029`, `030`, `031` | Partial (Local Restore Verified) | Restore drill lokal Windows lulus; staging migration & persetujuan pemilik terbuka | 5 |
| `PD-033` | Onboarding pilot & pemantauan harian | `032`, `002` | Gated | Peserta & pedagang berizin; tinjauan kualitas dan metrik aktual harian | 5 |
| `PD-034` | Evaluasi pilot & remediasi | `033` | Gated | Laporan bukti lengkap, keputusan *go/revise/stop*, perbaikan cacat kritis | 5 |

---

## 3. P1 Backlog (Ditunda Hingga Evaluasi P0 Selesai)

| ID | Item | Gerbang Masuk (Gate) |
|---|---|---|
| `PD-101` | Peta & kedekatan kasar dengan fallback daftar | Data lokasi berizin & lisensi map tile jelas |
| `PD-102` | Langganan notifikasi & pengiriman latar belakang | Opt-in, berhenti berlangganan, job idempoten persisten |
| `PD-103` | Favorit & daftar belanja berulang | Terbukti ada pola penggunaan ulang pada pilot |
| `PD-104` | Mode baca publik offline bertanda stale | Kebutuhan terbukti; tes menjamin nol cache data privat |
| `PD-105` | Peningkatan verifikasi & pembaruan massal pedagang | Beban operasional pembaruan terukur di pilot |
| `PD-106` | Shared cache / Redis / worker terpisah | Kebutuhan performa atau job latar terukur + ADR baru |
| `PD-107` | Penyempurnaan pencarian & filter | Umpan balik pengguna dan profil kueri nyata |

---

## 4. P2 / P3 Backlog

| ID | Priority | Item | Gerbang Masuk (Gate) |
|---|---|---|---|
| `PD-201` | P2 | Bantuan OCR dari bukti teredaksi | Sampel berizin, peninjauan manusia, dan evaluasi akurasi |
| `PD-202` | P2 | Deteksi anomali di luar aturan deterministik | Data aktual berlabel, analisis *false-positive*, dan review manusia |
| `PD-203` | P2 | Tren & rekomendasi lanjutan yang dapat dijelaskan | Kecukupan data historis; tanpa prediksi harga tanpa dasar |
| `PD-301` | P3 | Ekspansi multi-kota | Model onboarding, moderasi, dan kualitas data lokal terbukti |
| `PD-302` | P3 | Analitik agregat pedagang / B2B | Validasi permintaan dan pengaman privasi agregasi |
| `PD-303` | P3 | Integrasi mitra / API publik berizin | Izin akses, kebijakan rate/auth/versioning |

---

## 5. Story Template & Definitions

Setiap story baru wajib memuat: **ID, judul, persona, masalah, ID kebutuhan, in-scope/out-of-scope, dependensi, kriteria penerimaan, dampak keamanan/data, kasus uji, dampak migrasi, rentang estimasi, pemilik, status, dan tautan bukti/commit.**

- **Definition of Ready:** dependensi dan kriteria penerimaan terdefinisi jelas.
- **Definition of Done:** perilaku terverifikasi, bukti perintah mentah tercatat, dokumentasi diperbarui, review selesai, dan deployment dilakukan bila disyaratkan. Item yang terblokir wajib menyebutkan keputusan yang kurang secara eksplisit.
