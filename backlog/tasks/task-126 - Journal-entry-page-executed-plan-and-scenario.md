---
id: TASK-126
title: 'Journal entry page: executed plan and scenario'
status: Done
assignee:
  - '@myself'
created_date: '2026-12-03 06:01'
updated_date: '2026-12-03 06:36'
labels:
  - ready-for-agent
dependencies:
  - TASK-125
references:
  - backlog/docs/doc-8 - Trade-journal-spec.md
ordinal: 126000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-8, Amendment → Client (entry before and after pages). Read DESIGN.md and PRODUCT.md first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Before page 2x2 grid: executed plan / scenario selects above setups / emotion, labels and ordering per spec, save on change, scenario cleared on plan change and disabled without a plan
- [x] #2 '→ open plan' link and ink mismatch line under the selects; reviewed entry shows read-only text with the link
- [x] #3 After page outcome line under the actual r formula for all four cases in the spec
- [x] #4 Verified in the running app on a temp DB; devbox run -- npm run format and npm run check pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. New client/src/components/journal/ExecutedPlan.tsx (JournalEntry.tsx is ~1000 lines already): ExecutedPlanSelects (before page) and ExecutedOutcomeLine (after page).
2. ExecutedPlanSelects: journal.executablePlans query (only while editable); plan select label '<fmtDayTime(createdAt)> · open|closed', scenario select '<letter> · <name> · <side> <timeframe>', empty '—'; save on change via journal.setExecutedPlan, plan change sends scenarioId null; scenario disabled without plan; on success onSaved(updatedAt) + invalidate journal.get; failures toast.error. Under plan: '→ open plan' link to /plans/:id. Under scenario: ink mismatch line '≠ trades <sides>' when entry sides differ from scenario side. Reviewed: read-only text for both, link and mismatch kept.
3. BeforePage: setups/emotion grid becomes 2x2 (executed plan, scenario / setups, emotion).
4. AfterPage: under the actual r formula line: 'scenario b · long · ✓ triggered' / '✗ invalidated'; plan open -> 'scenario b · long · plan still open'; plan without scenario -> 'plan <day hh:mm> · no scenario'; no plan -> nothing. Ink, no win/loss hue.
5. Entry type in JournalEntry.tsx gains executedPlan / executedScenario.
6. Verify in the running app on a temp DB (create plan + scenarios, link, mismatch, review, close plan); format touched files, check.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
New client/src/components/journal/ExecutedPlan.tsx:
- ExecutedPlanSelects: two grid cells (executed plan, scenario) from journal.executablePlans; labels '<day hh:mm> · open|closed' and '<letter> · <name> · <side> <timeframe>', empty '—'; save on change via journal.setExecutedPlan (plan change sends scenarioId null), invalidates journal.get and plan.get, toasts failures; scenario disabled without a plan. '→ open plan' link under the plan; ink '≠ trades <sides>' under the scenario on side mismatch. Reviewed: read-only text, link and mismatch kept.
- ExecutedOutcomeLine: under the actual r formula: '✓ triggered' / '✗ invalidated', 'plan still open', 'plan <day hh:mm> · no scenario', nothing without a plan.
client/src/pages/JournalEntry.tsx: Entry type gains the executed fields; setups/emotion grid becomes 2x2 with the selects first; outcome line on the after page.
Verified on a temp DB (port 3100) with ego-browser: ETH plan excluded, scenario disabled until plan chosen, plan change clears scenario, all four after-page cases, mismatch, reviewed read-only with link, clear to none. format and check pass.
<!-- SECTION:FINAL_SUMMARY:END -->
