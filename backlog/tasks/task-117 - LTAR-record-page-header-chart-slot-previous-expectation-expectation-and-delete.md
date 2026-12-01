---
id: TASK-117
title: >-
  LTAR record page: header, chart slot, previous expectation, expectation and
  delete
status: To Do
assignee: []
created_date: '2026-12-01 13:54'
labels:
  - ready-for-agent
dependencies:
  - TASK-116
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 117000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, sections Client and UI /ltar/:id (top, chart slot, previous-expectation strip, 预期结果 block); Locked decisions 10-14.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 RichTextEditor gains allowImages (default true; false drops Image and FileHandler); existing callers unchanged
- [ ] #2 components/ltar/Segmented.tsx: square, ink border, selected = ink fill, role=radiogroup, clicking the selected segment yields null
- [ ] #3 Header: '← ltar', market and trading day editable (save on blur), saved hh:mm; CONFLICT -> toast.error '<MARKET> <day> 已有记录' and the field reverts
- [ ] #4 Chart slot via journal ImageSlot with ltar.addChartImage/removeChartImage; previous-expectation strip with day link, read-only text and verdict control writing onto the previous record (invalidates both gets and list); 'no earlier <market> record to verify' when none
- [ ] #5 预期结果 block: expectation rich text (no images, autosave without invalidating get), own verdict control, delete with confirm '删除 <MARKET> <day> 的记录及其截图，无法恢复。' then navigate to /ltar
- [ ] #6 Verified on the :3100 temp-DB dev server against prototype variant A (branch prototype/ltar-ui, VariantA.tsx); explicit loading/empty states; failures toast.error, no success toasts
- [ ] #7 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->
