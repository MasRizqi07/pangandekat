# Implementation Backlog | PanganDekat

**Version:** 1.0.0 | **Status:** Local implementation in progress. Evidence update 2026-12-22

- PD-001–006 remain open for primary discovery, policy calibration, moderated design validation and review. Owner approved starting the implementation in parallel.
- PD-007–017 have a runnable local slice. Two local migrations, a synthetic seed, comparison and budget flows are exercised. The [push workflow](https://github.com/MasRizqi07/pangandekat/actions/runs/50860362181) passed for 5d70944. Later changes require their own run. No staging or published OpenAPI verification.
- PD-018–027 have local role and browser coverage. Provider OTP/JWKS and real devices are unverified. Upload disabled per PD-026.
- PD-028–032 have local coverage metrics, tests, short benchmark and isolated restore checks only. Pilot evidence, operational review and remote gates remain open.
- PD-033–034 and later priorities remain gated by pilot consent, sources and deployment. See [README.md](README.md) for reproducible commands.

## 1. Planning conventions

Epics E0–E9 correspond to roadmap milestones. Priorities P0/P1/P2/P3 as defined in PRD. Story points are relative planning estimates, not hour guarantees. Owners are roles; Rizqi is accountable. Dependencies may be revised by approved ADR/PRD changes. Each story requires acceptance proof and relevant tests.

## 2. Ordered P0 backlog

| ID | Work item | Depends on | Acceptance evidence | Points |
|---|---|---|---|---:|
| PD-001 | Interview users; map current workflow | none | 15–20 anonymized notes; recurring/severity/non-demand evidence | 3 |
| PD-002 | Merchant sample and source access review | none | 5–10 candidate contacts/consent path; actual sample units; official access pending/approved state | 5 |
| PD-003 | Competitor and hypothesis review | 001,002 | Decision memo with go/revise/stop; source references | 3 |
| PD-004 | Prototype discovery→basket→compare | 003 | mobile/desktop flow; moderated tasks; stale/partial comprehension | 5 |
| PD-005 | Approve variant dictionary and freshness policy | 002,003 | comparable variants, conversion rules, sample dataset, policy version | 3 |
| PD-006 | Architecture/security/API review | 003,005 | ADR, schema/API contract, threat outcomes, cost assumptions | 3 |
| PD-007 | Initialize pnpm monorepo with web/API | 006 | reproducible install, lint/type/build, README; raw logs | 5 |
| PD-008 | Local DB and baseline Prisma migration | 007 | isolated migrate/seed, constraints, test connection | 5 |
| PD-009 | CI and staging skeleton | 007,008 | passing PR checks, health endpoints, staging only | 5 |
| PD-010 | Region/catalog/variant read + admin seed process | 005,008 | typed DTOs, data constraints, guest region/catalog test | 5 |
| PD-011 | Merchant metadata and source schema | 008,010 | active merchant scoped to region, source kinds distinct | 3 |
| PD-012 | Observation query/history and freshness logic | 010,011 | latest deterministic; reference vs merchant; stale/withdraw tests | 5 |
| PD-013 | Public price explorer + detail | 012,004 | phone/desktop, no login, source/time/unit/empty states | 5 |
| PD-014 | Pure basket comparison engine | 012,005 | exact rounding, stale/missing/partial, travel null tests | 8 |
| PD-015 | Comparison endpoint + typed client | 014 | bounded request, contract, sorted complete vs partial, rate policy | 5 |
| PD-016 | Guest shopping list UI and budget | 013,015 | add/delete/edit, refresh, budget comparison and empty/error | 5 |
| PD-017 | Comparison screen | 015,016 | breakdown and data limitation; complete/partial clear; E2E | 5 |
| PD-018 | Supabase Auth integration and API guards | 007,006 | verified token/claims; public/protected route negative tests | 5 |
| PD-019 | Own saved list persistence and budget | 016,018,008 | CRUD ownership, guest save transition; foreign ID denial | 5 |
| PD-020 | Merchant membership and permissions | 018,011 | admin grant/revoke, scope and active status tests | 5 |
| PD-021 | Merchant update and history UI/API | 020,012 | append-only update, audit, cross-merchant tests | 5 |
| PD-022 | Community price report | 018,011,010 | idempotent pending, validation, status own-only | 5 |
| PD-023 | Moderation approve/reject transaction | 022,012 | atomic publish, duplicate approval concurrency, reject no publication | 8 |
| PD-024 | Moderator portal and audit review | 023,004 | queue, reason, conflict state and audit; role E2E | 5 |
| PD-025 | Price correction/withdrawal | 012,023 | reason/audit; current selection/history tests | 3 |
| PD-026 | Optional evidence upload security gate | 022,018 | private upload/read, size/type/content verification or explicitly disable | 5 |
| PD-027 | Responsive, accessibility and PWA baseline | 013,017,024 | device tests, keyboard/labels/contrast, manifest; offline P1 | 5 |
| PD-028 | Data ingestion workflow and quality metrics | 012,021,023 | manual approved data, schema/dedup, freshness/coverage metrics | 5 |
| PD-029 | Security/privacy hardening | 018,020,023,026 | threat tests, CORS limits, secrets and privacy notice; no critical findings | 8 |
| PD-030 | Automated E2E and contract coverage | 017,019,021,024 | core roles, negative cases, reproducible CI results | 5 |
| PD-031 | Performance and operational observability | 009,028,030 | pilot load results, redacted logging, alerts and health | 5 |
| PD-032 | Release and recovery drill | 029,030,031 | staging migration, isolated restore, rollback plan and owner approval | 5 |
| PD-033 | Pilot onboarding and monitoring | 032,002 | consented users/merchant/data; daily review; actual metrics | 5 |
| PD-034 | Pilot evaluation and remediation | 033 | full evidence report, go/revise/stop decision, defects addressed | 5 |

All point estimates must be recalibrated after first sprint. Do not use points to fabricate velocity. PD-026 optional implementation may be deferred if private evidence cannot be securely supported; structured reports remain mandatory.

## 3. P1 backlog (not scheduled until P0 evaluation)

| ID | Item | Gate |
|---|---|---|
| PD-101 | Map and coarse proximity with list fallback | Valid location data/consent; map tile license |
| PD-102 | Notification subscriptions and background delivery | Opt-in, unsubscribe, durable idempotent jobs |
| PD-103 | Favourites and repeating lists | Demonstrated repeat usage |
| PD-104 | Offline public cached reads | Need, stale labeling, no private cache tests |
| PD-105 | Verification and merchant bulk update improvements | Measured data operations burden |
| PD-106 | Shared cache/Redis/worker | Measured performance/job need and ADR |
| PD-107 | Search and filter improvements | User feedback and query measurements |

## 4. P2/P3 backlog

| ID | Priority | Item | Gate |
|---|---|---|---|
| PD-201 | P2 | OCR from redacted evidence | Consented sample, review and extraction evaluation |
| PD-202 | P2 | Anomaly detection beyond rules | Labeled actual data, false-positive analysis and human review |
| PD-203 | P2 | Explainable advanced recommendation/trend | Evidence sufficiency, no unsupported prediction |
| PD-301 | P3 | Multi-city expansion | Proven onboarding/data quality model |
| PD-302 | P3 | Merchant/B2B aggregate analytics | Demand validation, privacy aggregation safeguards |
| PD-303 | P3 | Authorized integration/public API | Access permission, rate/auth/versioning policy |

## 5. Suggested smallest first engineering milestone

After M0/M1/M2: build one seeded vertical slice: region → commodity variant → latest merchant observation → guest comparison of two options. Include stale and missing item test, source and time in UI, CI and staging health. This demonstrates the core product without overwhelming feature scope. Do not implement P1 while slice is broken.

## 6. Story template

ID, title, persona, problem, requirement ID, in-scope/out-of-scope, dependencies, acceptance criteria, security/data impact, test cases, migration, estimate range, owner, status, evidence link/commit. Definition of Ready: dependency and criterion clear. Definition of Done: verified behavior, raw checks, docs, review, deploy if required. Blocked item reports explicit missing decision rather than claiming done.
