# System Architecture | PanganDekat

**Version:** 1.0.0 | **Status:** Proposed implementation baseline, architecture not deployed

## 1. Drivers and decisions

Priorities: verified local data quality, fast mobile reads, comparison correctness, low operational cost/complexity, safe role boundaries, incremental deployment, and measurable reliability. A modular monolith is sufficient for the planned pilot. Separate workers/persistence enhancements only when evidence demonstrates need.

## 2. Twelve engineering layers

These layers are a project-specific engineering coverage model, not a claim of universal layered architecture.

| Layer | Responsibility | Technology / artifacts |
|---|---|---|
| 1 Product | Problem, requirements, user/merchant validation | PRD, Research, Pilot, KPI |
| 2 Experience | Information hierarchy, responsive/accessibility | Design, Design System, prototypes |
| 3 Presentation | PWA, server/client UI | Next.js App Router, React, TS, Tailwind, shadcn/ui |
| 4 API | Contract, authentication context, validation | NestJS REST, OpenAPI, DTO, versioning |
| 5 Domain/Application | Business rules, use cases, transactional orchestration | NestJS modules and pure TS rules |
| 6 Identity/Security | Token verification, authorization, threat controls | Supabase Auth; guards; ownership |
| 7 Persistence | Integrity, exact money, history, relational mapping | PostgreSQL, Prisma, constraints |
| 8 Integration/Data | Provenance, normalize, ingest, moderate | Source adapters, import validation |
| 9 Async/Performance | Deferred/background processing, cache | DB job/outbox if justified; later Redis/BullMQ |
| 10 Cloud/Infra | Hosting, network, storage, backups | Vercel, Railway, Supabase, Docker |
| 11 DevSecOps | Automated validation/integration/deploy | GitHub Actions, migrations, approvals |
| 12 Reliability | Verification, monitoring, incident and data metrics | Vitest/Jest, Supertest, Playwright, Sentry, measured telemetry |

## 3. System context

    Consumers / Merchants / Moderators
                    |
                    v
             Next.js Web/PWA
                    |
            REST via HTTPS
                    |
             NestJS API (modular monolith)
       /          |         |             \
    Auth      Domain     PostgreSQL     Private object storage
    issuer     modules       |
                         published observations
                              ^
                   controlled data ingestion
                   (field / merchant / reports /
                    authorized reference source)

P1 worker receives idempotent jobs for notifications/imports only when needed. Do not let frontend bypass API authorization by querying private application tables using an anonymous Supabase client. Public anonymous key may be used for supported Auth integration, not privileged data access.

## 4. Runtime topology and boundaries

The web uses SSR for initial public discovery where meaningful and interactive client components for filters/basket. Server state is fetched through typed API client, with TanStack Query when invalidation/revalidation warrants it. Zustand only for explicit client UI/basket state; do not duplicate all server state.

Use Next server route proxy or strict direct API HTTPS origin allowlist after integration review; baseline direct HTTPS with tightly restricted CORS and bearer token. API validates token on server. Keep API and UI deployable independently with backwards-compatible versioning.

NestJS modules:

| Module | Owns | Public application responsibilities |
|---|---|---|
| Identity/Users | profile, auth provider mapping, permissions | authenticated principal, roles |
| Geography | regions, markets | supported area queries |
| Catalog | commodities, variants, unit rules | public catalog, administrative changes |
| Merchant | merchants, memberships | scoped operator management |
| Price | observations, sources, query projection | publish approved events, current/history reads |
| Reporting | reports, evidence references | create pending reports, report status |
| Moderation | moderation decisions, audit events | atomic approve/reject/withdraw |
| Shopping | lists/items/budgets, comparison | basket save, pure comparison service |
| Notifications | subscriptions, delivery state (P1) | opt-in alert, deferred dispatch |
| Operations | health, audit access, metrics | protected health/diagnostics |

Module imports depend on public use-case interfaces, not arbitrary cross-module ORM calls. Shared infrastructure may contain DB client and logging, not domain rules. For a small project avoid excessive repository abstractions when Prisma already suffices, but keep rules testable separately.

## 5. Monorepo

    pangandekat/
      apps/
        web/
        api/
        worker/                 # P1 if required
      packages/
        ui/
        types/
        validation/
        api-client/
        eslint-config/
        tsconfig/
      docs/
      infrastructure/docker/
      tests/e2e/
      .github/workflows/
      pnpm-workspace.yaml
      turbo.json

Module layout: domain (types/invariants), application (use cases/ports when justified), infrastructure (Prisma/mappers/adapters), presentation (controllers/DTO). Prefer straightforward implementation, not mandatory four folders for trivial queries.

## 6. Key sequences

### Public price lookup

1. Web resolves explicit supported region and variant filter.
2. API validates query and caps pagination.
3. Price service selects eligible latest observations by merchant and exact variant and includes source/time/freshness.
4. Returns documented response; stale/history represented separately, no stock assertion.
5. UI shows accessible card, data basis and missing state.

### Basket comparison

1. Client sends validated item variant IDs, base amounts and optional transport estimates per merchant.
2. Application resolves supported region, validated variants and latest usable observations strictly by match.
3. Pure comparison engine uses exact decimal/integer arithmetic and rounding policy in Data_Engineering.
4. Group complete options from partial; calculate goods total only complete, total incl. travel only when supplied and comparable; sort by declared basis.
5. Return item breakdown, gaps, observation references, computedAt and scope. Not a reservation or quote.

### Report approval

1. Verified authenticated principal submits validated price report with optional private evidence.
2. Persist pending record with idempotency key scoped to user; audit.
3. Moderator with role opens report; checks source/variant/time.
4. Atomic transaction locks or conditionally transitions pending record, creates observation, decision audit event and (optional) outbox event.
5. Concurrent approval returns conflict; transaction rollback leaves no public partial record.

### Merchant update

API verifies active membership for URL merchant. Validate variant, unit, price, observed timestamp, source attribution. Append observation and audit in transaction. If observation violates data quality policy, hold as report pending review; never overwrite original price.

## 7. Data, read model and performance

Price observations are append-only; select latest eligible event by deterministic observed_at, created_at, ID. Source type is independent from verification status. Archive/withdraw invalid event via status and reason; history access policy in API. Use compound indexes and query plan evidence. Paginate stable sort. Baseline DB is single managed PostgreSQL service; no cross-region replica in MVP.

Use HTTP cache only for public responses with explicit short TTL (e.g. 60 seconds candidate) and freshness metadata. No auth/private data cache. Add stale-while-revalidate only after verifying provider and correctness. Avoid N+1 query in comparisons by fetching all candidates in bounded batch query. Cap items (baseline 30) and result merchant candidates (baseline 50 configurable). Measure before Redis.

## 8. Identity and authorization boundaries

Use provider-issued short-lived access token, verify cryptographic signature through supported issuer keys and issuer/audience/exp claims; protect against stale keys and invalid tokens. Map provider subject to internal ID; never trust client role or account ID. Global or explicitly applied protected-route guards with deny-by-default; public routes explicitly listed. Merchant membership is checked per resource. Admin and moderator distinct permissions. Client never receives privileged service-role secret; application DB role least privilege; if data API exists, deny direct application-table access and test policies.

## 9. Integration and async

Field import supports reviewed CSV/seed only and maintains source/time/variant. Official sources behind adapters disabled until access approved. Validate schema, idempotency, normalized units, future timestamp rejection, duplicates and anomalies. P0 synchronous critical writes, avoid arbitrary cron unless necessary. Later background queue with retry/backoff, deduplication, dead-letter review, lease, and idempotent handlers. Outbox or durable job state required if delivery follows database commit and loss is unacceptable.

## 10. Failure semantics

| Failure | Expected behavior |
|---|---|
| No data or stale data | Return explicit status; latest reference/history if allowed, do not fabricate |
| DB unavailable | Return sanitized 503/appropriate error, request ID; no bogus cache claim |
| Auth unavailable | Public read continues when dependencies permit; protected operations fail closed |
| Invalid report/evidence | 422/400; preserve no partial public observation |
| Concurrent correction/approval | 409; refresh and retry only safe idempotent request |
| Official source down | Keep last trusted data labeled; do not silently substitute |
| Queue unavailable (P1) | Preserve committed durable job, retry, alert; core read unaffected if possible |

## 11. NFRs, capacity and scaling gates

Pilot planning assumptions: 30–50 users, 5–10 merchants, 10–15 variants, ~20 concurrent load-test sessions, observation volume measured. API p95 <700ms on representative seeded dataset, mobile CWV targets per PRD, 99.5% availability SLO, RPO <=24h and RTO <=4h targets subject to provider capability and restore test.

If measured query latency exceeds target, inspect indexes and plans before cache. If job workload blocks requests, deploy separate worker. If DB load remains bottleneck after optimization, consider connection pool, read replica or partitioning based on actual provider capability and workload. Introduce microservices only upon sustained independent scale, team ownership or deployment need. No fictitious capacity benchmark.

## 12. Observability

Generate request ID, structured logs with severity/module/outcome and latency; redact token, PII, exact location and evidence. Track API latency,error rate, availability, DB connections, moderation backlog, freshness, complete-basket coverage, rejected reports. Alert thresholds defined in DevOps with baseline adjustment. Error tracker redaction. Use distributed tracing only as complexity warrants; no production metric claim yet.

## 13. Portability and migration

Dockerized local API, deterministic dependency lockfile, migrations tracked in repo, standard PostgreSQL schema with PostGIS only later. Keep environment config typed and secrets separate. Provider-specific auth/storage adapters isolate external coupling enough for migration but do not promise trivial portability. Rollback app via previous deployment; database expand/contract with restore drill and owner approval.

## 14. Validation and open risks

Review ADRs, data contracts and auth threat tests first. Confirm provider connectivity, pool settings, verified token audience/issuer, storage policies, backup capability, CORS, cost cap and region latency during setup. Architecture remains a plan. No live infrastructure, benchmark, integration or production certification is claimed.
