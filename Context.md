# PanganDekat | Persistent Project Context

**Version:** 1.0.0 | **Date:** 2026-12-20 | **Lifecycle:** Pre-discovery

## 1. Identity and mission

PanganDekat (working name), tagline **Belanja lebih cerdas, hemat, dan terencana.**, is a food price intelligence and shopping decision-support platform for Indonesia. It is not an e-commerce checkout, official government price authority, financial advisor, or guarantee of the lowest price.

Mission: provide transparent, comparable, locally relevant price information so users can estimate a shopping basket and choose a practical option while understanding the age and source of the evidence.

Product principles:

- Accuracy before volume; freshness before presentation.
- Useful without login; account only when saving or contributing.
- Local first, national-ready architecture without premature national rollout.
- Explain the comparison; never imply incomplete baskets are cheaper.
- Privacy by default, no mandatory precise geolocation, accessible mobile-first UI.
- Ship a testable vertical slice before advanced architecture.

## 2. Project owner and collaboration

Rizqi is product owner, lead developer and final approval authority. The acting software architect proposes trade-offs and checks coherence, not fictitious execution. Roles for pilot are researcher, moderator, merchant liaison, QA reviewer and operator; one person may hold more than one role in a student project, but separate permissions remain in the application.

Developer workflow: discover → validate → design → implement → verify → stage → pilot → measure → iterate. No operation with destructive impact, production migration, deletion of real data or significant cost may proceed without explicit approval. Never assume a deployed production environment exists.

## 3. Locked baseline and open assumptions

| Topic | Baseline | Status |
|---|---|---|
| Product | Location-based price and basket comparison | Approved |
| Name | PanganDekat | Working name; legal/domain clearance pending |
| Users | Households and students in Surabaya | Pilot hypothesis |
| Access | Responsive web PWA | Approved |
| Architecture | Modular monolith | Approved |
| Core stack | Next.js, TypeScript, NestJS, Prisma, PostgreSQL | Approved |
| Authentication | Supabase Auth; API validates JWT and permissions | Approved design; integration to verify |
| Geography | Manual location choice first; optional coarse proximity | Approved |
| Price sources | Authorized official data, merchant updates, community reports, field survey | Access terms and partner participation pending |
| PWA offline | Public cached reads and offline notice; no sensitive caching | P1 unless pilot need dictates earlier |
| AI/OCR | Deferred | P2; gated by data quality |
| Commercial model | Free consumer access; potential B2B later | Hypothesis, not launched |

## 4. Product vocabulary

- **Commodity:** generic category such as beras, eggs, or cooking oil.
- **Variant:** specific comparable quality/brand/type and canonical measurement unit.
- **Merchant:** price-reporting outlet, stall or shop. A market may contain merchants.
- **Observation:** immutable published price at a stated time and source.
- **Report:** untrusted submission awaiting review; not public price evidence.
- **Fresh:** within configured policy window for a commodity; baseline 48 hours for pilot pending field results.
- **Basket:** items with explicit quantities and variants, independently priced per merchant.
- **Complete comparison:** all required items have usable comparable observations, not merely some items.
- **Estimate:** computed price only, not reservation, actual final bill or stock guarantee.

## 5. Scope contract

P0: discovery; anonymous price explorer; catalog and location selection; price history; comparison; basket and budget; authenticated reporting; merchant management; moderation; operational basics; pilot deployment. A guest may create a transient basket; persist it only locally or in an authenticated account. P1: maps, notifications, favourites, repeat lists, offline public data, verification enhancements. P2: OCR, anomaly assistance, advanced trend/recommendation. P3: multi-city and analytics/API integrations. No payments, delivery, consumer checkout, ads ranking or nationwide launch in P0.

## 6. Constraints and invariants

1. Use IDR with exact integer money; normalized quantities in integer base units or exact decimals with explicit rounding.
2. Compare only compatible variants and units. Never convert litre to kilogram without a documented commodity-specific factor.
3. A price change creates a new observation; never overwrite history.
4. A report is not public data until approved. Merchant observations are attributable and authorized; verification claims are accurate.
5. Missing/expired data is visible; no fictional prices, inferred inventory or ranking of incomplete baskets as lowest cost.
6. Transport cost is user supplied or clearly labeled estimate; no hidden assumption of zero travel.
7. API determines identity from verified token; role and ownership from server state.
8. Personal data and evidence private by default. Never store secrets in frontend environment variables.
9. Official data is only ingested with authorized access and provenance; manual seed data must be labeled.
10. An implementation is not done until relevant lint, type, tests, build and functional verification pass with raw evidence.

## 7. Working environment

Preferred repository: pnpm workspace with Turborepo. Apps: web, api, optional worker. Shared packages: ui, types, validation, api-client, eslint-config, tsconfig. Use strict TypeScript, formatter, conventional commits, versioned API, migrations, OpenAPI contract and reproducible local setup.

Deployment target: Vercel web, Railway API/worker, Supabase PostgreSQL/Auth/Storage. Distinct local, preview, staging, production; avoid premature Redis, queues, PostGIS, Kubernetes or paid services without justification.

## 8. Definition of Done and evidence gate

Work item complete only when acceptance criteria pass, relevant unit/integration/E2E tests exist, lint/type/build succeed, security/accessibility impacts evaluated, changes reviewed, docs updated, and exact commands/results recorded. For production release include migration review, backup restore drill, smoke test, metrics, rollback owner. If any gate is unavailable, mark it **NOT VERIFIED**, do not claim completion.

## 9. Immediate action

Run discovery, not a feature sprint: interview 15–20 potential users, recruit 5–10 merchants, collect 10–15 comparable commodity samples, verify access terms. Validate the user journey before building the complete app. See [Pilot.md](Pilot.md), [Roadmap.md](Roadmap.md) and [Backlog.md](Backlog.md).

## 10. Change discipline

Update this file only for durable decisions. Add ADR or PRD change note for changed architecture/scope. Preserve unresolved items rather than inventing results. Every new chat must read this context plus current implementation evidence; this initial file cannot override newer measured facts.
