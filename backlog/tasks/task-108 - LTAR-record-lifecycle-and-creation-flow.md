---
id: TASK-108
title: LTAR record lifecycle and creation flow
status: To Do
assignee: []
created_date: '2026-12-01 13:20'
updated_date: '2026-12-01 13:20'
labels:
  - 'wayfinder:grilling'
dependencies:
  - TASK-106
references:
  - backlog/docs/doc-9 - Plugin-marketplace-and-LTAR-map.md
ordinal: 108000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Question

How is an LTAR record created, edited and removed?

- Creation: from `/ltar`, what the trader supplies up front (market, trading day) — prefill market from the latest record? create-then-jump to `/ltar/:id` like Plans/Journal?
- Collision on `(market, tradingDay)` at create or when editing either field: open the existing record, or reject with a message?
- Any finished/locked state, or always editable (leaning: always editable, no state)?
- Save model: autosave rich text, save-on-change structured fields (Plans/Journal pattern)?
- Delete: confirmation, image cascade; effect on the newer record's 'previous expectation' strip.
<!-- SECTION:DESCRIPTION:END -->
