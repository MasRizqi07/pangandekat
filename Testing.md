# Quality Assurance and Verification Strategy | PanganDekat

**Version:** 1.0.0 | **Status:** Test plan, no application tests executed

## 1. Quality principles

Behavior-based tests for critical business rules, realistic fixtures, isolated environments, evidence over narrative. Tests must fail for meaningful regressions, not merely confirm mocks. No production user data in fixtures. Coverage percentage is diagnostic, not a substitute for critical path verification.

## 2. Test pyramid

| Level | Tools | Scope |
|---|---|---|
| Static | ESLint, TypeScript strict, formatter, build | Code inconsistency, types, compile |
| Unit | Vitest for shared logic/web, Jest or Vitest for API chosen during setup | Exact money, unit transforms, freshness, ranking, pure rule |
| Integration | Supertest, isolated real PostgreSQL test DB | API DTO/roles, migrations, auth claims, transactions |
| Contract | OpenAPI validation, API client schema tests | Paths, fields, errors, authorization behavior |
| E2E | Playwright | Guest discovery/list/compare, user/report, merchant, moderation |
| Accessibility | Automated axe-compatible check + manual keyboard/screen reader | Critical pages and forms |
| Performance | Load tool chosen at setup; Lighthouse/field metric instrumentation | Pilot load and mobile UX |
| Security | Dependency/secret scanning, negative integration tests, review | Trust boundaries and access |
| Operations | Staging smoke, backup restore, rollback drill | Actual deployability and reliability |

## 3. Critical test cases and traceability

| ID | Requirement | Scenario | Expected |
|---|---|---|---|
| TC-01 | FR-01/02 | Guest explores region + catalog | No login; variant/unit accurate |
| TC-02 | FR-03/04 | Price observed time/source, stale result | Fresh/stale correct; history gap honest |
| TC-03 | FR-07 | 2kg from 1kg price | Exact expected integer line |
| TC-04 | FR-07 | Fraction proportional rounding | Half-up per line; total deterministic |
| TC-05 | FR-07 | kg vs g compatible | Proper conversion |
| TC-06 | FR-07 | litre vs mass or different quality | Incompatible, not auto-converted |
| TC-07 | FR-07 | One item missing | Partial option, total null, excluded ranking |
| TC-08 | FR-07 | Stale item and newer withdrawn item | Stale excluded, withdrawal logic correct |
| TC-09 | FR-07/08 | Transport absent or known zero | Null vs zero distinct; ranking basis explicit |
| TC-10 | FR-07 | Reference-only observation | Not merchant eligible |
| TC-11 | FR-05/06 | Guest edit/save after login | Basket preserved safely, owner list only |
| TC-12 | FR-06/15 | Other user's list ID | No leak or write |
| TC-13 | FR-09 | Expired/wrong audience JWT | Protected endpoint 401 |
| TC-14 | FR-10 | Community report valid | Pending; not published |
| TC-15 | FR-10 | Duplicate idempotency key | Same result; conflict on changed payload |
| TC-16 | FR-11/12 | Active membership update | One new observation; history unchanged |
| TC-17 | FR-11/12 | Foreign/revoked merchant member | Denied |
| TC-18 | FR-13 | Approve pending report | One observation + audit atomically |
| TC-19 | FR-13 | Parallel approvals | One succeeds, other documented conflict/idempotent |
| TC-20 | FR-13 | Transaction failure before commit | No approved report or partial observation |
| TC-21 | FR-14 | Non-admin catalog mutation | Denied, existence not leaked |
| TC-22 | FR-15 | Unauthorized evidence URL | Private; signed access scoped |
| TC-23 | FR-16 | Offline, empty, unsupported region, 503 | Accurate and actionable state |
| TC-24 | NFR-04 | Keyboard and screen-reader form | Focus/error accessible |
| TC-25 | NFR-05 | Mobile/tablet/desktop viewport | No clipping/essential horizontal overflow |
| TC-26 | NFR-06 | Import replay/duplicate | No duplicate observations |
| TC-27 | NFR-07 | Malformed body, query size, XSS payload, CORS | Safe validation/rejection, no leaks |
| TC-28 | NFR-08 | Backup restored to isolated environment | Critical counts/data access verified, time measured |
| TC-29 | NFR-10 | Error log and request ID | Correlation; no sensitive content |
| TC-30 | FR-12 | Old timestamp reported after newer event | Historical; latest unchanged |
| TC-31 | FR-13 | Reject report | Status rejected, no observation |
| TC-32 | FR-08 | Budget exceeded | Correct amount; visual + text status |
| TC-33 | FR-03 | No active merchant data | Do not represent aggregate as store quote |
| TC-34 | NFR-01 | 20 concurrent pilot sessions | Report p95/error rate and dataset/environment |
| TC-35 | Security | Spoof role/userId in request | Ignored/rejected; principal from token |
| TC-36 | Security | Direct anonymous database/data API table access | Private tables inaccessible |

## 4. Testing fixtures

Use clearly fictional merchants, price observations and users. Include 3 merchants, variants with different units/grades, fresh/stale/withdrawn/reference records, pending/approved/rejected report, two users and two merchant memberships (active/revoked), moderator/admin. Include edge amounts and dates. Keep time deterministic by clock injection or fixed timestamp; ensure Asia/Jakarta display tests cross UTC day.

Integration setup applies actual migrations to isolated DB, seeds fixtures, resets only test schema approved by environment check. Do not run destructive reset against staging or production. Test authorization with provider verification integration and controlled test tokens or valid test issuer; don't bypass guard in authorization tests.

## 5. Acceptance testing by role

Guest: select area, search exact variant, open price, add quantities, compare two complete merchants and one partial, understand data time/missing items.

Consumer: authorize, retain guest list safely, save own list, submit price, verify pending status, view resolved report, attempt unauthorized access (negative).

Merchant: sign in, see own merchant only, publish new observation, verify history and current price, deny cross-merchant access.

Moderator: review pending submission, inspect authorized evidence if enabled, approve/reject with reason, validate observation and audit, concurrent approval test.

Operator: deploy staging, migrate, health check, monitoring alert simulation, restore drill, rollback app exercise.

## 6. Performance and reliability plan

Start with realistic seed including intended pilot merchants/variants and historical observations; report record counts. Test 20 concurrent users for public price and comparison over documented warmup/duration; capture p50/p95/p99, errors, throughput and DB connections. Target p95 <700ms public read for pilot; measure comparison separately, avoid universal claims. Identify slow queries, indexes and payload size. Mobile lab check CWV targets and slow network; distinguish lab from actual field. No load testing on production without explicit owner approval.

Initial service SLO 99.5% monthly. Synthetic uptime + actual request rate; specify observation window. Recovery target RPO <=24h/RTO <=4h, drill restored dataset in isolated environment. If provider plan can't meet target, change plan or revise target honestly before pilot.

## 7. Accessibility and visual validation

Automated contrast/semantic scan with keyboard-only manual and screen-reader smoke using core screens. Test 320px reflow, representative phone/tablet/desktop, zoom 200%, reduced motion, visible focus, form errors, chart text alternatives. Capture screenshots for critical pages and review layout at actual viewport. No decorative image dependency. Record known issues and severity; fix user-blocking issues before pilot.

## 8. Release gates and evidence checklist

Suggested root scripts to establish during foundation:

    pnpm install --frozen-lockfile
    pnpm lint
    pnpm format:check
    pnpm typecheck
    pnpm test
    pnpm test:integration
    pnpm build
    pnpm test:e2e

Exact scripts must match package configuration; they are proposed, not executed. CI provides raw logs, exit codes, test summary/artifacts and build status. Additional gates: secret/dependency scanning, migration dry review, API compatibility, smoke, accessibility, backup and security review. No critical unresolved issue. Critical P0 test list must be passed; flaky tests investigated rather than hidden. Any skipped gate reported NOT VERIFIED with reason and next step.

## 9. Bug management

Severity: S0 security/data loss/outage; S1 core flow incorrect/blocked; S2 degraded workflow with workaround; S3 minor cosmetic. S0/S1 block release unless issue invalidated with evidence; S2 documented decision; S3 backlog. Record environment, actual vs expected, reproduction, request ID/screenshot if safe, requirement ID, evidence and owner. Regression test added for business/security bug.

## 10. Quality report template

Commit/ref; scope; environment; commands and raw outcomes; tests passed/failed/skipped; migrations; security and access results; device checks; load conditions; remaining risks; artifacts; go/no-go and owner. State not implemented/not verified explicitly. Never translate a planned test into a passing result.
