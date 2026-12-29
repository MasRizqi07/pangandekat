# Kebijakan Keamanan | PanganDekat

Sebelum melampirkan bukti, periksa alamat halaman, isi formulir, pengenal akun dan catatan audit pada tangkapan layar. Reproduksi dengan [data simulasi terpisah](../docs/runbooks/pilot-readiness.md) bila memungkinkan. Jangan unggah berkas lingkungan, log mentah atau dump database ke issue publik.

Keamanan data, integritas harga, dan privasi pengguna merupakan prioritas inti dalam pengembangan **PanganDekat**. Untuk model ancaman lengkap (`T01` sampai `T18`), matriks otorisasi RBAC, dan runbook respons insiden, baca [Security.md](../Security.md).

---

## Status Dukungan Versi

| Versi / Cabang | Status | Cakupan Keamanan |
|---|---|---|
| `main` (`1.2.x` / `1.3.x`) | Didukung (MVP Lokal) | Perbaikan keamanan aktif untuk kode sumber, dependensi, dan konfigurasi CI |
| Versi `< 1.1.0` | Tidak didukung | Hanya paket dokumentasi dan kerangka awal |

> [!NOTE]
> Saat ini belum ada instance produksi publik PanganDekat yang beroperasi. Mode demo lokal (`LOCAL_DEMO=yes`) secara sengaja hanya diizinkan pada loopback (`127.0.0.1`/`localhost`) dan tidak boleh diekspos ke jaringan eksternal.

---

## Cara Melaporkan Kerentanan

Jika Anda menemukan potensi celah keamanan (misalnya bypass otorisasi/IDOR, manipulasi peran, celah validasi JWT, injeksi SQL/XSS, kebocoran rahasia, atau celah RLS):

1. **Jangan membuka GitHub Issue publik** yang memaparkan detail eksploitasi.
2. Gunakan fitur **GitHub Private Vulnerability Reporting** pada tab **Security -> Advisories** di repositori ini jika tersedia, atau hubungi pengelola repositori (`@MasRizqi07`) secara privat melalui kanal resmi yang tercantum pada profil GitHub.
3. Sertakan informasi berikut untuk mempercepat verifikasi:
   - Lokasi file, endpoint `/api/v1/*`, atau konfigurasi terdampak.
   - Langkah reproduksi minimal (gunakan data simulasi saja, tanpa data pribadi nyata).
   - Dampak potensial dan saran mitigasi (jika ada).

---

## Ekspektasi Penanganan

- Konfirmasi penerimaan laporan ditargetkan dalam **3 hari kerja** (menyesuaikan kapasitas pengelola proyek).
- Kerentanan kritis (`S0`: kebocoran data/rahasia, eskalasi hak akses, perusakan integritas harga) memblokir setiap rilis staging maupun pilot hingga perbaikan diverifikasi dengan tes regresi negatif.
- Harap tidak melakukan pengujian beban (*load testing*), pemindaian agresif, atau akses terhadap layanan pihak ketiga tanpa izin eksplisit pemilik proyek.
