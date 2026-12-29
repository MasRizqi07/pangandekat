# Panduan Kontribusi | PanganDekat

Terima kasih atas minat untuk berkontribusi pada **PanganDekat**. Dokumen ini menjelaskan standar alur kerja, konvensi kode, aturan privasi data, serta gerbang verifikasi yang wajib dipatuhi setiap kontributor manusia maupun agen AI.

> [!IMPORTANT]
> Sebelum membuat perubahan kode atau spesifikasi, baca [AGENTS.md](AGENTS.md), [Context.md](Context.md), dan [README.md](README.md). Keputusan arsitektur yang sudah disetujui di [ADRs.md](ADRs.md) serta kontrak keamanan di [Security.md](Security.md) tidak boleh dilemahkan secara sepihak.

---

## 1. Alur Kerja Git & Branch

1. Pastikan working tree bersih dan mulai dari cabang `main` terbaru.
2. Buat branch kecil dan terfokus untuk satu pekerjaan atau satu vertical slice:
   - `feat/<topik-singkat>` untuk fitur baru sesuai ID backlog (mis. `feat/pd-014-comparison-tie`)
   - `fix/<topik-singkat>` untuk perbaikan bug atau regresi
   - `docs/<topik-singkat>` untuk pembaruan dokumentasi
   - `chore/<topik-singkat>` untuk pemeliharaan dependensi atau skrip
3. Gunakan format **Conventional Commits** yang ringkas dan deskriptif:
   - `feat(api): enforce cursor boundary validation`
   - `fix(web): prevent stale region response from overwriting comparison`
   - `docs: reconcile database schema with Prisma migrations`
4. Hindari PR raksasa yang mencampurkan refactor tidak terkait dengan fitur inti. Setiap PR harus menautkan ID kebutuhan (`FR-*`/`NFR-*`) atau backlog (`PD-*`).

---

## 2. Pengaturan Lingkungan Lokal

Lihat panduan lengkap pada [README.md](README.md#quick-start-lokal). Secara ringkas:

```powershell
pnpm install --frozen-lockfile
pnpm check:workspace
./scripts/local-db.ps1
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

- Gunakan **Node.js 24 LTS** (target CI), **pnpm 12.10.0**, dan **PostgreSQL 18**. Jika tampilan berubah, periksa [galeri](docs/GALERI.md) dan [prosedur perekaman](docs/runbooks/pilot-readiness.md) sebelum membuat PR.
- Jangan pernah commit file `.env`, folder `.private/`, kunci privat (`*.pem`, `*.key`), atau log pengujian lokal (`*.log`).

---

## 3. Standar Rekayasa

### TypeScript & Arsitektur
- Gunakan TypeScript mode `strict`; hindari `any` (jika terpaksa, dokumentasikan alasannya secara eksplisit).
- Validasi seluruh masukan di trust boundary menggunakan `zod` (`z.strictObject` untuk menolak field tak terduga).
- Gunakan aritmetika exact (`BigInt`) untuk seluruh perhitungan uang Rupiah (IDR) dan satuan dasar (`g`/`ml`). Jangan gunakan *floating point* biner untuk total keranjang.
- Hormati batas arsitektur modular monolith: jangan menambahkan microservices, Redis, antrean terdistribusi, atau fitur AI/OCR sebelum gerbang kebutuhan di [Roadmap.md](Roadmap.md) dan [ADRs.md](ADRs.md) terpenuhi.

### Keamanan & Privasi Data
- Identitas pengguna, peran (`USER`, `MODERATOR`, `ADMIN`), dan keanggotaan toko (`Member`) **wajib** diverifikasi dari token dan status database di server, bukan dari payload klien.
- Jangan pernah memasukkan data nyata pribadi (nama lengkap, nomor telepon, email, alamat rumah, foto struk pribadi) atau harga resmi tanpa izin ke dalam seed, fixture pengujian, tangkapan layar, atau riwayat commit.
- Beri label jelas pada seluruh fixture simulasi (`SYNTHETIC` / "Simulasi").

### Antarmuka Pengguna (UI/UX)
- Rancang **mobile-first**, aksesibel (target WCAG 2.2 AA, target sentuh minimal 44px, fokus keyboard terlihat), dan mendukung tema terang serta gelap.
- Selalu rancang status *loading*, *empty*, *error*, *retry*, *stale*, dan *partial* secara jujur. Jangan membuat tombol sukses palsu atau menandai opsi parsial sebagai termurah.

---

## 4. Evidence Gate Sebelum Pull Request

Setiap perubahan wajib menyertakan bukti eksekusi perintah aktual (perintah, kode keluar, dan ringkasan keluaran relevan), bukan klaim sepihak "sudah jalan".

```bash
pnpm check:workspace
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

Untuk perubahan pada API, database, keamanan, atau UI, jalankan pula pengujian lanjutan pada database simulasi terisolasi:

```bash
pnpm test:integration
pnpm test:e2e
pnpm exec playwright test --browser=webkit
pnpm audit --prod
```

Jika ada gerbang yang tidak dapat dijalankan di lingkungan lokal Anda, nyatakan secara eksplisit sebagai **NOT VERIFIED** beserta alasannya pada deskripsi PR.

---

## 5. Pembaruan Dokumentasi

- Jika Anda menambah atau mengubah rute API, skema Prisma, migrasi, atau aturan bisnis, perbarui dokumen baseline terkait (`API.md`, `Database.md`, `Security.md`, `Backlog.md`, `CHANGELOG.md`) dalam PR yang sama.
- Pastikan `pnpm check:workspace` keluar dengan kode `0` untuk menjamin seluruh file Markdown baseline menggunakan UTF-8 valid dan tidak memiliki tautan lokal yang rusak.
- Jangan menimpa atau menghapus dokumen baseline di root tanpa persetujuan pemilik proyek.

---

## 6. Pelaporan Bug & Kerentanan Keamanan

- Untuk bug fungsional atau permintaan fitur, gunakan template pada tab **Issues** GitHub.
- Untuk kerentanan keamanan (bypass autentikasi, IDOR, kebocoran rahasia, akses DB ilegal), **jangan** membuka issue publik. Ikuti prosedur di [.github/SECURITY.md](.github/SECURITY.md).
