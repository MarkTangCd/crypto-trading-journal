---
id: TASK-125
title: 'tRPC setExecutedPlan, executablePlans and plan guards'
status: Done
assignee:
  - '@myself'
created_date: '2026-12-03 06:01'
updated_date: '2026-12-03 06:26'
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
- [x] #1 journal.executablePlans and journal.setExecutedPlan with every error row in the spec table
- [x] #2 plan.update symbol change, plan.delete and plan.deleteScenario return CONFLICT while named by an entry
- [x] #3 server/journal.test.ts and server/plan.test.ts cover each error row and the clear-with-nulls case
- [x] #4 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. journal.executablePlans({ id }): requireEntry -> listExecutablePlans(userId, entry.symbol); unknown entry NOT_FOUND.
2. journal.setExecutedPlan({ id, planId|null, scenarioId|null }): zod refine scenarioId requires planId -> BAD_REQUEST; requireUnreviewedEntry (reviewed CONFLICT, unknown NOT_FOUND); planId set -> getPlan (unknown NOT_FOUND), scenarioId not among plan.scenarios -> NOT_FOUND, plan.symbol != entry.symbol -> BAD_REQUEST; setJournalEntryExecutedPlan -> { updatedAt }; { null, null } clears.
3. plan.update: symbol given and != plan.symbol while countEntriesExecutingPlan > 0 -> CONFLICT. plan.delete: count > 0 -> CONFLICT. plan.deleteScenario: countEntriesExecutingScenario > 0 -> CONFLICT.
4. Tests: journal.test.ts new describe setExecutedPlan/executablePlans (each error row, clear with nulls); plan.test.ts guard cases (same-symbol update still allowed when named).
5. format touched files, check, test.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
server/routers.ts:
- journal.executablePlans({ id }): listExecutablePlans on the entry's symbol; unknown entry NOT_FOUND.
- journal.setExecutedPlan({ id, planId, scenarioId }): scenario without plan BAD_REQUEST (zod refine); reviewed CONFLICT; unknown entry, unknown plan, or scenario not of the plan NOT_FOUND; plan on another symbol BAD_REQUEST; { null, null } clears; returns updatedAt.
- plan.update with a changed symbol, plan.delete and plan.deleteScenario answer CONFLICT while named by an entry (shared rejectExecuted helper). Same-symbol updates stay allowed.
Tests: server/journal.test.ts (executed plan describe: every error row, set, plan-only, clear) and server/plan.test.ts (three guards plus same-symbol update). format (touched files), check, test pass (50 files, 685 tests).
<!-- SECTION:FINAL_SUMMARY:END -->
