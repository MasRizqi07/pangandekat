# Repository Agent Instructions | PanganDekat

These instructions govern contributors once this documentation package is placed in a PanganDekat repository. They do not override the host environment's higher-priority rules. **Current status: local MVP with synthetic data. Verify each environment independently.**

## 1. Read before acting

1. Context.md and README.md: approved baseline and scope.
2. PRD.md and Research.md: problem, requirements and unvalidated assumptions.
3. Architecture.md, ADRs.md, Database.md, API.md, Data_Engineering.md, Security.md: boundaries and invariants.
4. Roadmap.md, Backlog.md, Testing.md, DevOps.md: task order and evidence gates.
5. Design.md and Design_System.md before any UI changes.
6. Inspect actual repository files, current branch, package scripts, configuration and status. Newer verified code/evidence can invalidate this baseline; surface discrepancies.

If docs are moved to docs/, adjust links intentionally. Do not overwrite an existing AGENTS.md or user files blindly. Ask for approval before destructive operations, major architecture/scope change, production migration, real data access or resource costs. Do not assume credentials or provider permissions.

## 2. Working protocol

Phase 0 Recon: inventory code, detect unfinished tasks, actual scripts, dependencies, security risks and current test baseline. Confirm current task, requirement IDs, scope and constraints. Avoid full-repo refactor when not requested.

Plan: small prioritized implementation, impacted files, tests, migration/security risk, rollback plan and scope exclusions. Ask owner if significant decision differs from accepted ADR.

Execute: vertical slice first, minimal modular code, incremental commits/PR. No TODO placeholders presented as completed functionality. Do not fabricate data, fake UI actions or omit error states. Implement public and protected routes per contract; verify auth on server.

Verify: run relevant lint, type, unit/integration, build, E2E and negative security checks with raw outcomes. If tool/provider unavailable, report blocker and exact unverified item. No summary-only evidence gate.

Report: changed files, behavior, acceptance IDs, actual logs/exit codes, migrations, security impacts, test coverage limitations, known issue and next action. Update backlog/ADRs only from evidence.

## 3. Engineering standards

- Strict TypeScript; avoid any (document justified exception), prefer clear async/await, typed DTO/contract, no duplicated domain logic.
- SOLID, DRY, KISS and YAGNI proportionately. No microservices, distributed queue/cache or AI unless gate met.
- API identity from verified JWT subject, not request body; guards registered/enforced and tested. Resource ownership/membership enforced server-side.
- PostgreSQL constraints, exact money/units, transactions for approval/publish, immutable observation history, explicit source/time. No direct private application data from client.
- Public data can be cached with correct freshness; protected lists/reports/evidence not cached. No broad CORS, secrets in public env vars, unvalidated uploads, hardcoded credential.
- UI mobile-first, accessible, honest about partial and stale data. Loading, empty, error, retry and disabled states designed.
- No unauthorized scraping or fake official data. Synthetic fixtures clearly marked. No production data in logs, demos or tests.

## 4. Evidence gate

Expected commands after scripts exist: pnpm lint; pnpm format:check; pnpm typecheck; pnpm test; pnpm test:integration; pnpm build; pnpm test:e2e. Verify scripts against package.json before running. Capture exact command, exit code, relevant stdout/stderr and environment, not just "all pass". For security-critical routes test guest, wrong user, wrong merchant, revoked membership, moderator, admin.

Minimum PR: acceptance criteria, changed files, meaningful tests, actual checks, docs update and rollback notes. Production: migration review, backup restore, staging, smoke, approval, monitoring. If unavailable, write NOT VERIFIED; do not claim production-ready.

## 5. Priority and boundaries

P0 only until discovery and core slice gates pass: public catalog/price, basket comparison, budget, auth, scoped merchant, moderated reports and operations. P1 notifications, map, offline and favourites later. OCR/anomaly/AI P2; multi-city/API P3. No marketplace/payment/delivery. Never change unrelated code because it "looks wrong" without scope agreement.

## 6. Report format

**Task / status:** requirement and backlog ID; completed/partial/blocked.

**Changes:** file list, behavior, rationale, decisions.

**Evidence:** command, raw output summary with path/log, exit code; tests and manual screenshots when relevant.

**Risk & rollback:** migration, auth, privacy, data quality impact; rollback steps. Include known gaps.

**Next:** one highest-priority task and owner decision needed. No unverifiable numeric claims, no fake success. Ship small verified increments before broad audits.
