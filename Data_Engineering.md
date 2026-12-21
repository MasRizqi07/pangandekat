# Data Engineering and Price Intelligence | PanganDekat

**Version:** 1.0.0 | **Status:** Data protocol design, no production dataset collected

## 1. Objective

Deliver attributed, comparable, recent price observations with explicit limitations. The product is only as useful as the data coverage and correctness. Never create invented observations or use aggregate regional data as an individual merchant quote.

## 2. Source taxonomy

| Source | Granularity | Trust handling |
|---|---|---|
| MERCHANT | Merchant + exact variant + time | Authorized membership; attributed, not automatically independently verified |
| COMMUNITY | Merchant + reported variant/time | Pending until moderation |
| FIELD | Consent-based survey at merchant | Attributed to survey and review |
| REFERENCE | Aggregate regional/source granularity | Source/time visible; not eligible merchant comparison |

Verification statuses proposed: ATTRIBUTED, REVIEWED, DISPUTED, WITHDRAWN (publication status separate). Never label an attributed merchant observation as independent verification without actual check. Maintain source registry with name, access approval, contact channel, schema, refresh policy, terms notes, data granularity and failure behavior.

PIHPS and Bapanas are reference candidates. Confirm reuse/access, attribution, refresh, license and permitted interface before automated ingestion. Manual authorized observation collection works independently. No unauthorized reverse engineering, scraping or assumptions of a public API.

## 3. Ingestion pipeline

    source record
       -> validate schema and source permissions
       -> map region / merchant / variant IDs
       -> normalize package quantity into canonical base unit
       -> validate price, currency, observed time
       -> duplicate and anomaly screening
       -> pending moderation where required
       -> atomic publish with lineage/audit
       -> latest-price query and freshness computation
       -> quality metrics and correction flow

Keep import job id, original permitted source reference, external stable ID or fingerprint and created_at. Store raw source payload only when policy permits and necessary; redact PII. On import failure quarantine errors with actionable reasons, never silently drop or publish malformed rows. Reprocessing idempotent.

## 4. Commodity ontology

| Commodity | Initial variant examples | Canonical unit |
|---|---|---|
| Beras | Medium, premium (quality clearly defined locally) | g |
| Telur | Ayam ras, grade/pack basis | g or piece, separate variants |
| Minyak goreng | Type/brand/package definition | ml |
| Gula pasir | Grade/brand if relevant | g |
| Cabai rawit | Exact type/condition | g |
| Cabai merah | Exact type/condition | g |
| Bawang merah/putih | Type/quality | g |
| Daging ayam | Cut/type | g |
| Tepung | Type/brand | g |

This is a candidate list; discovery selects 10–15 viable variants/categories. Do not assume kg vs pieces conversion for eggs without observed weight or documented variant-specific rule. Grams/kilograms and millilitres/litres can convert exactly; weight-to-volume requires approved factor specific to product, otherwise incompatible. Define synonyms for search, not equivalency for ranking.

## 5. Exact price arithmetic

Retain raw package price P (integer IDR), input quantity/unit and canonical base quantity Q. For requested base quantity R:

    exact_line = P * R / Q
    rounded_line_idr = round_half_up(exact_line to 1 IDR)
    goods_total = sum(rounded_line_idr for all required items)

Use BigInt or exact decimal arithmetic, not JS floating point. Example fictional: Rp14,000/1,000g and request 500g -> Rp7,000. Rp10,000/300g and request 100g -> Rp3,333 rounded half-up. Recompute from raw amount, not displayed rounded unit rate. If the product sold only in fixed packs, either require valid multiples or explicitly mark proportional estimate as not guaranteed. Pilot policy: proportional estimate with clear labeling unless merchant packaging rule is known.

## 6. Latest observation and freshness

Select published, non-withdrawn records of selected region, active merchant and exact compatible variant. Deterministic order observed_at DESC, created_at DESC, id DESC. Compute freshness as now minus observed_at and configured window. Baseline eligible within 48h; longer/shorter policy per variant/source only after review. Observed_at is time of actual observation, created_at is ingestion time; freshness uses observed_at.

Reject unexplained future timestamps beyond configured clock tolerance (candidate 5 minutes), missing time, negative/zero prices, incompatible units, unknown merchant, impossible package quantity or invalid source. New reports with a timestamp older than last observation can be historical, not overwrite latest. A newer withdrawn record may allow a prior still-fresh compatible observation, visibly labeled; if dispute suggests previous price unreliable, quarantine affected candidate explicitly.

## 7. Basket comparison algorithm

Inputs: region, unique exact variants with requested positive canonical amount, optional budget and merchant-specific transport. Use bounded candidate set and batched latest-observation query. For each candidate:

1. Resolve every exact variant and eligible observation.
2. If absent, stale, incompatible or invalid, mark status; never use reference aggregate as merchant item.
3. Calculate item line exactly when eligible.
4. If all required items match, sum line prices; complete=true. Otherwise goodsEstimate=null (partial matching items can show individual estimates).
5. If transport known, total=goods+travel; else total=null and explain exclusion.
6. Sort complete goods options by goods total or known total according to user-selected basis. Keep unknown travel options distinct. Stable ties by merchant ID/name, no unverified ranking.
7. Return item observation references, freshness, scope, computedAt, missing count, limitation and comparison basis.

No multi-merchant optimization, substitution or route optimization in P0. No stock availability inference. Do not hide high-coverage but incomplete options; show separately.

## 8. Anomaly and moderation

Rules initially deterministic: invalid type/unit, timestamp future, duplicate submission, unusual delta relative to latest same variant/merchant, large outlier relative to comparable regional reference. Thresholds learned from actual data and configured; unusual values trigger human review, not auto-rejection solely because price changed.

Moderator sees source, observation timestamp, previous observation same merchant/variant, reported amount/package and optional private evidence. Approve only when sufficient; reject with reason; correction via withdrawal/new observation. Duplicate approval prevention transactional. Record rule triggered, resolution, actor and timestamp. Evidence storage private, access temporary and audited.

## 9. Data quality dashboard and metrics

| Metric | Formula / check |
|---|---|
| Source lineage coverage | Published observations with required source + observed time / all published observations |
| Freshness | Eligible observations <= configured window / monitored eligible observations |
| Basket coverage | Valid comparisons with at least one complete option / valid comparison requests |
| Variant completeness | Merchant-variant combinations with current observations / intended combinations |
| Duplicate rate | Duplicates flagged / incoming records (source-specific) |
| Moderation lead time | Resolution timestamp minus created timestamp; median/p95 |
| Spot-check variance | Absolute difference between eligible estimate and consented comparable observed actual; report sample, unit and time |
| Withdrawal rate | Withdrawn / published observations |

Use sample sizes and versioned definitions. Do not use national reference figures as ground truth for merchant-specific actual. Monitor merchant burden and missingness. Publish only aggregate privacy-safe metrics.

## 10. Data operations

Define daily pilot data steward review with retailer updates, stale queues, rejected/duplicate records and unresolved discrepancies. Start manual CSV/import or portal entry. Keep reviewed sample schema and clearly fictional test fixtures separate from real dataset. Later integrate approved adapters with rate/terms controls, backoff, dead-letter and source health alerts.

Policy: initial freshness 48h, direct field proof when practical, correction channel, evidence retention from Database and Security. Version normalization and revisions. If a unit rule changes, version variant or recalculate explicitly with lineage rather than rewriting historical amounts.

## 11. Data validation evidence

Unit conversion tests, exact rounding, zero/negative inputs, same vs incompatible variants, stale selection, reference exclusion, missing item, unknown transport, concurrent duplicate approvals, ingestion replay, and withdrawal history integrity. Test realistic seeded datasets and actual field sample once available. No data completeness or accuracy is claimed yet.
