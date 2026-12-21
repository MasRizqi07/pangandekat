# Product Requirements Document | PanganDekat

**Version:** 1.0.0 | **Owner:** Rizqi | **Date:** 2026-12-20 | **Status:** Approved concept, requirements pending user validation

## 1. Executive summary

PanganDekat reduces information friction during everyday grocery purchasing. It shows attributable, recent price observations, compares equivalent shopping baskets across merchants, and allows users to plan spending. The product serves consumers first and enables participating merchants to update their prices. The initial release must demonstrate real usefulness in one Surabaya neighborhood rather than broad geographic coverage.

## 2. Problem and objective

Evidence: expenditure on the food-category grouping in Indonesia was Rp825,308 per capita per month in 2026 (approximately 49.8% of total consumption in the cited publication); local commodity prices move; official reference dashboards already exist. Research details and qualifications are in [Research.md](Research.md).

Problem hypothesis: consumers cannot always turn broad price information into a location-specific, comparable total shopping estimate. Merchant data may be dispersed, outdated or inconsistent. We need to verify frequency, urgency, current workaround, willingness to contribute and reasons to return.

**North-star outcome:** useful, trustworthy comparisons of complete baskets by people planning actual purchases.

### Success criteria (targets, not observed results)

- 5–10 participating merchants, 30–50 users, 10–15 commodity variants/categories at pilot.
- At least 70% of attempted pilot basket comparisons have at least one complete eligible merchant option.
- Majority of eligible pilot price observations are updated within 48 hours; monitor by commodity and source.
- At least 30 pilot users; measure weekly return and repeat comparison without promising a conversion rate.
- Critical journeys pass E2E, no unresolved critical security issues, backup restore verified, p95 public read endpoints <700 ms under a documented pilot load profile.
- Measure estimate-versus-purchase variance with consent and coverage; define tolerances after baseline.

## 3. Personas and jobs-to-be-done

| Persona | Job | Context and constraint |
|---|---|---|
| Household shopper | Estimate total for weekly groceries | Limited time and money, may prefer nearby market |
| Student | Make essentials fit a fixed budget | Low-end phone, uncertain connection, small basket |
| Worker | Find feasible shopping location quickly | Time and travel cost matter; may shop after work |
| Merchant operator | Publish current prices accurately | Limited time; bulk entry should be simple |
| Moderator | Review submissions and investigate disputes | Needs evidence, audit trail, clear status |

Primary initial segment: students and households. Secondary: merchants contributing prices. Government analytics and public API are not initial acquisition targets.

## 4. Product scope and non-goals

| Priority | Scope |
|---|---|
| P0 Must have | Public price/catalog search, region, comparison, shopping planner, budget, authenticated report, merchant portal, moderation, essential security and operations |
| P1 Should have | Map, notifications, favourites, repeating lists, verification evidence enhancements, public offline reads, improved search |
| P2 Could have | OCR assistance, anomaly scoring, trends and explainable recommendation experiments |
| P3 Future | Multi-city, opt-in B2B analytics, authorized partner API |
| Excluded | Checkout/payment, delivery, marketplace order flow, investment advice, guaranteed savings or stock, automated scraping without authorization |

## 5. User journey

Discover → choose area manually → search commodity → inspect source/time/variant → add quantities → compare complete options → adjust budget or transport → save account list if desired → shop independently → optionally contribute observed price.

Merchant: sign in → authorized membership → select variant and unit → submit price → validation/publish per policy → history and correction via new observation.

Moderator: queue → inspect report/evidence → approve or reject with reason → immutable audit event → published observation only after approval.

## 6. Functional requirements

| ID | Priority | Requirement | Acceptance criterion |
|---|---|---|---|
| FR-01 | P0 | Public catalog and variants | Guests can browse/search/filter; variant and unit labels are unambiguous; empty state if no match |
| FR-02 | P0 | Location selection | User can choose supported city/area without location permission; unsupported area shows coverage gap |
| FR-03 | P0 | Price listing | Only eligible published data displayed; merchant/source, observation time, unit, variant, freshness visible |
| FR-04 | P0 | Price detail/history | Show chronological observations and gaps; no invented interpolation; clearly distinguish reference from merchant data |
| FR-05 | P0 | Guest basket | Add/edit/remove item quantities; validate >0 and allowed unit; survive refresh on same device without sensitive contents |
| FR-06 | P0 | Authenticated saved basket | Sign-in user can save/retrieve/update own lists; foreign list access denied |
| FR-07 | P0 | Compare baskets | Compare equivalent variants; calculate price for requested quantity with exact money; show complete vs partial; only complete usable options rank |
| FR-08 | P0 | Budget | Enter positive spending limit; show estimate, remaining/exceeded amount; transport only included if supplied and labeled; no bank data required |
| FR-09 | P0 | Account | Sign in/out, token expiry handling, supported recovery; no authentication required for browsing |
| FR-10 | P0 | Report price | Verified signed-in account submits merchant, variant, unit, observed time, price; receives pending status; optional evidence per policy |
| FR-11 | P0 | Merchant membership | Admin assigns active membership; seller can edit own merchant only; role enforced server-side |
| FR-12 | P0 | Merchant update | Authorized merchant submits new observation; prior observation unchanged; validation and audit trace retained |
| FR-13 | P0 | Moderation | Moderator approves/rejects pending reports with reason; duplicate approval impossible; approval atomically creates observation |
| FR-14 | P0 | Admin catalog and regions | Admin can create/update permitted metadata; audit; historical variant references preserved |
| FR-15 | P0 | User privacy controls | Accessible notice and account/data request path; personal data and report evidence not public |
| FR-16 | P0 | Status and error handling | Loading, offline, empty, partial data, stale, unauthorized and failure states clearly distinguishable |
| FR-17 | P1 | Map and proximity | Optional permission or manual search; list alternative; travel costs not fabricated |
| FR-18 | P1 | Notifications | Opt-in alert with unsubscribe; no notification for unverifiable data |
| FR-19 | P1 | Repeat lists/favourites | Authenticated user can manage own favourites and duplicate lists safely |
| FR-20 | P1 | Public offline mode | Last synchronized public data labeled stale/offline; no private API cached; submission waits for connection |
| FR-21 | P2 | OCR/anomaly aid | Candidate extraction reviewed by user/moderator before publication; accuracy monitored |
| FR-22 | P2 | Trend/recommendation | Explain evidence, completeness, freshness; no unsupported price prediction or guaranteed savings |

## 7. Business rules

- Price is integer IDR amount for an explicit package quantity. Normalize to canonical base units; no comparison across incompatible brands, grades or units unless modeled as an explicit alternative.
- Published observation is append-only, except restricted correction/withdrawal status and retention handling. Later price is a new record with a distinct timestamp; historical record remains attributable.
- Freshness threshold is configurable by category and source. Pilot default 48h. Stale data may be displayed as historical, but excluded from current ranking.
- A missing item makes that merchant partial. UI shows coverage count and missing items; do not rank it against complete baskets.
- A source reference is never represented as merchant-specific price without evidence. No availability guarantee.
- Reports pending/rejected are private to submitter, moderators and authorized operations. Evidence is private.
- Merchant verified label is used only when identity checks were actually performed; community vs merchant vs official reference labels remain separate.
- Correction: append superseding observation or withdraw invalid observation with a reason, preserving audit trail.
- Explicitly label transport estimate absent/unknown vs supplied; price-only rank may be shown as such.

## 8. Non-functional requirements

| ID | Area | Requirement and measurement |
|---|---|---|
| NFR-01 | Performance | Warm public API p95 below 700ms under pilot benchmark (20 concurrent users, seeded realistic data, report actual conditions) |
| NFR-02 | Web UX | Target mobile LCP <=2.5s, INP <=200ms, CLS <=0.1 measured on representative device/network; lab and field distinguished |
| NFR-03 | Availability | 99.5% monthly service availability SLO after launch; report actual monitoring period |
| NFR-04 | Accessibility | Target WCAG 2.2 AA; keyboard, contrast, form errors, reduced motion; test manual and automated |
| NFR-05 | Compatibility | Modern Chrome/Edge/Firefox/Safari on mobile and desktop with responsive fallback |
| NFR-06 | Data integrity | Transactions, unique constraints, idempotency, normalized units, no partial publish on rollback |
| NFR-07 | Security | Verified identity, deny-by-default, rate/size limits, privacy, no client secrets, critical issue gate |
| NFR-08 | Recoverability | Initial target RPO <=24h, RTO <=4h; restore drill before pilot, actual recovery measured |
| NFR-09 | Maintainability | Strict TypeScript, documented modular contract, reproducible migration, review and test gate |
| NFR-10 | Observability | Request ID, structured redacted logs, error monitoring, freshness/coverage dashboard and runbook |

## 9. Product analytics (privacy-minimized)

Track anonymous/coarse region events: price_search, commodity_view, basket_created, comparison_requested, comparison_complete, comparison_partial, report_submitted, report_resolved, merchant_price_published. Avoid raw names, coordinates, basket contents or evidence in analytics/logs. Define denominator, event schema, sampling and retention before publishing metrics.

Core KPI formulas: comparison coverage = requests with >=1 eligible complete merchant / valid comparison requests. Price freshness = eligible observations within threshold / eligible observations in monitored catalog. Repeat use = pilot users returning in another measured week / users eligible to return. Evidence-based benefit = estimate-versus-receipt comparison, not marketing promises.

## 10. Acceptance and release process

Product owner reviews prototype, data dictionary, initial user interviews, and prioritized requirements. P0 only accepted when core guest and authenticated flows function end to end, moderation isolation works, exact comparison behavior is tested, security checks pass, staging supports restoration, and Pilot plan is ready. Release to limited users first and report results with raw evidence. Each later release needs updated changelog, migration review and post-release checks.

## 11. Open questions and decision gates

- Are users actually comparing more than one merchant today? How often?
- Which variants are meaningful and comparable locally? What is a practical refresh interval?
- Can merchants submit updates themselves, or is field-assisted data collection necessary?
- Which official data sources permit collection/reuse at the required granularity?
- What is acceptable estimate variance and basket coverage?
- Does merchant acquisition produce enough fresh data to justify growth?

Do not close these questions from intuition. Capture field evidence. Product owner then accepts, revises or rejects the premise.
