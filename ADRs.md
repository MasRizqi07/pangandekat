# Architecture Decision Records | PanganDekat

**Version:** 1.0.0 | **Baseline:** Product owner approved recommended concept and architecture; details subject to verification

Each accepted decision has a rationale, rejected alternative, consequence and revisit trigger. A material change requires a new numbered ADR; retain superseded history. No decision implies implementation complete.

| ADR | Status | Decision / rationale | Alternative and trade-off | Revisit trigger |
|---|---|---|---|---|
| ADR-001 | Accepted baseline | Modular monolith NestJS for limited team/transactions/deployment | Microservices distribute complexity and operations prematurely; monolith needs module boundaries | Independent scale/team/release bottlenecks proven |
| ADR-002 | Accepted baseline | TypeScript strict, Next.js web + NestJS API, pnpm/Turbo | Single full-stack framework simpler but separates API contract less; two apps increase deploy overhead | Maintenance cost or product needs invalidate separation |
| ADR-003 | Accepted baseline | PostgreSQL/Prisma for transactional history, relational integrity and audit | Document DB flexible but relational queries/constraints harder; Prisma limitations may need reviewed SQL | Evidence of query fit or required feature unavailable |
| ADR-004 | Accepted baseline | Versioned REST/OpenAPI for public/protected resource contracts | GraphQL flexible but extra authorization/cache complexity; tRPC tight client coupling | Multiple clients/requirements justify change |
| ADR-005 | Accepted baseline | Mobile-first responsive PWA, native apps deferred | Native apps improve some device features but require more code/distribution | Proven device/browser capability gap and demand |
| ADR-006 | Accepted baseline | Immutable price observations with source/time/variant and explicit correction | Overwrite latest simpler but loses history and trust | Retention/privacy obligations demand narrower storage, handled safely |
| ADR-007 | Accepted baseline | Community reports pending human review; attributed merchant updates scoped, suspicious data held | Direct crowdsourcing faster but risks false prices and trust | Quality metrics support reviewed automation with human fallback |
| ADR-008 | Accepted baseline | P0 deterministic exact price comparison; AI/OCR P2 | AI prediction attractive but insufficient data and trust risk | Labeled data, measured accuracy/benefit/privacy |
| ADR-009 | Accepted baseline | Managed providers Vercel/Railway/Supabase | Self-managed VPS/complex cloud increases operator work; managed services introduce cost/lock-in | Provider capability, cost, reliability or portability constraints |
| ADR-010 | Proposed technical detail | Managed auth; Nest verifies token + server role/member lookup; no direct private data access | Custom credentials/role in client simpler superficially but insecure; provider dependency | Auth integration proof or security model needs change |
| ADR-011 | Proposed technical detail | Exact integer IDR, canonical base units, per-line half-up; no incompatible conversions | Float/normalized displayed unit price quicker but wrong rounding | Pack-purchase constraints discovered; adjust documented rule |
| ADR-012 | Proposed technical detail | Complete fresh baskets only ranked; partial/unknown travel separate | Rank partial total gives deceptive results | User testing reveals alternative safe presentation |
| ADR-013 | Proposed technical detail | Manual consented ingestion first; official adapter disabled until access/terms validated | Depend on scraping/API assumption risks legal and technical blockage | Authorized interface and data mapping verified |
| ADR-014 | Proposed technical detail | Redis/BullMQ/PostGIS as needed, not required foundation | Premature complexity vs later rework | Measured workload or geographic search justification |
| ADR-015 | Proposed technical detail | Public read without login; guest transient local basket | Mandatory login enables persistence but harms access | Privacy/accessibility/user evidence warrants adjustment |
| ADR-016 | Proposed technical detail | Optional evidence only with private storage/content validation | Public upload or unscanned files unsafe; disabling loses proof richness | Secure evidence flow verified |

## ADR template

**ID/date/status/owner:** Proposed, Accepted, Superseded, Rejected.

Context: concrete problem and evidence. Decision: precise scope. Alternatives: viable choices, cost/complexity/security. Consequences: positive, negative, migration/rollback. Verification: tests, benchmark, user research. Revisit trigger: measurable condition. Approver: product owner. Related requirement/incident links.

## Review gates

Verify official integration permission, working name clearance, provider configuration, JWT verification path, exact unit policy, PWA browser support, cost cap, backup restore and real pilot. Record new ADRs if evidence changes baseline. Proposed technical details remain implementable defaults but must be reviewed before irreversible decisions.
