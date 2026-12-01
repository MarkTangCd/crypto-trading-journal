---
id: TASK-106
title: LTAR field model
status: To Do
assignee: []
created_date: '2026-12-01 13:20'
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
