---
id: TASK-127
title: 'Plan detail: executed by section and link guards'
status: To Do
assignee: []
created_date: '2026-12-03 06:01'
updated_date: '2026-12-03 06:02'
labels:
  - ready-for-agent
dependencies:
  - TASK-125
references:
  - backlog/docs/doc-8 - Trade-journal-spec.md
ordinal: 127000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-8, Amendment → Client (Plan detail). Read DESIGN.md and PRODUCT.md first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 'executed by' section between scenarios and observations, rows per spec, omitted when empty
- [ ] #2 Scenario rows show 'n entries' and hide delete when named; named plan has read-only symbol and disabled delete with 'executed by n entries'
- [ ] #3 Verified in the running app on a temp DB; devbox run -- npm run format and npm run check pass
<!-- AC:END -->
