# Dokumentasi Teknis Tambahan | PanganDekat

Direktori `docs/` menyimpan runbook operasional, bukti verifikasi teknis, serta ruang ekspansi dokumentasi terperinci per domain. Seluruh **19 dokumen baseline utama** proyek tetap ditempatkan di root repositori agar langsung terlihat dan diverifikasi otomatis oleh `pnpm check:workspace`.

---

## Isi Direktori `docs/`

| Subdirektori / Berkas | Deskripsi | Status |
|---|---|---|
| [docs/product/PHASE1-EVIDENCE.md](product/PHASE1-EVIDENCE.md) | Rekaman bukti audit, log terminal mentah, benchmark lokal, dan hasil restore drill Phase 1 | Aktif (Terverifikasi 2026-12-22) |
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
