---
id: TASK-106
title: LTAR field model
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:20'
updated_date: '2026-12-01 13:31'
labels:
  - 'wayfinder:grilling'
dependencies: []
references:
  - backlog/docs/doc-9 - Plugin-marketplace-and-LTAR-map.md
ordinal: 106000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Question

Pin down every field of an LTAR record against the book's form (`long-term-activity-record.jpeg`, fig. 4-65) and the trader's brief, then record the terms in GLOSSARY.

- Intent (意愿方向) items: 震荡因子, 区间延伸, 影线, 买方/卖方复合交易日 — each 买方 / 卖方 / 无. Which carry a numeric input (震荡因子 has '( )' in the book; 区间延伸 magnitude?), its type and unit, and whether it is optional.
- Overall intent (整体意愿方向) values: 高 / 低 / 中性 (book) vs the brief's 偏高·买方主导 wording; stored as chosen value plus whether it was overridden (algorithm is a separate ticket).
- Performance (方向性表现): volume 当日 and 竞价平均 each 较高 / 较低 / 不变 with the '( )' numeric; VA position 较高 / OL高 / 较低 / OL低 / 不变; VA width 较宽 / 一般 / 较窄; optional VAH / POC / VAL prices — their type and precision.
- The three rich-text fields: intent comment, performance comment, expectation.
- Which fields may be empty (all nullable?), and the English identifiers / GLOSSARY names for each.
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Resolved with the trader (grilling, 2026-12-01). Field model of `ltar_records` (besides id, userId, createdAt/updatedAt and the map-decided expectation verdict):

Required: `market` (text, uppercased), `tradingDay` (text YYYY-MM-DD). Everything else nullable.

Intent (意愿方向) — four items, each enum buyer|seller|none (买方/卖方/无):
- `rotationFactor` + `rotationFactorValue` (integer, may be negative). Entering a value while the tri-state is unset preselects buyer (>0) / seller (<0); editable.
- `rangeExtension`, `tails`, `compositeDay` — tri-state only, no numeric (range-extension magnitude goes in comments).
- No 'both sides' state: trader picks the dominant side or none; detail goes in the intent comment.
- `overallIntent` enum higher|lower|neutral (高/低/中性) — the trader's final choice. Whether an override flag is stored belongs to the suggestion ticket (task-107).

Performance (方向性表现):
- `dayVolume`, `auctionAvgVolume` (real, no fixed unit; trader keeps it consistent per market) and `dayVolumeTrend`, `auctionAvgVolumeTrend` enum higher|lower|unchanged (较高/较低/不变). Trends are never derived from the numbers; 竞价平均 baseline is trader-defined.
- `vaPosition` enum higher|overlap_higher|lower|overlap_lower|unchanged (较高/OL高/较低/OL低/不变), vs the previous day's VA; never derived from prices.
- `vah`, `poc`, `val` (real, each optional); when all three set, VAL ≤ POC ≤ VAH else BAD_REQUEST, shown inline. No separate 'relation to yesterday's VA' field (vaPosition is that).
- `vaWidth` enum wider|average|narrower (较宽/一般/较窄), trader-judged.

Rich text (RichTextDoc JSON, nullable): `intentComment`, `performanceComment`, `expectation`. Keyword search matches their plain text; extract-on-read vs stored plain-text column is left to the spec.

UI labels follow the book in Chinese. GLOSSARY.md gained sections **Plugins** (Plugin, Plugin marketplace) and **LTAR** (LTAR record, Market, Trading day, Intent items, Overall intent, Volume trend, VA position, VA width, Expectation, Expectation verdict).
<!-- SECTION:FINAL_SUMMARY:END -->
