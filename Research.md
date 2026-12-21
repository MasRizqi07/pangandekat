# Research and Problem Evidence | PanganDekat

**Version:** 1.0.0 | **Date:** 20 December 2026 | **Status:** Desk research; field validation not performed

## 1. Research question

Can locally attributable, normalized price observations and basket-level comparisons meaningfully improve everyday grocery decisions for a small Indonesian pilot population?

## 2. Verified desk research

| Evidence | Interpretation | Qualification |
|---|---|---|
| Ministry of Agriculture, Macro Statistics for Agricultural Sector 2026, figure 6.1/table 6.2, reports Rp825,308 food-category expenditure and Rp831,974 non-food expenditure per capita per month in 2026. | Food category accounts for about 49.8% of total in this classification. | Category includes prepared food and tobacco per table; not all spending is PanganDekat's addressable basket. National average is not a local household budget. |
| Surabaya City Government reports October–November 2026 movements in bawang merah from Rp34,471 to Rp37,412/kg and cabai rawit from Rp68,421 to Rp72,000/kg. | Local prices can change across periods. | Aggregated monitored values, not proof of every merchant's price. |
| BI's PIHPS national system monitors strategic food prices, including traditional and modern markets, wholesalers and producers. | Reference datasets and existing products are established. | Public viewing does not establish permission, API availability or merchant-level granularity. |
| APJII describes 2026 internet penetration of 81.72%, approximately 235 million users. | A web-accessible product has possible broad reach. | Penetration does not establish demand, universal access, or smartphone capability. |

## 3. Primary sources (retrieved in preceding project research)

1. Kementerian Pertanian, *Statistik Makro Sektor Pertanian 2026*, table 6.2 and figure 6.1. https://satudata.pertanian.go.id/assets/docs/publikasi/d7c7ac7ba7a520f26db5cbbf58adf007.pdf
2. Pemerintah Kota Surabaya, *Jaga Stabilitas Harga Jelang Natal dan Tahun Baru, Pemkot Surabaya Intensifkan Pasar Murah di 31 Kecamatan*. https://surabaya.go.id/id/berita/25991/jaga-stabilitas-harga-jelang-natal-dan-tahun-baru-pemkot-surabaya-intensifkan-pasar-murah-di-31-kecamatan
3. Bank Indonesia, *Pusat Informasi Harga Pangan Strategis (PIHPS) Nasional Hadir di Website BI*, 27 June 2023. https://www.bi.go.id/id/publikasi/ruang-media/news-release/Pages/sp_2517423.aspx
4. Bank Indonesia PIHPS price portal. https://www.bi.go.id/hargapangan/
5. Badan Pangan Nasional, *Panel Harga Pangan*. https://panelharga.badanpangan.go.id/
6. APJII, *Tiga Dekade APJII, Dorong Konektivitas Inklusif hingga Wilayah 3T*. https://www.apjii.or.id/berita/d/tiga-dekade-apjii-dorong-konektivitas-inklusif-hingga-wilayah-3t
7. BPS, *Pengeluaran untuk Konsumsi Penduduk Indonesia Maret 2025*. https://www.bps.go.id/id/publication/2025/10/10/755ea866289ba29e5104e58d/pengeluaran-untuk-konsumsi-penduduk-indonesia-maret-2025.html

The preceding project research consulted these public sources. Their data periods vary. Do not infer real-time local availability from any of them.

## 4. Product landscape and differentiation hypothesis

| Existing approach | Known value | PanganDekat hypothesis |
|---|---|---|
| Official PIHPS / Panel Harga Pangan | Reference monitoring by commodity/region | Add merchant-attributable data only where validated, basket-level decision flow, freshness and coverage |
| Consumer visits/calls/word-of-mouth | Direct knowledge of actual local prices | Reduce comparison effort, provided local data is sufficiently fresh |
| Manual list and budget notes | Simple, familiar, inexpensive | Add computable basket estimate without forcing login |
| Merchant-supplied prices | Fast direct publication | Verify attribution, history, correction and moderation |

The comparison is conceptual. It is not a completed competitive feature audit, nor proof that any platform lacks a particular feature. Conduct structured competitor walkthroughs during discovery: date, device, region, obtainable data, filters, scope, and basket workflow.

## 5. Hypothesis register

| ID | Hypothesis | Experiment | Failure signal |
|---|---|---|---|
| H1 | Users regularly struggle with estimating local grocery costs | 15–20 interviews; ask for recent examples | Most report no meaningful problem or existing method adequate |
| H2 | Basket comparison adds value beyond price charts | Prototype task with 8–10 users | Users cannot complete flow or do not find it useful |
| H3 | Local merchants can update 10–15 variants frequently | Recruit 5–10; observe 2-week process | Updates too sparse or inaccurate to produce useful complete baskets |
| H4 | Price data is comparable across merchants | Sample observations with unit/quality | Frequent variant mismatch or insufficient coverage |
| H5 | Users return multiple times | Limited pilot, privacy-aware events | Little repeat activity and no qualitative evidence of value |
| H6 | Official sources can be used legally and appropriately | Verify access terms and documented data interfaces | Permission/granularity absent or unclear; use manual data instead |

## 6. Interview guide

Obtain consent; avoid collecting unnecessary personal information. Questions: What did you buy last time? How did you choose the place? When did you last compare prices? What happened when an estimate changed? How do you budget? What information would change your choice? Show prototype without leading language. For merchants: how frequently does price change, how are prices recorded, how much effort to update, which unit/variant is precise?

Capture anonymized ID, segment, examples, severity/frequency, workaround, dissenting evidence, consent status. Store contact details separately if needed. Do not interpret polite approval as demand.

## 7. Research decision gate

Proceed to P0 only if the team records recurring decision friction, candidate user tasks, a credible source of local updates, agreed commodity normalization, and recruitment evidence. If data cannot be maintained, test small assisted price-survey workflow first. If users only want regional average data, reconsider premise rather than building broad architecture.

## 8. Limitations

No primary interviews, merchant commitments, legal trademark checks, API access validation or pilot measurements have been completed. All adoption goals and financial estimates are planning assumptions. Do not claim market fit, savings, nationwide demand or partnership.
