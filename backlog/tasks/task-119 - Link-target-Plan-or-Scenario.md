---
id: TASK-119
title: 'Link target: Plan or Scenario'
status: Done
assignee:
  - '@myself'
created_date: '2026-12-03 03:26'
updated_date: '2026-12-03 03:29'
labels:
  - 'wayfinder:grilling'
dependencies: []
references:
  - backlog/docs/doc-11 - Journal-plan-link-map.md
ordinal: 119000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Question

Does a journal entry link to the whole Plan, or to one Scenario inside it (e.g. 'plan BTCUSDT, scenario b — long')?

- If Scenario: is the Plan implied (scenario → plan), and may an entry link a Plan without picking a scenario?
- How does the choice serve review: showing the scenario's outcome (triggered / invalidated) next to Actual R, and comparing the scenario's side with the trades' side.
- What the link is called in GLOSSARY (e.g. 'executed plan', 'linked plan') and how the Journal entry / Plan definitions change.
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Target: Plan + optional Scenario. A journal entry names zero or one executed plan; once a plan is named it may also name one executed scenario, which must belong to that plan; a scenario cannot be named without its plan. Plans with zero scenarios and trades taken without a specific scenario can still be linked.
Terms: Executed plan / Executed scenario (执行的计划); avoid linked/source/parent/followed plan ('linked' already means linked trades / Linked account). GLOSSARY updated: new Executed plan / Executed scenario entry under Trade journal; Journal entry and Plan definitions mention it.
Deferred: symbol / side consistency and deletion rules → Link rules ticket (task-120); review presentation → prototype ticket (task-121).
<!-- SECTION:FINAL_SUMMARY:END -->
