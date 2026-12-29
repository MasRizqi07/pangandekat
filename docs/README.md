# Dokumentasi Teknis Tambahan | PanganDekat

[![Papan harga dan pencarian bahan](screenshots/beranda.png)](GALERI.md)

[Galeri semua rute](GALERI.md) · [Rencana F0 sampai F5](product/IMPLEMENTATION-PLAN.md) · [QA lokal 29 Desember](product/QA-2026-12-29.md) · [Menjalankan Docker](runbooks/pilot-readiness.md)

Direktori `docs/` menyimpan runbook operasional, bukti verifikasi teknis, serta ruang ekspansi dokumentasi terperinci per domain. Seluruh **19 dokumen baseline utama** proyek tetap ditempatkan di root repositori agar langsung terlihat dan diverifikasi otomatis oleh `pnpm check:workspace`.

---

## Isi Direktori `docs/`

| Subdirektori / Berkas | Deskripsi | Status |
|---|---|---|
| [Galeri](GALERI.md) | 27 tangkapan layar menurut tugas, peran dan ukuran layar | Demo sintetis |
| [Rencana eksekusi](product/IMPLEMENTATION-PLAN.md) | F0 sampai F5 dan kriteria selesai | 29 Desember 2026 |
| [Hasil QA](product/QA-2026-12-29.md) | Perintah, kegagalan awal, pengujian ulang dan batas hasil | Lokal |
| [Bukti Phase 1](product/PHASE1-EVIDENCE.md) | Rekaman audit, log, benchmark lokal dan latihan pemulihan | Arsip 22 Desember 2026 |
| [docs/runbooks/pilot-readiness.md](runbooks/pilot-readiness.md) | Runbook verifikasi skala pilot sintetis (13.408 baris), penegakan UTC PostgreSQL, dan konfigurasi staging non-demo | Aktif |
| `docs/adr/` | Ruang arsip ADR detail tambahan pasca-baseline ([ADRs.md](../ADRs.md) di root) | Siap pakai |
| `docs/api/` | Ruang spesifikasi OpenAPI terbitan dan contoh kontrak ([API.md](../API.md) di root) | Menunggu publikasi OpenAPI |
| `docs/architecture/` | Ruang diagram dan catatan desain teknis mendalam ([Architecture.md](../Architecture.md) di root) | Siap pakai |
| `docs/security/` | Ruang laporan audit keamanan dan hasil tinjauan ancaman ([Security.md](../Security.md) di root) | Siap pakai |

---

## Tautan Cepat Dokumen Baseline (Root)

- **Gerbang Utama:** [README.md](../README.md) · [Context.md](../Context.md) · [AGENTS.md](../AGENTS.md)
- **Produk & Riset:** [PRD.md](../PRD.md) · [Research.md](../Research.md) · [Pilot.md](../Pilot.md) · [Roadmap.md](../Roadmap.md) · [Backlog.md](../Backlog.md) · [MASTER_IMPLEMENTATION_PLAN.md](../MASTER_IMPLEMENTATION_PLAN.md)
- **Arsitektur & Data:** [Architecture.md](../Architecture.md) · [ADRs.md](../ADRs.md) · [Database.md](../Database.md) · [API.md](../API.md) · [Data_Engineering.md](../Data_Engineering.md)
- **Desain & Kualitas:** [Design.md](../Design.md) · [Design_System.md](../Design_System.md) · [Security.md](../Security.md) · [Testing.md](../Testing.md) · [DevOps.md](../DevOps.md)
