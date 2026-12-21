# Security, Privacy and Threat Model | PanganDekat

**Version:** 1.0.0 | **Status:** Security requirements and threat model, controls not yet tested

## 1. Scope and objectives

Protect identity, price integrity, merchant permissions, private reports/evidence and availability. Minimize personal data and collect only required information. Use established security libraries and verified provider integrations rather than custom cryptography. Security requirements are cross-cutting, not a separate late sprint only.

## 2. Assets and trust boundaries

| Asset | Sensitivity | Controls |
|---|---|---|
| Public approved prices/catalog | Public, integrity critical | Provenance, audit, immutable facts, withdrawal |
| User profile/saved lists/budget | Private | Owner scope, no public cache, minimal data |
| Reports/evidence | Restricted | Owner/moderator ACL, private storage, temporary links |
| Merchant memberships | Restricted | Admin grant/revoke, resource check, audit |
| Tokens/secrets/DB credentials | Highly confidential | Secret store, short-lived token, no logging/client secrets |
| Audit/logging | Restricted | Redaction, append-only policy, limited access |
| Backup and restores | Restricted | Access control, encryption as configured, isolated drills |

Trust boundaries: browser → API; API → Auth issuer; API → DB/storage; admin/merchant portals → protected resources; external data source → quarantine/validation; CI/CD → environments.

## 3. Threat register

| ID | Threat | Impact | Required mitigation / test |
|---|---|---|---|
| T01 | IDOR / BOLA on saved lists | Private data leak | Ownership check, foreign ID test |
| T02 | Spoof client userId/role | Privilege escalation | Verified principal from token and server permissions; tamper test |
| T03 | Cross-merchant modification | Price integrity | Active membership per merchant; revoked/foreign scope test |
| T04 | Unauthorized admin action | Data manipulation | Strong role guard, audit, role matrix tests |
| T05 | Fake reports and spam | Misinformation, moderation load | Rate cap, duplicate checks, pending status, human decision |
| T06 | Double moderation | Duplicate publication | Transactional conditional transition and unique FK |
| T07 | Data source injection/poisoning | Wrong prices | Authorized ingestion, schema/unit checks, quarantine |
| T08 | Injection/XSS | Compromise/session abuse | Parameterized ORM, DTOs, output escaping, avoid HTML injection, CSP review |
| T09 | Malicious file / path traversal | Evidence compromise | Private buckets, generated key, type/size/content validation, scanning or disable |
| T10 | Token replay/expiry issues | Account misuse | TLS, verified issuer/signature/audience/expiry, expiry/recovery tests |
| T11 | CORS/CSRF misconfiguration | Cross-site abuse | Exact allowlist; CSRF protection if cookie auth; safe token flow |
| T12 | Secret leak in repo/client/log | Infrastructure compromise | Secret scanning, env validation, redaction, rotate |
| T13 | Query/DoS abuse | Service outage | Pagination, payload limits, rate limits, timeouts, bounded comparison |
| T14 | Insecure direct database access | Unauthorized data exposure | Restricted DB role, disable/deny application table direct anonymous access; tests |
| T15 | Privacy abuse via location/evidence | Exposure of people | Optional coarse area, consent, redact, retention/deletion |
| T16 | Supply-chain dependency compromise | Application compromise | Lockfile, review, scan, protected CI |
| T17 | Misconfigured backup or migration | Data loss | Restore drill, migration review, environment separation |
| T18 | Incorrect ranking misinformation | User misunderstanding | Complete-only ranking, freshness, variant basis and explicit estimate |

## 4. Authentication and authorization

Use managed Supabase Auth for sign-in, recovery and token issuance according to reviewed integration. Validate token server-side via supported verification mechanism. Check signature, issuer, configured audience, expiry, and subject. Do not merely decode token. Handle key refresh/rotation and fail closed for protected route if verification fails. Map subject to internal user; auth credentials remain in provider. Use secure browser token handling recommended by provider; never put tokens in URLs or log. Review XSS and CSRF model if sessions use cookies (Secure, HttpOnly when applicable, SameSite, CSRF defenses).

| Action | Guest | User | Merchant member | Moderator | Admin |
|---|---|---|---|---|---|
| Browse public approved prices | yes | yes | yes | yes | yes |
| Compare transient basket | yes | yes | yes | yes | yes |
| Saved list/report own | no | own | own | own | own |
| Merchant update | no | no | assigned active merchant | no unless assigned | only explicit authorized operation |
| Review reports/evidence | no | own status only | own status only | assigned permission | authorized |
| Approve/reject | no | no | no | yes | yes |
| Manage catalog/membership | no | no | no | no | yes |
| View audit | no | no | no | scoped if required | restricted |

Roles additive only through explicit grants; admin does not get implicit merchant-write route bypass unless designed. Deny by default. Test anonymous, expired, wrong audience, user member of different merchant, revoked member, moderator and admin. Return 404 for private resource existence concealment where appropriate, consistent documented behavior.

## 5. Application hardening

- Schema allowlist, no mass assignment, explicit DTO mapping. Validate range/unit, UUID, cursor, body size, file limits.
- All database access parameterized; raw SQL bound parameters, reviewed.
- Content Security Policy and security headers reviewed; XSS sanitization/escaping; no user HTML.
- Rate limit auth/report/comparison separately, tune from baseline; multi-instance limits require shared implementation.
- CORS explicit allowed origin/method/header; no broad wildcard credential configuration. Enforce HTTPS.
- Secure upload: generated storage key, private bucket, grant scoped per report, size max 5MiB candidate, MIME sniff plus content validation, scan/quarantine. If inability to safely scan/validate, disable evidence upload in P0 and accept structured reports only. No filenames used as paths.
- Audit: user/actor ID, action, entity, request ID, outcome; redact sensitive metadata; restrict and monitor access. Audit changes to verification, membership and withdrawal.
- Rate and abuse: correction/appeal channel, block recurrent malicious contributors through documented policy, no public personal data.

## 6. Privacy and data lifecycle

Collect minimal account identifier, optional display name, voluntarily selected region and own lists/reports. Avoid bank/payment data, exact home address, persistent precise location, government IDs and unnecessary contact. Ask location permission only for relevant P1 action; manual alternative. Do not include raw location in analytics. Merchant public address only with consent. Evidence may contain receipt/phone/name; instruct redaction, validate purpose, restrict access and avoid whole files in logs.

Before real-user pilot, establish privacy notice, controller/contact, lawful processing basis, consent when needed, data subject request procedure, retention schedule, deletion/anonymization process and processor/provider agreements as relevant. Review applicable Indonesian Personal Data Protection rules (including UU No. 27 Tahun 2022) with qualified guidance when needed. This is design guidance, not legal compliance certification.

Proposed retention for decision: private evidence 90 days after report resolution, operational logs 30 days, backup expiration according to provider and approved policy, immutable price facts maintained only with minimized contributor attribution. Resolve retention for audit records and account deletion; document who can access backup and how deletion propagates. Test deletion/anonymization in staging.

## 7. Secret management

Environment variables typed and validated at boot. Public build variables only public URLs/anonymous key if intended. Never place service role/DB/CI secret in NEXT_PUBLIC or client bundle. Separate staging and production secrets; short-lived deployment credentials where supported; least privilege and protected environments. Maintain test fixtures devoid of actual data. Scan repo, commit history when incident, build output and dependencies. Rotate suspected leaked key immediately; do not commit .env.

## 8. Incident runbook

1. Detect and classify impact; record time, request IDs, affected scope without PII.
2. Contain: revoke compromised credentials/membership, disable affected route/source, pause publication or rollback app. Owner approves high-risk destructive operations.
3. Preserve needed logs/evidence in restricted storage; do not delete history to conceal issue.
4. Remediate: fix root cause, tests, rotate tokens/keys, restore data only through approved plan.
5. Verify staging, deploy controlled fix, smoke and monitor.
6. Assess user/regulatory notifications with qualified privacy/legal guidance if relevant. Record timeline and CAPA.

Price integrity incident: withdraw affected observations with reason, flag stale/uncertain, re-review source and notify affected users only if appropriate. No unsupported assurance. Service outage: serve safe public information only if genuinely cached and marked stale.

## 9. Release security checklist

- Auth issuer/expiry and negative tests pass; guard coverage and ownership checked.
- Merchant roles, admin privileges, direct DB restrictions and evidence private access tested.
- DTO, rate/body limits, CORS, CSRF model, safe error messages and no secrets verified.
- Dependency/secret scans, lockfile review, migration and backup restore verified.
- Incident owner/contact, privacy notice, retention and support channel established.
- No unresolved critical findings; high findings reviewed with documented mitigation and owner approval or block release.

Security controls require implementation and verification. This document does not claim the product is secure or legally compliant.
