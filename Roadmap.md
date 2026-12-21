# Overall Development Roadmap | PanganDekat

**Version:** 1.0.0 | **Project owner:** Rizqi | **Status:** Local demo implemented 2026-12-22 while M0 field validation remains open. No release approval.

## 1. Planning assumptions

16 weeks part-time at 10–15 hours/week (roughly 160–240 hours). Scope is one market area, limited merchants and commodity set. Time, cost and skills are estimates; no release date promised. Review after discovery based on data and workload. Keep P0 bounded. Redis, OCR, maps, AI, multi-city and payments cannot delay core flow.

## 2. Milestone roadmap

| Week | Milestone | Core work | Exit gate |
|---|---|---|---|
| 1–2 | M0 Discovery | 15–20 interviews; merchant visits; source access and unit survey; competitor walkthrough | Recurring problem and viable local data plan documented; owner go/no-go |
| 3 | M1 Product design | Task flows, wireframes, mobile prototype, usability sessions, prioritized requirements | Users understand stale/partial estimates; usability findings recorded |
| 4 | M2 Architecture baseline | ERD, contract, ADR, threat model, cost/hosting review | Scope and technical trade-offs approved; open risks tracked |
| 5 | M3 Foundation | Repo, pnpm/Turbo, Next/Nest, local DB, initial migration, CI, staging skeleton | Reproducible setup, raw checks and deployed health path |
| 6–7 | M4 Price vertical slice | Regions/catalog/merchant/observations, public search/history, comparison engine | Test seeded exact prices/units/stale/missing; deploy staging slice |
| 8 | M5 Planner | Guest list, budget, auth integration, save lists, comparison UX | Guest core journey complete; owner isolation verified |
| 9 | M6 Merchant | Membership and merchant update, history/correction | Active/revoked and cross-merchant tests; real candidate workflow |
| 10 | M7 Community data | Report, moderation queue, audit, optional evidence only if secure | Pending isolation, concurrency, idempotency tests |
| 11 | M8 Responsive quality | Phone/tablet/desktop, access labels and input states; PWA baseline manifest | Device/accessibility task checks; no advanced offline required |
| 12 | M9 Security | Role/ownership, direct DB restrictions, secrets/rate/limits, privacy review | Critical findings resolved; risk decisions documented |
| 13 | M10 Release candidate | Staging, performance, backup restore, monitoring, runbook, UAT | All P0 critical gates; owner release approval |
| 14–15 | M11 Pilot | 30–50 user invitation target, 5–10 merchants, 10–15 variants, daily data review | Evidence of usage, accuracy and coverage; incidents tracked |
| 16 | M12 Evaluation | Fix high-priority defects, measure, decide release/iterate/pivot, prepare portfolio artifacts | Document go/revise/stop with actual results |

## 3. Critical path

Problem validation → consented data source + comparable variant policy → catalog and observations → public price → comparison → planner → merchant/report data maintenance → staging reliability/security → pilot. A blocked official-data integration is not critical path because approved manual collection is the fallback.

Do not build merchant analytics, OCR or notification service before actual core journey. A vertical slice that works with fictional test data can precede full portal, but pilot needs real consented data and source controls.

## 4. Stage gate details

**M0:** Research notes and evidence, sampled merchant prices and unit taxonomy, recruitment plan, access policy, no false demand claims. If weak, stop/revise.

**M2:** PRD requirements and acceptance IDs, architecture review, API contracts, schema migration plan, threat register, budget/hosting assumptions and data correction policy. Owner signs significant decisions.

**M4:** At least one public search + detail + comparable complete basket and partial basket demo on staging; exact rounding, stale-only, reference-only tests; raw build/lint/type/test results. No fabricated "complete" without demonstration.

**M7:** Merchant authorized changes and moderator report approval/rejection transactional. No unauthorized write. Privacy and evidence constraints.

**M10:** All release gates in Testing, Security and DevOps. Production deployment only after approval. Confirm provider capabilities and costs at implementation date.

**M12:** Compare target vs actual performance and research findings; decide expansion based on evidence, not merely code count.

## 5. Sprint planning

Use 1-week timebox; weekly review and reprioritization. Keep task WIP <=2 significant work items. Typical 10–15 hour allocation: 60–70% engineering, 20% user/field feedback, 10–20% verification/documentation. During discovery invert toward research. If deadline slips, cut optional features, not security, data correctness or core tests.

| Status | Meaning |
|---|---|
| Backlog | Not selected or dependent |
| Ready | Scope/acceptance/dependency clear |
| In progress | Active branch and owner |
| Review | Changes and evidence available |
| Verified | Relevant checks pass; acceptance confirmed |
| Done | Merged/deployed as required; docs and evidence recorded |
| Blocked | Explicit dependency/risk; no hidden partial completion |

## 6. Ownership matrix

| Work | Responsible | Accountable |
|---|---|---|
| Research and product | Product owner + researcher | Rizqi |
| UX and architecture | Designer/architect role | Rizqi |
| Development | Full-stack engineer | Rizqi |
| Test and security | QA/reviewer role | Rizqi |
| Data moderation | Authorized steward/moderator | Rizqi |
| Deployment/operations | Operator | Rizqi |

One person may hold these roles; use role-specific review/checklists to avoid conflating implementation and evidence. Seek external peer review where feasible.

## 7. Budget and capacity governance

No actual cost committed. Check provider pricing, data backup/limits, compute, domain, storage, error monitoring and egress before provisioning. Choose resource limits and monthly cap approved by owner. Use free/local/staging where suitable without sacrificing real-data security and recovery. Track field time, merchant acquisition effort, cloud spend and moderation hours.

## 8. Risk register and contingency

| Risk | Probability / impact (qualitative) | Trigger / response |
|---|---|---|
| Poor update frequency | High/high | Stale data dominates → reduce item/merchant scope, assisted workflow |
| Weak demand | Medium/high | Interviews/tasks fail → revise premise or stop |
| No authorized official data | Medium/medium | Access unclear → field/merchant source only |
| Scope creep | High/high | P1+ work before core → freeze and remove from sprint |
| Auth/permission defect | Medium/high | Negative test fail → block release |
| Incorrect normalization | High/high | Mismatch/variance → revise variant policy and tests |
| Solo capacity | High/medium | Two missed milestones → reduce features/extend timeline |
| Privacy/source abuse | Medium/high | Incident → contain, revoke, audit, remediate |
| Cloud outage/cost | Medium/medium | SLO/budget threshold → review/rollback/use approved recovery |

## 9. Portfolio and launch assets

After evidence: architecture diagram, demo with fictional or consented data, public repository README, API docs, test report, CI screenshots, pilot metric report (anonymized), technical retrospective and known limitations. Do not use private merchant/user material without consent. A polished portfolio cannot substitute successful pilot.

## 10. Expansion criteria

P1 only after core utility and data operations stable. P2 OCR/anomaly scoring after sufficient labeled errors and ongoing human review; validate model metrics and privacy. P3 multi-city only after repeatable onboarding and local moderation, per-city coverage and cost model. Separate ADR for infrastructure changes, public API/security and B2B aggregated privacy. Payments/delivery would be a distinct product decision.
