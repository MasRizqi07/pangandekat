# DevSecOps, Cloud and Release Plan | PanganDekat

**Version:** 1.0.0 | **Status:** Proposed deployment design; no resources provisioned

## 1. Cloud deployment

| Service | Provider choice | Role |
|---|---|---|
| Web | Vercel | Next.js deployments, previews |
| API | Railway | NestJS container/service |
| Worker | Railway (P1) | Optional background jobs |
| Database | Supabase managed PostgreSQL | Persistent app data |
| Identity | Supabase Auth | Account sign-in/token issuer |
| Evidence | Supabase private Storage | Optional approved evidence |
| Cache/queue | Managed Redis when justified | P1, BullMQ or selected equivalent |
| Source control/CI | GitHub + Actions | PR and validation, release orchestration |
| Monitoring | Sentry, platform metrics, health probe | Error and health visibility |

Check current provider capabilities, region availability, pool connection method, retention, backup, secret support and plan cost before provisioning. Choose colocated/nearby regions where available and measure Jakarta/Singapore or alternative latency. Provider-specific pricing is not estimated here as current quotes were not verified. Set monthly cost cap, budgets and alerts with owner.

## 2. Environments

| Env | Data | Access and purpose |
|---|---|---|
| Local | Fictional fixtures | Docker DB/service setup, no production credentials |
| Test CI | Ephemeral DB/fixtures | deterministic migrations and tests |
| Preview | Isolated non-production data | PR review; protected private actions |
| Staging | Sanitized/fictional representative dataset | integration, migration, E2E, restore |
| Production | Real consented data | protected deploy approvals, alerts, backups |

Avoid preview sharing production DB. Provider auth projects/environments isolated; callback allowlists exact. If preview dynamic URLs necessary, approve secured staging auth flow instead of permissive wildcard. Production secrets protected environment and restricted maintainers. Never commit .env files; include .env.example with variable names only.

## 3. Configuration contract

Required conceptual variables (exact naming reviewed during setup): NODE_ENV, PORT, DATABASE_URL, migration DATABASE_DIRECT_URL if required, AUTH_ISSUER, AUTH_AUDIENCE, AUTH_JWKS_URL or supported verification configuration, SUPABASE_URL, public anon key only if needed for browser auth, backend storage credentials when enabled, CORS_ALLOWED_ORIGINS, PUBLIC_WEB_URL, API_BASE_URL, rate limits, LOG_LEVEL, SENTRY_DSN configured securely, feature flags, freshness defaults. Validate on start, fail closed on missing critical values. Separate public and secret config. URL secrets redacted in logs. Verify pooler and direct migration connection requirements before production.

## 4. Local development and container policy

- pnpm lockfile pinned, supported runtime version fixed after checking dependencies.
- Docker Compose local PostgreSQL; API may run container or dev process; web via dev server.
- DB migration and seed commands explicit. Seed only test/local fictional data.
- API container multi-stage build, minimal runtime permissions, non-root where practical, health endpoint and graceful shutdown. Never embed secrets in image.
- Typed config and reproducible onboarding README; record setup commands and known prerequisites after implementation.
- Docker/PaaS build cache used carefully; no exposing credential in build args.

## 5. Git workflow

Main protected. Small feature/fix branches, conventional commit messages; PRs link requirement/task IDs, tests, migration risk, screenshots (redacted), rollback notes. No direct production changes without owner approval. A solo project may self-review with checklists plus independent review when available; protection still enforces CI. Avoid giant audit-only PRs; deliver vertical slice then refine.

## 6. CI pipeline

PR:
1. Checkout and pinned runtime/package manager, frozen install.
2. Lint/format/typecheck.
3. Unit tests, isolated PostgreSQL migrations and integration tests.
4. OpenAPI drift/contract checks and security/secret/dependency review.
5. Web/API build.
6. Deploy preview/staging with non-production credentials.
7. Playwright core journeys and smoke health; publish safe logs/test artifacts.

Main/release:
1. Require passed PR checks and approved merge; use exact commit.
2. Generate release candidate and migration review.
3. Deploy to staging, verify smoke, data integrity, E2E and current provider readiness.
4. Owner approves production environment, verify backup/recovery path and rollback compatibility.
5. Run production migration once using appropriate role/lock and safe sequence. Avoid concurrent migration runners.
6. Deploy backwards-compatible API/web; feature flags off until dependencies ready.
7. Health, synthetic smoke, version/build info, review error rate and latency.
8. Publish changelog with commit and operator; observe post-release window.

Suggested scripts match Testing.md. Do not create CI that always succeeds via suppressed exit code. No secret in log; artifacts redacted and access controlled. Provider deployment auto-trigger must not bypass production checks; choose controlled promotion.

## 7. Deployment sequence and rollback

Backward-compatible schema migration first only after review, then API, then compatible web, smoke. For breaking changes use expand/contract with dual-read/write only when truly necessary; contract later approved. If deployment fails, stop, inspect request IDs/metrics, rollback previous compatible app deployments. DB rollback not automatic; preserve data, use planned corrective migration or restore with explicit approval and loss assessment. Never reset production database.

Postdeploy smoke: web public page, read current prices, comparison fixture, authenticated protected route test account, merchant permission check through safe non-destructive read, moderation only against staging test data unless production test explicitly authorized. Health endpoints minimal. Verify actual deployment ID/commit.

## 8. Monitoring and alerting

| Signal | Initial candidate trigger | Response |
|---|---|---|
| Availability | Consecutive synthetic failure / monthly SLO risk | Investigate provider, rollback/incident |
| API latency | p95 >700ms public reads sustained in pilot traffic | Inspect query plan/load, profile |
| Error rate | 5xx >2% sustained 5 min, minimum sample threshold | Alert operator, triage by route |
| DB | Connections close to pool limit, storage trend, slow queries | Tune pool/query; scale only measured |
| Data freshness | Majority not fresh within configured window | Steward outreach, mark data stale |
| Moderation backlog | Oldest pending exceeds agreed pilot review period | Assign moderator, pause expansion |
| Coverage | <70% complete comparison coverage over enough requests | Diagnose commodity/merchant gaps |
| Queue (P1) | Dead-letter/retry backlog | Inspect worker/source, idempotent replay |
| Security | Anomalous access/repeated denied/private upload | Review, contain, audit |
| Spend | Configured threshold/exceeding budget | Owner review, remove nonessential resources |

Thresholds are proposed and must be adjusted with actual baseline. Never expose PII in alerts. Logs structured with correlation request ID, no tokens or evidence. Use minimum operational dashboard: uptime, error, latency, DB, data freshness, coverage, report queue. SLO 99.5% monthly target; error budget ~0.5% measured time, not guarantee.

## 9. Backup and disaster recovery

Initial desired RPO <=24h and RTO <=4h subject to selected service's backup and restore capabilities. Before real-user release configure backup schedule/retention and access, run restore into isolated DB, confirm representative app reads/constraints/roles and restore time. If provider lacks needed restore features, choose approved alternative or revise SLO explicitly. Do not claim provider automatic backup is tested until restore evidence exists.

Recovery steps: contain writes if needed, identify last trustworthy backup, define recovery scope and data loss with owner, restore to isolated resource, validate, switch only after approval, monitor, record timeline. Preserve logs and communicate incident appropriately.

## 10. Infrastructure evolution

P0 single API and managed DB; introduce Redis only after measured cache need/rate-limiter shared store or job workload. Worker separate on P1 if jobs need independent lifecycle. PostgreSQL indexes and pool efficiency before read replicas. Object storage enabled only with private policy verified. No Kubernetes, service mesh or message broker until explicit ADR and workload need.

## 11. Release readiness checklist

Production configuration checked, scoped roles, no secrets in source/client, HTTPS/CORS, migration review, CI raw outputs, staging access and E2E, backup restore, rollback owner, alert paths, privacy notice and pilot consent, cost cap. Critical security/test findings resolved. Mark incomplete gates NOT VERIFIED and do not call production-ready.
