---
id: TASK-118
title: 'LTAR record page: intent and performance ledgers'
status: To Do
assignee: []
created_date: '2026-12-01 13:54'
labels:
  - ready-for-agent
dependencies:
  - TASK-117
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 118000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, section UI /ltar/:id (意愿方向 and 方向性表现 blocks); Locked decisions 8-10, 15.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 意愿方向: four ledger rows (label · 买方/卖方/无 · figure); rotation factor integer input preselects buyer (>0) / seller (<0) when the side is unset, saved together
- [ ] #2 Double-rule sum line then 整体意愿方向: 高/低/中性 control, suggestion line '建议 X · 买 b / 卖 s' (click adopts), '≠ 建议' in neutral ink when differing, 'no suggestion · mark an intent item first' when null, overall intent at display scale ('—' muted when null); intent comment rich text
- [ ] #3 方向性表现: two volume rows (trend + figure), 价值区间定位 5-state, VAH/POC/VAL inline with '需满足 VAL ≤ POC ≤ VAH' in loss colour and no save when out of order, 价值区间宽度 3-state, performance comment
- [ ] #4 Enum controls save on change, numbers on blur; narrow screens stack each row into one column; components each under 200 lines
- [ ] #5 Verified on the :3100 temp-DB dev server against prototype variant A (branch prototype/ltar-ui, VariantA.tsx); explicit loading/empty states; failures toast.error, no success toasts
- [ ] #6 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->
