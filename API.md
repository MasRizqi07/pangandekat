# API Contract | PanganDekat

**Version:** v1 baseline | **Status:** Contract design, implement OpenAPI and validate during foundation

## 1. Standards

Base path /api/v1. HTTPS, JSON, UTF-8. REST semantics. API source-of-truth generated/reviewed OpenAPI with operation IDs and examples; typed client generated or maintained against contract. IDs UUID strings, timestamps RFC3339 UTC, money IDR integer decimal strings, base quantities integer strings for exactness, enum strings. Pagination uses cursor and capped limit (default 20, max 100); stable sort. Reject unexpected fields for mutations and validate length/type/range.

Public reads require no token but are rate limited. Protected routes require verified access JWT; server principal, role and membership determine authorization. CORS allowlist exact approved web origins; preflight minimal methods/headers; no blanket wildcard with credentials. Comparison is compute-only POST, no persisted guest record. Safe errors and request IDs.

## 2. Endpoint inventory

| Method/path | Role | Contract |
|---|---|---|
| GET /regions | Public | Active supported regions, parent filter |
| GET /commodities | Public | Search, category, pagination |
| GET /commodities/:id/variants | Public | Comparable variant definitions |
| GET /prices | Public | regionId, variantId, merchantId optional; latest eligible and status |
| GET /prices/history | Public | variantId, regionId, merchantId optional, from/to capped |
| GET /merchants | Public | regionId, marketId optional, pagination |
| GET /merchants/:id | Public | Approved public fields, no private contact/credentials |
| POST /comparisons | Public | Bounded basket, region, optional per-store travel costs |
| GET /me | Auth | Own profile and effective permissions |
| GET /shopping-lists | Auth | Own list cursor |
| POST /shopping-lists | Auth | Create own list with validated item set |
| GET /shopping-lists/:id | Owner | Own list detail |
| PATCH /shopping-lists/:id | Owner | Title/items replace or explicit documented patch; validate ownership |
| DELETE /shopping-lists/:id | Owner | Archive/remove according to retention; 204 |
| PUT /shopping-lists/:id/budget | Owner | Set positive budget amount or clear via documented operation |
| POST /price-reports | Auth | Submit pending report; idempotency key |
| GET /price-reports/mine | Auth | Own report statuses |
| GET /price-reports/:id | Owner/moderator | Authorized status/detail; private evidence restricted |
| POST /price-reports/:id/evidence-upload | Owner | Private restricted upload grant if evidence enabled |
| PATCH /merchants/:id/prices | Merchant member | Append new observation, not mutate history; idempotent key |
| GET /merchants/:id/price-history | Authorized member | Merchant scoped management history |
| GET /admin/reports | Moderator/admin | Pending/review queue; filters |
| POST /admin/reports/:id/approve | Moderator/admin | Atomic approve and publish |
| POST /admin/reports/:id/reject | Moderator/admin | Resolve, mandatory reason |
| POST /admin/observations/:id/withdraw | Authorized admin | Withdraw fact with reason/audit |
| POST /admin/commodities | Admin | Catalog entry; duplicate conflict |
| PATCH /admin/commodities/:id | Admin | Allowed metadata only |
| POST /admin/merchants/:id/memberships | Admin | Assign scoped merchant membership |
| PATCH /admin/memberships/:id | Admin | Update/revoke, audit |
| GET /health/live | Infra/public minimal | Process alive, no internals |
| GET /health/ready | Infra | DB/dependency readiness, minimal sanitized response |

P1 endpoints: opt-in notification subscriptions, favourites, repeating lists, geographically filtered list/map. Version and document independently. Authentication sign-in/recovery is delegated to approved provider integration; no custom password API in this contract.

## 3. Standard envelopes

Successful collection:

    {
      "data": [ ... ],
      "meta": { "nextCursor": null, "limit": 20 },
      "requestId": "req_example"
    }

Single resource uses data object; 204 no body. Avoid exposing DB entity fields by default. Error:

    {
      "error": {
        "code": "INVALID_QUANTITY",
        "message": "Masukkan jumlah yang valid.",
        "fields": [{ "path": "items[0].quantityBase", "code": "POSITIVE_REQUIRED" }]
      },
      "requestId": "req_example"
    }

| HTTP | Use |
|---|---|
| 200/201 | Success / resource created |
| 204 | Successful no-content operation |
| 400 | Malformed input, invalid cursor |
| 401 | No/invalid/expired token for protected operation |
| 403 | Authenticated but role/scope forbidden (or 404 to conceal resource) |
| 404 | Resource not present/accessible |
| 409 | State/duplicate/version conflict |
| 422 | Valid syntax, domain validation failure |
| 429 | Rate exceeded; retry guidance when practical |
| 500/503 | Sanitized unexpected/unavailable; request ID |

Error code is stable for client mapping; stack traces/SQL/tokens never returned.

## 4. Price query example

GET /api/v1/prices?regionId=...&variantId=...&limit=20

    {
      "data": [{
        "observationId": "uuid",
        "merchantId": "uuid",
        "merchantName": "Contoh toko",
        "variantId": "uuid",
        "variantLabel": "Beras medium",
        "packageQuantityBase": "1000",
        "baseUnit": "g",
        "priceIdr": "14000",
        "observedAt": "2026-12-20T02:00:00Z",
        "sourceKind": "MERCHANT",
        "sourceLabel": "Pedagang",
        "verificationStatus": "ATTRIBUTED",
        "freshness": "FRESH",
        "freshnessHours": 48
      }],
      "meta": { "nextCursor": null, "limit": 20 },
      "requestId": "req_example"
    }

Example uses fictional values and UUID placeholders. Reference prices expose merchantId null and explicit regional scope. UI never calls a relative timestamp "live" when data is old. Withdrawal excludes latest listing; history endpoint may label according to policy.

## 5. Basket comparison contract

Request POST /api/v1/comparisons:

    {
      "regionId": "uuid",
      "items": [
        { "variantId": "uuid", "quantityBase": "2000" },
        { "variantId": "uuid", "quantityBase": "500" }
      ],
      "budgetIdr": "150000",
      "transportEstimates": [
        { "merchantId": "uuid", "amountIdr": "5000" }
      ],
      "sortBy": "GOODS_ESTIMATE"
    }

Constraints: 1–30 items; variant IDs unique or explicitly reject duplicated variants; canonical quantities >0 and bounded; budget optional positive; transport optional >=0 with unique merchant; sortBy GOODS_ESTIMATE default, TOTAL_WITH_TRANSPORT only for complete options with known transport.

Response data:

    {
      "computedAt": "2026-12-20T03:00:00Z",
      "basis": "GOODS_ESTIMATE",
      "completeOptions": [{
        "merchantId": "uuid",
        "matchedCount": 2,
        "requestedCount": 2,
        "goodsEstimateIdr": "135000",
        "transportEstimateIdr": "5000",
        "totalEstimateIdr": "140000",
        "items": [
          { "variantId": "uuid", "observationId": "uuid", "status": "MATCHED", "lineEstimateIdr": "70000" },
          { "variantId": "uuid", "observationId": "uuid", "status": "MATCHED", "lineEstimateIdr": "65000" }
        ]
      }],
      "partialOptions": [{
        "merchantId": "uuid",
        "matchedCount": 1,
        "requestedCount": 2,
        "goodsEstimateIdr": null,
        "totalEstimateIdr": null,
        "items": [
          { "variantId": "uuid", "status": "MATCHED", "lineEstimateIdr": "68000" },
          { "variantId": "uuid", "status": "MISSING", "lineEstimateIdr": null }
        ]
      }],
      "limitations": ["ESTIMATE_NOT_QUOTE", "AVAILABILITY_UNKNOWN"]
    }

The actual implementation should include observation time/source in each matched item or a resolvable observation reference. Include STALE, INCOMPATIBLE, MISSING as appropriate; reference-only region data not eligible merchant item. Travel unknown remains null, not zero. Complete goods options with unknown transport can still be ranked under GOODS_ESTIMATE; under TOTAL_WITH_TRANSPORT show known-travel ranks and distinguish others.

## 6. Report contract

POST /price-reports requires Idempotency-Key (length bound, unique per authenticated user) and body merchantId, variantId, priceIdr, inputQuantity, inputUnit, observedAt, optional note. Validate source dimension, timestamp, package size, membership only where merchant write; community member may report an approved public merchant. Return 201 pending with ID/status; repeat key with same payload returns original result; different payload same key 409.

Evidence upload: issue short-lived restricted upload URL only for report owner, validate object key, size/type, quarantine/scan or disable upload if secure workflow unavailable. Finalize metadata server-side, no public object URLs. Moderator views scoped signed read URLs with short TTL.

Approve/reject accepts reason for decision, optionally concurrency version. Conditional transition pending only; one observation per approved report. Repeat same operation safely or return 409 documented. Withdraw requires explicit reason; no physical destructive deletion via public endpoint.

## 7. API security, cache and limits

- Public GET may have short explicitly configured cache TTL; prevent caching private/auth data with appropriate Cache-Control.
- Per-route rate limit candidates: public 60/min/IP, comparison 10/min/IP, report 5/min/user, merchant update 30/min/member; tune after load and abuse testing. Do not claim distributed limiting until multi-instance mechanism verified.
- Bound request body; initial JSON max ~64KiB, evidence max 5MiB JPEG/PNG/PDF only if enabled and content validated.
- Log request ID, path template, status, duration, outcome; not tokens, contents, evidence or raw sensitive fields.
- Return Retry-After when applicable. No automatic repeated non-idempotent mutation.
- Version breaking changes with new version or compatibility migration; document deprecation and clients.

## 8. Contract verification

Author reviewed OpenAPI YAML/generated schema, validation DTOs, auth guard metadata and typed client. Contract tests validate response examples/schema, access matrix and errors. Integration tests prove integer/decimal serialization, pagination, concurrent approve and idempotency. Check that actual API routes and documented paths match before release.
