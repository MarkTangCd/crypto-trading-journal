---
id: TASK-116
title: LTAR list page
status: To Do
assignee: []
created_date: '2026-12-01 13:54'
labels:
  - ready-for-agent
dependencies:
  - TASK-115
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 116000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, section UI /ltar; Locked decision 16.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Routes /ltar and /ltar/:id (lazy) registered in App.tsx inside PluginGate ltar; LtarRecord may be a stub until the next task
- [ ] #2 client/src/pages/Ltar.tsx: title, fulfilment-rate hero following the filter ('—' when none verified) with 'fulfilled · x of n verified'
- [ ] #3 Create row: uppercased market with ltar.markets datalist defaulting to the first market, date input defaulting to today UTC+8, 'new record ->'; existed -> neutral toast '已有 <MARKET> <day> 的记录'; navigates to /ltar/:id either way
- [ ] #4 Filter row: all + market toggles, debounced keyword search; table trading day (link) · market · overall intent · va position · verdict ('未验证' muted) newest first, tabular numerals; explicit empty states for no records and no match
- [ ] #5 Verified on the :3100 temp-DB dev server against prototype variant A (branch prototype/ltar-ui, VariantA.tsx); explicit loading/empty states; failures toast.error, no success toasts
- [ ] #6 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->
