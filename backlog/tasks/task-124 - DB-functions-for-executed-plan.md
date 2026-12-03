---
id: TASK-124
title: DB functions for executed plan
status: To Do
assignee: []
created_date: '2026-12-03 06:01'
updated_date: '2026-12-03 06:01'
labels:
  - ready-for-agent
dependencies:
  - TASK-123
references:
  - backlog/docs/doc-8 - Trade-journal-spec.md
ordinal: 124000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-8, Amendment → Derived values and DB functions.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 setJournalEntryExecutedPlan, listExecutablePlans, countEntriesExecutingPlan, countEntriesExecutingScenario in server/db.ts, user-scoped, no joins
- [ ] #2 getJournalEntry returns executedPlan and executedScenario (with letter); getPlan returns executedBy (date desc) and scenario entryCount
- [ ] #3 server/journal.db.test.ts covers executablePlans filter/order and letters, executed plan/scenario on get, executedBy and entryCount, user scoping
- [ ] #4 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->
