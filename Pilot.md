# Field Validation and Pilot Plan | PanganDekat

**Version:** 1.0.0 | **Owner:** Product owner / research lead | **Status:** Proposed, not executed

## 1. Objective

Demonstrate or reject whether a limited local dataset enables useful, understandable basket comparisons. Prioritize data completeness, freshness and user trust before growth.

## 2. Pilot scope

| Dimension | Target | Rationale |
|---|---|---|
| Location | One accessible Surabaya area selected after discovery | Owner can revisit and support |
| Merchant | 5–10 consenting outlets | Manageable update and verification workload |
| Users | 30–50 invited households/students | Initial directional learning, not statistical representativeness |
| Items | 10–15 relevant commodity variants/categories | Avoid catalog explosion; choose from interviews |
| Duration | 2 weeks after staging readiness | Observe repeat behavior and data refresh |
| Sample | At least 15–20 discovery interviews | Validate problem before development |

## 3. Recruitment and consent

Recruit varied users through local networks and campus community with voluntary participation. Avoid coercion or misleading claims. Explain that the application provides estimates, not actual purchase guarantees. Collect only contact info needed for invitation, separate from analytics, and honor withdrawal requests. Merchant consent includes data fields published, change method, correction channel and expected update frequency.

## 4. Phases

### A. Discovery (weeks 1–2)

- Identify existing shopping methods, meaningful commodities, merchant update willingness.
- Collect comparable sample prices on multiple days, record source/time/unit and verify with merchant.
- Map current workflow and problem severity; include negative evidence.
- Evaluate permission and access requirements for official sources; do not scrape without authorization.
- Establish baseline estimate variance, coverage and refresh feasibility.

### B. Prototype validation (week 3)

Use a clickable/low-fidelity flow. Ask users to find a price, create two-item list, interpret a complete/partial comparison, and recognize stale data. Observe without teaching. Record success, time, errors and confusion.

### C. Limited pilot (weeks 14–15)

Onboard merchants, publish verified/attributable initial data, invite users, monitor daily. Provide support and reporting channel. Use staging if real production readiness is not met; do not collect sensitive real data in unsecured test environments.

### D. Evaluation (week 16)

Review quantitative and qualitative evidence, technical health, field costs, operator workload, coverage and trust. Decide proceed, revise or stop; record rationale.

## 5. Field survey record

| Field | Example format |
|---|---|
| observation_id | Unique generated identifier |
| observed_at | RFC3339 timestamp and Asia/Jakarta display |
| merchant_code | Internal merchant ID, approved public name |
| commodity_variant | Exact grade/brand/type, canonical unit |
| package_quantity | Number and input unit |
| price_idr | Integer amount, positive |
| source_type | field_survey / merchant / community |
| evidence | Optional receipt/price-tag reference, private and redacted |
| notes | Stock unknown, context/change, no personal data |

Never copy unrelated personal information from receipts. Obtain consent before photography or publication. Report uncertainty instead of guessing.

## 6. Metrics and collection plan

| Metric | Target | Method |
|---|---|---|
| Invited pilot users | 30–50 | Consent-based roster |
| Active merchants | 5–10 | Actual authorized contributors |
| Comparison coverage | >=70% valid requests have >=1 complete current option | Analytics with defined denominator |
| Freshness | Majority eligible observations <=48h | Query by last observation and policy |
| Task success | Establish baseline and target after prototype | Moderated usability sessions |
| Estimate variance | Measure, no untested threshold | User-consented actual purchase comparison |
| Return usage | Measure second-week return among eligible participants | Privacy-minimized event count |
| Critical incidents | 0 unresolved at release | Security/incident log |

Figure outputs should include sample sizes and limitations. Distinguish merchant count from market count and data coverage from stock availability.

## 7. Go/no-go criteria

**Go:** users demonstrate recurring usefulness, viable merchant workflow, comparable data, substantial complete comparisons, trustworthy status understanding and technical release gates passed.

**Revise:** useful concept but low refresh or confusing variants; reduce geography/commodity scope, improve merchant workflow and repeat.

**Stop/pivot:** reliable data cannot be acquired sustainably or interviews show no meaningful decision problem. Do not inflate user count or seed fictional observations to conceal failure.

## 8. Deliverables

Anonymized interview notes, hypothesis matrix, merchant consent log, documented sample dataset, usability report, incident list, metric export, actual versus planned comparison, and decision memo. Store raw personal information separately with restricted access and retention. Portfolio materials must anonymize users and obtain permission when naming real merchants.
