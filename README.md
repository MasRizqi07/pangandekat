# PanganDekat | Project Documentation

**Version:** 1.0.1 | **Baseline:** 20 Desember 2026 | **Status:** Pre-discovery · Kerangka monorepo lokal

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

Kerangka lokal ini mencakup sebagian PD-007. Implementasi aplikasi menunggu PD-001 hingga PD-006. Mulai dengan wawancara dan peninjauan izin sumber sesuai [Research.md](Research.md) dan [Pilot.md](Pilot.md). Simpan data pribadi dan bukti lapangan di luar Git.

| Direktori | Tujuan |
|---|---|
| `apps/web/src/app` | Struktur rute Next.js sesuai [Design.md](Design.md) |
| `apps/api` | Modul NestJS, konfigurasi, infrastruktur dan lokasi skema Prisma |
| `packages` | UI, tipe, validasi, klien API, konfigurasi ESLint dan TypeScript |
| `apps/worker`, `apps/api/src/modules/notifications` | Dicadangkan untuk P1 |
| `docs` | Direktori untuk tambahan dokumentasi teknis. Dokumen baseline tetap di root |
| `infrastructure/docker`, `tests/e2e`, `.github/workflows` | Lokasi untuk Docker, pengujian browser dan CI |

Lingkungan yang diuji menggunakan Node.js 26.12.1 dan pnpm 12.8.1. Jalankan dari root proyek.

```sh
pnpm install --frozen-lockfile
pnpm check:workspace
```

Pemeriksaan mencakup nama dan status privat delapan paket, UTF-8 dokumen baseline, tujuan tautan Markdown lokal ke berkas Markdown dan inventaris Turbo. Berkas `.gitkeep` mempertahankan direktori kosong di Git. Belum ada server, rute aktif, migrasi, atau perintah untuk menjalankan aplikasi.

## Changelog

| Version | Date | Change |
|---|---|---|
| 1.0.1 | 2026-12-21 | Added local workspace structure and verification instructions |
| 1.0.0 | 2026-12-20 | Initial approved product blueprint translated into implementation documentation |
