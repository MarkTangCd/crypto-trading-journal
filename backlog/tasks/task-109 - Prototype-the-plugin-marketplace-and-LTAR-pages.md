---
id: TASK-109
title: Prototype the plugin marketplace and LTAR pages
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:20'
updated_date: '2026-12-01 13:48'
labels:
  - 'wayfinder:prototype'
dependencies:
  - TASK-105
  - TASK-106
  - TASK-107
  - TASK-108
references:
  - backlog/docs/doc-9 - Plugin-marketplace-and-LTAR-map.md
ordinal: 109000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Question

What should the plugin marketplace page, the LTAR record page (header context bar + three compact blocks: intent, performance, expectation with the previous-expectation verdict strip) and the `/ltar` list with its summary line look like and behave like?

Build a throwaway prototype via `/prototype` with all UI/UX through `/impeccable` (read DESIGN.md, PRODUCT.md first). Brief: four compact blocks to avoid long-form pressure; segmented 3-state controls; suggestion + override for overall intent. Also resolve the fog item **screenshot placement** (header slot vs inside comments). Link the prototype as an asset.
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Trader chose variant A (ledger with sum line) as is, with the header chart slot and the hero fulfilment rate on the list. This also resolves the map's fog item 'screenshot placement'. Settled UX:

/plugins: title 'plugins' with 'bundled with the journal · off until you turn them on · turning one off hides it and keeps its data' under it. One row per plugin between 1px mist rules: name (text-heading) + full name label, square ink on/off switch (role=switch, 'on'/'off' beside it) top right, Chinese blurb (≤60ch), and bottom right 'open →' when on or 'n records kept' when off. Nav: 'Plugins' between Tools and Settings; 'LTAR' after Journal only while enabled.

/ltar: title 'ltar' + 'long-term activity record · one market, one trading day'; top right the fulfilment rate as the display hero ('—' with nothing verified) and 'fulfilled · x of n verified' under it, both following the current filter. Create row: market input (uppercased, datalist, defaults to latest record's market) · trading day date input (today UTC+8) · 'new record →'. Filter row: market text toggles 'all' + each market (underlined when active) and a keyword search input on the right ('search comments and expectations'). Table with tabular numerals: trading day (links to the record) · market (lowercase, medium weight) · overall intent · va position · verdict ('未验证' muted when null); newest day first. Explicit empty states for no records / no match.

/ltar/:id (variant A): '← ltar'; editable market (text-heading, save on blur) and trading day; quiet 'saved hh:mm' at the right. Directly below, the header chart slot (focus and paste / drop / click; thumbnails, zoom, remove on hover) — the only screenshot place; comments take no images. Then the previous-expectation strip between rules: 'previous expectation · <day link>', its text, 已兑现/部分兑现/失效 segmented control writing onto that record; 'no earlier <market> record to verify' when none. Then three blocks, each headed '<中文> <en label>' over a 1px ink rule:
- 意愿方向 intent: one ledger row per item — label column (Chinese + English label) · control column (买方/卖方/无 segmented) · figure column (rotation factor '( )' integer only). The four rows close with a double ink rule — the sum line — then the 整体意愿方向 row: 高/低/中性 segmented + suggestion line ('建议 低 · 买 0 / 卖 3', clickable to adopt; '≠ 建议' when the choice differs; 'no suggestion · mark an intent item first') and the overall intent at display scale at the right ('—' muted when null). Then '评论 · intent comment' rich text row.
- 方向性表现 performance: rows 成交量·当日 and 成交量·竞价平均 (较高/较低/不变 + '( )' figure), 价值区间定位 (5-state), 当日 VAH/POC/VAL (three inline numeric fields, '需满足 VAL ≤ POC ≤ VAH' inline in loss colour when out of order), 价值区间宽度 (3-state), then '评论 · performance comment'.
- 预期结果 expectation: rich text at text-base, then 'verdict on this expectation' segmented on the left and 'delete record' (confirm dialog naming market + day, '删除 … 的记录及其截图，无法恢复。') on the right.
Segmented control: square, 1px ink border, selected = ink fill on paper text, others muted with hover; clicking the selected segment clears it. Narrow screens stack each row into one column.

Prototype (all three variants): branch prototype/ltar-ui, commit 06849cf, not for merge.
<!-- SECTION:FINAL_SUMMARY:END -->
