---
id: TASK-122
title: >-
  Amend the Trade journal spec with the plan link and break it into
  implementation tasks
status: Done
assignee:
  - '@myself'
created_date: '2026-12-03 03:26'
updated_date: '2026-12-03 06:02'
labels:
  - 'wayfinder:task'
dependencies:
  - TASK-119
  - TASK-120
  - TASK-121
references:
  - backlog/docs/doc-11 - Journal-plan-link-map.md
ordinal: 122000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Question

Write the plan-link amendment into doc-8 (Trade journal spec): schema change and migration, db functions, tRPC input/output changes and errors, UI per the prototype ticket, GLOSSARY updates; then create ordered ready-for-agent implementation tasks referencing it.
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Amendment written into doc-8 as section 'Amendment: executed plan / scenario (doc-11)': two nullable columns executedPlanId / executedScenarioId on journal_entries (migration 0019, ADD COLUMN), derived letter / executedPlan / executedScenario / executedBy / entryCount, four db functions, journal.executablePlans + journal.setExecutedPlan, CONFLICT guards on plan.update symbol / plan.delete / plan.deleteScenario, client per task-121, tests. doc-8 Out of scope updated.
Build chain: task-123 schema → task-124 db → task-125 tRPC → task-126 entry page ∥ task-127 plan detail.
<!-- SECTION:FINAL_SUMMARY:END -->
