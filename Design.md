# Product UX/UI Design Specification | PanganDekat

**Version:** 1.0.0 | **Status:** Design direction, usability validation pending

## 1. Design mission

Build a practical, calm and trustworthy web experience for everyday shopping decisions. The interface should present real evidence and actionable choices without requiring technical literacy, permanent login, or excessive attention. It is not a trading terminal, marketplace checkout or government-branded imitation.

## 2. Interaction principles

- One primary action per screen; evidence and status beside each price.
- Mobile-first. At 360px, no page-level horizontal scroll. Data comparisons use cards and progressive disclosure on phone, aligned rows on wider screens.
- Public price discovery before account prompts. Saving, merchant actions and reporting trigger sign-in only when necessary.
- Plain Indonesian labels, Indonesian currency/date formatting and local timezone. Technical errors become actionable messages without leaking internal detail.
- No misleading cheap badges. Rank only eligible complete baskets, disclose basis and omitted cost.
- Map is supplementary; list-based browsing works even on low bandwidth and without location permission.
- Never imply inventory, official endorsement, or actual savings. Show estimated nature and source near relevant action.

## 3. Information architecture

Public routes: Beranda (/), Eksplorasi Harga (/harga), Detail Barang (/harga/[variant]), Daftar Belanja (/belanja), Perbandingan (/bandingkan), Pedagang (/pedagang/[merchant]), Tentang Data (/tentang-data), Privasi (/privasi), Bantuan (/bantuan).

Account routes: /masuk, /akun, /akun/daftar-belanja, /akun/laporan. Merchant routes: /merchant, /merchant/harga, /merchant/riwayat. Moderator/admin routes: /admin, /admin/laporan, /admin/katalog, /admin/pedagang.

Navigation uses four consumer tabs on mobile: Beranda, Harga, Belanja, Akun. Desktop header: brand, Harga, Belanja, selected area, account. merchant/admin have separate authenticated shell; do not expose admin controls to consumers. Route guards are UX only; API enforces permissions.

## 4. User flows

### F1. Find a price

Home → choose city/area or continue with explicitly selected pilot area → search commodity → choose unambiguous variant → results with merchants/reference type, price/unit, time, freshness → detail history → add to list.

Alternate paths: unsupported region → coverage notice and region switch; no current result → historical data if available; offline → cached public data only in P1 with last sync; permission denied → manual selection.

### F2. Compare basket

List → add exact variant and quantity → validate positive quantity → optional budget and transport cost → compare within selected area → results grouped into complete and incomplete → inspect item breakdown → adjust list. If no complete result, explain which item(s) prevent comparison and allow removing/replacing item explicitly. Never silently substitute.

### F3. Save or contribute

Guest taps save/report → clear sign-in purpose → authentication → return to intended action after safe redirect validation → save list or fill report → submit → status pending → review outcome. On failed submission preserve draft locally only when non-sensitive and explicit, not private evidence.

### F4. Merchant

Login → scope to assigned merchant → select commodity variant → enter package quantity, unit, IDR and observed time → preview normalized interpretation → confirm → server validation → published/rejected status and audit history. For correction, new update or authorized withdrawal reason; no edit of historical price.

### F5. Moderation

Pending queue → filter by region, source, duplicate/anomaly flag → inspect structured observation and private evidence if present → approve/reject with reason → confirmation → API atomic publish or status change → audit history. Concurrent decision shows refresh conflict instead of applying twice.

## 5. Screen specification

| Screen | User goal | Required content | Primary action |
|---|---|---|---|
| Home | Start exploration | Area selector, search, sample current commodities with source/time; coverage notice | Cari harga |
| Explorer | Find comparable item | Search, catalog/quality/unit filter, location, freshness/source, results | Lihat detail / add |
| Commodity detail | Understand evidence | Exact variant, merchant observations, latest and history, source legend, missing-data state | Tambah ke belanja |
| Merchant profile | Inspect outlet | Consenting public merchant name, public area, latest observations, update time, verification status | Lihat harga |
| Shopping planner | Build basket | Items, editable quantity/unit, optional budget, estimate status, remove | Bandingkan |
| Comparison | Choose feasible option | Complete/partial groups, total basis, source/freshness, per-item breakdown, transport label | Lihat rincian / edit list |
| Account | Personal lists and reports | Profile basics, saved lists, report statuses, privacy actions | Manage item |
| Report | Submit observed price | Merchant, variant, package size/unit, IDR, observed time, optional permitted evidence | Kirim laporan |
| Merchant overview | Maintain prices | Assigned merchant, actionable stale items, latest updates, history | Update harga |
| Moderation | Review quality | Status filters, data/evidence, decision reason, audit status | Approve / reject |
| About data | Understand limitations | Source type, normalization, freshness and accuracy rules, corrections | Report a concern |

## 6. Representative responsive layouts

### Mobile home

    [PanganDekat] [Area: Surabaya ▾]
    Cari kebutuhan pokok
    [ Cari beras, telur, minyak ... ]
    Harga terbaru
    [Item · variant · Rp/unit · updated]
    [Item · variant · Rp/unit · updated]
    [Beranda] [Harga] [Belanja] [Akun]

### Mobile comparison

    Daftar belanja (3 item) [Ubah]
    Batas anggaran: Rp ...
    Lengkap · 2 pilihan
    [Merchant A | Rp ... | 3/3 | data time]
    [Lihat rincian]
    Tidak lengkap · 1 pilihan
    [Merchant C | 2/3 | item missing]

### Desktop comparison

    Navigation + area
    [Basket summary + budget]
    [Complete options aligned in columns]
    Merchant | Coverage | Goods | Travel | Total | Freshness
    [Expandable item breakdown and source]
    [Partial options with missing items]

Merchant/admin desktop use a table with filters and explicit confirmation. Mobile transforms rows into grouped labeled cards and does not force horizontal scroll for essential actions.

## 7. Component and state contract

- Search: debounced, accessible label, recent manual area only, keyboard navigation; minimum query policy and pagination. Empty/query error differs from loading.
- PriceCard: commodity variant, unit, formatted amount, observation time, source, status, merchant. Stale badge is not decoration; it conveys exclusion.
- PriceHistory: chronological chart plus accessible textual/table view; gaps show absence rather than extrapolation.
- BasketItem: variant, price source not yet selected, quantity step/input and unit; error near field, removal can be reversed locally.
- ComparisonCard: coverage numerator/denominator, current goods estimate, transport known/unknown, total if both known, detailed price rows. Missing/stale chips accompanied by text.
- BudgetSummary: amount, estimate comparison basis, remaining or exceeded; never green/red alone.
- StatusBadge: pending/approved/rejected/withdrawn/fresh/stale; use text and optionally icon.
- ReportForm: constrained fields, examples, preview of unit and price before submission, privacy reminder where evidence is attached.
- Dialog: keyboard focus management, return focus, close button; destructive/approval actions have explicit labels.
- Toast: supplementary only, persistent field error/status for critical action.
- Skeleton: layout-reserving and brief; accessible loading announcement, no false values.

## 8. Copy and error states

| Scenario | Indonesian copy |
|---|---|
| No active coverage | "Belum ada data terkini untuk wilayah ini. Pilih wilayah lain atau kembali nanti." |
| Stale observation | "Terakhir diperbarui [waktu]. Harga ini tidak digunakan dalam rekomendasi terkini." |
| Partial basket | "[x] dari [y] barang memiliki harga terkini. Total belanja lengkap belum dapat dihitung." |
| Travel unknown | "Biaya perjalanan belum dimasukkan." |
| Unverified report | "Laporan dikirim. Harga belum dipublikasikan hingga diperiksa." |
| Permission denied | "Pilih wilayah secara manual untuk melanjutkan." |
| Validation | "Masukkan jumlah lebih dari nol dengan satuan yang sesuai." |
| Concurrent moderation | "Laporan ini telah diproses. Muat ulang status terbaru." |
| Server error | "Data belum berhasil dimuat. Coba lagi." |

Avoid absolute terms "termurah", "pasti tersedia", "harga resmi toko" unless scope and evidence precisely justify it. Prefer "Estimasi terendah di antara pilihan lengkap yang tersedia".

## 9. Accessibility and device acceptance

Use semantic landmarks, heading hierarchy, meaningful button labels, Visible focus, reduced-motion preference, text equivalents for chart/map, 44px touch targets where practical and WCAG minimum compliance, contrast target AA, 200% zoom and 320 CSS px reflow. Forms use label/error association and announce changes. Avoid hover-only interactions.

Test 360x800/390x844 phones, 768x1024 tablet, 1280x800 and 1920x1080 desktops, landscape, slow 4G simulation, no permission, keyboard-only and screen-reader smoke test. These are test presets, not user hardware requirements.

## 10. Design validation gate

Produce low-fidelity screens first, then prototype core flows. Observe 8–10 candidate users completing tasks; record errors, time and comprehension, prioritizing blocked tasks. Verify that users understand stale data and estimate limits. Review Design_System tokens against actual screens. No final visual assets or implementation currently exist; this file specifies direction and acceptance.
