---
id: TASK-113
title: Plugin and LTAR DB functions
status: To Do
assignee: []
created_date: '2026-12-01 13:53'
labels:
  - ready-for-agent
dependencies:
  - TASK-112
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 113000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, sections DB functions and Derived values.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 server/db.ts exports getPluginSettings, setPluginEnabled, countLtarRecords, listLtarRecords (market filter, keyword search over plain text, summary), listLtarMarkets, getLtarRecord, getPreviousLtarRecord, findLtarRecord, createLtarRecord ({ id, existed }, race re-selects), updateLtarRecord, addLtarChartImage, removeLtarChartImage, deleteLtarRecord (transaction, cascades images) as the spec
- [ ] #2 Every function scoped by userId; no joins through the sqlite-proxy callback
- [ ] #3 server/ltar.db.test.ts on a temp SQLite: unique pair, create returns the existing id, previous record across gaps/markets and after delete, list order/filter/search/summary, delete cascades images, user scoping, plugin settings default [] and upsert
- [ ] #4 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->
