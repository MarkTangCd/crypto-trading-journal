---
id: TASK-124
title: DB functions for executed plan
status: Done
assignee:
  - '@myself'
created_date: '2026-12-03 06:01'
updated_date: '2026-12-03 06:15'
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
- [x] #1 setJournalEntryExecutedPlan, listExecutablePlans, countEntriesExecutingPlan, countEntriesExecutingScenario in server/db.ts, user-scoped, no joins
- [x] #2 getJournalEntry returns executedPlan and executedScenario (with letter); getPlan returns executedBy (date desc) and scenario entryCount
- [x] #3 server/journal.db.test.ts covers executablePlans filter/order and letters, executed plan/scenario on get, executedBy and entryCount, user scoping
- [x] #4 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Types: ExecutableScenario {id, letter, name, side, primaryTimeFrame}; ExecutablePlan {id, createdAt, closedAt, scenarios}; JournalEntryDetail += executedPlan {id, createdAt, closedAt} | null, executedScenario (ExecutableScenario + outcome) | null; PlanDetail scenarios gain entryCount, += executedBy: PlanExecution[] {id, date, sides, scenarioId, netPnlUsd, state, openTradeCount}.
2. letter = 'a' + index among the plan's scenarios by id asc (small local helper).
3. listExecutablePlans(userId, symbol): plans on symbol, open first by createdAt desc then closed by closedAt desc (listPlans order); one scenarios query for all of them.
4. setJournalEntryExecutedPlan(userId, id, planId|null, scenarioId|null) -> updatedAt | undefined; countEntriesExecutingPlan / countEntriesExecutingScenario (user scoped).
5. getJournalEntry loads the executed plan via getPlanRow and its scenarios to resolve the letter; getPlan loads entries with executedPlanId = plan via loadJournalEntryLinks + deriveJournalEntry, date desc, and per-scenario entryCount from them. Separate queries, no joins.
6. journal.db.test.ts: one new case covering executable plans filter/order/letters, set/clear on get, executedBy order + entryCount, counts, user scoping.
7. format (only touched files), check, test.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
server/db.ts:
- New types PlanExecution, ExecutableScenario, ExecutablePlan; local scenarioLetter (a, b… by scenario id order).
- listExecutablePlans(userId, symbol): same-symbol plans, open by createdAt desc then closed by closedAt desc, scenarios with letters.
- setJournalEntryExecutedPlan(userId, id, planId|null, scenarioId|null) -> updatedAt | undefined; countEntriesExecutingPlan / countEntriesExecutingScenario, user scoped.
- getJournalEntry adds executedPlan {id, createdAt, closedAt} and executedScenario (letter, name, side, primaryTimeFrame, outcome); plan read through getPlanRow so a foreign plan id reads as none.
- getPlan adds executedBy (date desc: id, date, sides, netPnlUsd, openTradeCount, scenarioId, state) and per-scenario entryCount. openTradeCount added beyond the spec so the plan page can show 'n open'.
No joins; no router changes (task-125).
Tests: one new case in server/journal.db.test.ts. format (touched files only), check, test pass (50 files, 670 tests).
<!-- SECTION:FINAL_SUMMARY:END -->
