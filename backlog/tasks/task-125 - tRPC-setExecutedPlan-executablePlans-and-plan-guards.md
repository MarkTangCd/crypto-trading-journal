---
id: TASK-125
title: 'tRPC setExecutedPlan, executablePlans and plan guards'
status: To Do
assignee: []
created_date: '2026-12-03 06:01'
updated_date: '2026-12-03 06:02'
labels:
  - ready-for-agent
dependencies:
  - TASK-124
references:
  - backlog/docs/doc-8 - Trade-journal-spec.md
ordinal: 125000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-8, Amendment → tRPC.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 journal.executablePlans and journal.setExecutedPlan with every error row in the spec table
- [ ] #2 plan.update symbol change, plan.delete and plan.deleteScenario return CONFLICT while named by an entry
- [ ] #3 server/journal.test.ts and server/plan.test.ts cover each error row and the clear-with-nulls case
- [ ] #4 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->
