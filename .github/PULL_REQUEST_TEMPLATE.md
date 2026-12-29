## Ringkasan Perubahan

<!-- Jelaskan secara singkat apa yang diubah dan mengapa. -->

- **Requirement / Backlog ID:** `PD-___` / `FR-___` / `NFR-___`
- **Tipe perubahan:** `[ ] feat` · `[ ] fix` · `[ ] docs` · `[ ] refactor` · `[ ] test` · `[ ] chore`
- **Ruang lingkup:** `apps/web` / `apps/api` / `packages/*` / `docs` / `scripts`

---

## Daftar File & Dampak Perilaku

- `path/ke/file`: jelaskan perubahan perilaku atau kontrak yang terdampak.

---

## Evidence Gate (Wajib Diisi dengan Output Aktual)

> Jangan centang jika perintah belum dijalankan. Tulis `NOT VERIFIED` beserta alasannya jika suatu pemeriksaan tidak berlaku atau belum bisa dijalankan.

- [ ] `pnpm check:workspace` (exit code: `___`)
- [ ] `pnpm lint` (exit code: `___`)
- [ ] `pnpm format:check` (exit code: `___`)
- [ ] `pnpm typecheck` (exit code: `___`)
- [ ] `pnpm test` (exit code: `___`, pass/fail: `___`)
- [ ] `pnpm build` (exit code: `___`)
- [ ] `pnpm test:integration` (exit code: `___` atau `N/A`)
- [ ] `pnpm test:e2e` & WebKit (exit code: `___` atau `N/A`)
- [ ] `pnpm audit --prod` (exit code: `___` atau `N/A`)

Untuk perubahan tampilan atau dokumentasi, tautkan berkas di `docs/GALERI.md` dan catat hasil berikut.

- [ ] `pnpm docs:gallery` pada database khusus, hasil axe dan lebar halaman
- [ ] Gambar baru diperiksa untuk memastikan tidak ada data pribadi, rahasia, atau catatan uji yang tidak relevan
- [ ] Perubahan visual ditinjau di ponsel dan desktop, termasuk kondisi kosong atau gagal bila berlaku

```text
Tempelkan ringkasan log mentah yang relevan di sini (tanpa token, kunci, atau PII).
```

---

## Dampak Migrasi, Keamanan & Privasi

- **Migrasi database:** Tidak ada / Ada (jelaskan file migrasi dan kompatibilitas mundur)
- **Otorisasi & keamanan:** Apakah rute publik/privat, peran (`USER`/`MODERATOR`/`ADMIN`), keanggotaan toko, atau RLS terdampak?
- **Privasi & data sintetis:** Pastikan tidak ada PII nyata, rahasia `.env`, atau harga resmi tanpa izin yang masuk ke repo.
- **Dokumentasi:** Dokumen baseline/runbook/changelog yang diperbarui bersama PR ini.

---

## Rencana Rollback

<!-- Bagaimana mengembalikan perubahan ini dengan aman jika ditemukan regresi? -->
