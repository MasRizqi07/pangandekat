# Design System | PanganDekat

**Version:** 1.0.0 | **Theme:** Fresh, reliable, practical | **Status:** Proposed tokens; contrast and device validation required

## 1. Brand direction

An original, understated identity suited to Indonesian grocery decisions. Use warm off-white, deep green and neutral type. Show products and actual local contexts only when relevant; use consented merchant photos or licensed assets. Avoid decorative badges, complex gradients and unnecessary animations.

Logo direction: simple wordmark "PanganDekat" with an original basket/location-inspired icon only if required. Working name and brand rights remain unverified.

## 2. Semantic color tokens

| Token | Light value | Intended use |
|---|---|---|
| color.background | #F7FAF8 | Page background |
| color.surface | #FFFFFF | Cards, dialogs |
| color.surface-muted | #EEF3EF | Secondary surfaces |
| color.text | #14251C | Primary text |
| color.text-muted | #475569 | Secondary text |
| color.border | #CBD5D0 | Subtle controls/separators |
| color.primary | #166534 | Primary CTA/background |
| color.on-primary | #FFFFFF | CTA text |
| color.primary-hover | #14532D | Hover/active |
| color.focus | #2563EB | Keyboard focus ring |
| color.success | #166534 | Positive status text |
| color.success-bg | #DCFCE7 | Positive subtle background |
| color.warning | #92400E | Freshness/attention text |
| color.warning-bg | #FEF3C7 | Stale or pending background |
| color.danger | #991B1B | Error/destructive text |
| color.danger-bg | #FEE2E2 | Error background |
| color.info | #1E40AF | Informative status |
| color.info-bg | #DBEAFE | Informational background |

Colors are proposed, not a completed contrast audit. Verify every foreground/background pair at actual font weights and state using WCAG 2.2 AA; change token if needed. Color never encodes freshness or status alone. Dark theme is P1 only if tested and required.

## 3. Typography

Use system sans-serif stack initially (e.g. system-ui, Segoe UI, sans-serif) with optional self-hosted licensed font later. This minimizes loading overhead. Use tabular figures for prices and analytics. Avoid thin type and decorative all caps.

| Token | Size / line height | Weight | Use |
|---|---|---|---|
| display | 40/48px desktop; 32/40 mobile | 700 | Major hero only |
| h1 | 30/38px; 26/34 mobile | 700 | Page title |
| h2 | 24/32px | 600 | Main sections |
| h3 | 20/28px | 600 | Card/group title |
| body | 16/24px | 400 | Primary readable text |
| body-sm | 14/20px | 400 | Secondary details |
| label | 14/20px | 600 | Form/buttons |
| caption | 12/16px | 500 | Supplementary metadata, not critical labels |
| price | 20/28px | 700 | Main price, tabular numbers |

Minimum readable input text 16px on mobile. Wrap long merchant/commodity names without truncating meaning; preserve price and units.

## 4. Spacing, layout and shape

4px base spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px. Use 16px mobile page gutters, 24px tablet, 32px desktop; max content width 1200px, narrower 640–720px form reading area. Cards 16–24px padding; groups separated by at least 24px. Grid adapts rather than fixed widths.

Breakpoints: 0–639 mobile, 640–767 large mobile, 768–1023 tablet, 1024+ desktop, 1280+ wide desktop. Test intermediate widths and reflow at 320px. Use 8px small radius, 12px cards, 16px large panel, full-pill only for status or compact filters. Shadows minimal (subtle depth rather than heavy decoration).

## 5. Foundation tokens

    radius.sm = 8px
    radius.md = 12px
    radius.lg = 16px
    space = [4,8,12,16,20,24,32,40,48,64]
    elevation.low = 0 1px 2px rgba(20,37,28,0.08)
    elevation.overlay = 0 8px 24px rgba(20,37,28,0.12)
    motion.fast = 120ms
    motion.base = 180ms
    focus.ring = 2px solid color.focus with visible offset
    target.preferred = 44px

Implement semantic CSS custom properties through Tailwind theme mapping. shadcn/ui primitives may be used, but audit their rendered labels, focus and responsive states. Do not hardcode arbitrary colors in page components.

## 6. Component specification

| Component | Variants | Required states |
|---|---|---|
| Button | primary, secondary, ghost, destructive, icon with accessible name | default, hover, focus, active, disabled, loading |
| Input | text, numeric amount, search, date/time | normal, focus, error, disabled, readonly |
| Select | region, commodity, variant, unit | open, search, empty, keyboard, error |
| Card | price, merchant, comparison, summary | normal, selected, stale/partial, skeleton |
| Badge | fresh, stale, pending, rejected, source type, verified if earned | icon optional, text mandatory |
| Dialog | confirmation, detail | role, labelled heading, focus trap, close, return focus |
| Sheet | mobile filters/item detail | modal interaction and keyboard support |
| Table/list | price history, merchant inventory-like price management, moderation | sortable label, pagination, empty, responsive cards |
| Chart | line/history, optional trend | units, periods, gap, data table alternative |
| Alert | info, warning, error | accessible text, action when useful |
| Toast | success, informational, recoverable error | accessible announcement; not sole critical feedback |
| Navigation | mobile tabs, desktop header, admin sidebar | active labeled, keyboard, focus |
| Upload | private evidence with clear size/type | progress, cancel, validation, failure |

### PriceCard contract

Required props: variantLabel, packageQuantity, unitLabel, priceIdr, observedAt, sourceLabel, freshnessStatus, merchantLabel (or "referensi wilayah"), evidence/verification status if permitted. Render price and basis adjacent. CTA remains meaningful on touch. No factual fields hidden in tooltips alone.

### ComparisonCard contract

Required props: merchant, matchedCount, requestedCount, complete, goodsEstimateIdr (null for incomplete), transportEstimateIdr (null when unknown), totalEstimateIdr (null when not justified), itemDetails, freshness summary. Complete ranking label must state whether travel is excluded. Partial cards show missing names, not a falsely comparable total.

## 7. Formatting standards

Use Intl.NumberFormat for Indonesian IDR, e.g. Rp15.000; no decimal fraction for rupiah. Quantities retain meaningful decimals/units, show 500 g vs 0,5 kg consistently for locale. Use date/time in Asia/Jakarta with absolute date near relative freshness when needed. UTC in API/storage. Label exact commodity quality and price basis. Numeric input parsed and validated server-side; never use formatted display string as exact monetary model.

## 8. Accessibility checklist

- Contrast at least 4.5:1 for normal text, 3:1 for large text and relevant UI boundaries per WCAG target; validate actual states.
- Semantic element before ARIA, visible focus, keyboard order, skip link, clear landmarks.
- Text alternatives for meaningful images; chart/table alternative and map list alternative.
- Error messages linked to fields; status changes announced.
- Touch targets preferably 44px; no essential interaction on hover only.
- Reduced motion and no auto-advancing essential content.
- Form label never replaced by placeholder; zoom/reflow checked.
- Only necessary icons; status meaning included in text.

## 9. Governance and handoff

Token changes require visual review across affected screens and accessibility checks. New component must document variants, props, disabled/loading/error, accessible names and responsive behavior. Maintain a component catalog in shared UI package when implementation starts; use Playwright screenshots for selected regressions with intentional approval. Record actual design assets and licenses. No mockup, contrast test or component implementation is claimed complete here.
