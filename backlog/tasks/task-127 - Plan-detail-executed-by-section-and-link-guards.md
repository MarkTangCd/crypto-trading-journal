---
id: TASK-127
title: 'Plan detail: executed by section and link guards'
status: Done
assignee:
  - '@myself'
created_date: '2026-12-03 06:01'
updated_date: '2026-12-03 06:40'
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
- [x] #1 'executed by' section between scenarios and observations, rows per spec, omitted when empty
- [x] #2 Scenario rows show 'n entries' and hide delete when named; named plan has read-only symbol and disabled delete with 'executed by n entries'
- [x] #3 Verified in the running app on a temp DB; devbox run -- npm run format and npm run check pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. New client/src/components/plans/PlanExecutedBy.tsx: section 'executed by · n' between scenarios and observations, omitted when executedBy is empty. One row per entry (date desc from server): date · side(s) · scenario letter (from plan.scenarios id order) or — · net pnl toned · state word (reviewed / n open / to review, as the journal list) · → link to /journal/:id. tabular-nums, mist rules, no cards.
2. PlanScenarios: ScenarioRow gets entryCount; when > 0 shows 'n entries' at the row end and hides del.
3. PlanDetail: named = executedBy.length > 0; open-plan symbol input becomes readOnly when named (title hint 'executed by n entries').
4. PlanFooter: when named, delete plan button disabled with 'executed by n entries' next to it.
5. Verify on a temp DB (port 3100) with ego-browser: named / unnamed plan, scenario with and without entries, open and closed plan; format touched files, check.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
New client/src/components/plans/PlanExecutedBy.tsx: 'executed by · n' section between scenarios and observations, omitted when empty; one row per entry (date desc): date · sides · scenario letter or — · toned net pnl · state word (reviewed / n open / to review) · → /journal/:id.
PlanScenarios.tsx: rows of a named scenario end with 'n entries' instead of del.
PlanDetail.tsx: symbol input read-only while executedBy is non-empty; renders PlanExecutedBy.
PlanFooter.tsx: delete plan disabled with 'executed by n entries' while named.
Verified on a temp DB (port 3100) with ego-browser: named open plan (3 rows, order, letters, tones, state words, 2 entries on scenario a, del kept on b, symbol read-only, delete disabled), named closed plan, unnamed plan (section omitted, delete enabled, symbol editable). format and check pass.
<!-- SECTION:FINAL_SUMMARY:END -->
