---
id: TASK-120
title: 'Link rules: cardinality, constraints and plan deletion'
status: Done
assignee:
  - '@myself'
created_date: '2026-12-03 03:26'
updated_date: '2026-12-03 05:37'
labels:
  - 'wayfinder:grilling'
dependencies:
  - TASK-119
references:
  - backlog/docs/doc-11 - Journal-plan-link-map.md
ordinal: 120000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Question

Given the target from task-119 (an entry names zero or one executed plan, plus an optional executed scenario of that plan), settle the rules of the link:

- May one Plan (or one Scenario) be the executed plan/scenario of several entries?
- Must the Plan's symbol equal the entry's symbol?
- Must the executed scenario's side match the side(s) of the entry's trades, or is a mismatch allowed (and only surfaced in review)?
- May an entry name a closed Plan? Any check that the entry's trades fall inside the Plan's open window (createdAt → closedAt)?
- When can the link be set or changed: only while the entry is unreviewed (like other recording fields)? Can it be set on create from the trade picker?
- Deleting a Plan or a Scenario that an entry names: blocked like an in-use Setup, or the link is cleared (scenario only, or both)? Deleting the entry: link goes with it.
- Error codes (CONFLICT / BAD_REQUEST / NOT_FOUND) for each violation.
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Rules of the executed plan / scenario link:
1. Cardinality: a plan, and a scenario, may be the executed plan/scenario of many entries (entry → 0..1 plan, plan → 0..n entries).
2. Symbol: plan.symbol must equal entry.symbol (picker lists same-symbol plans only; server checks). A plan named by any entry cannot change its symbol.
3. Side: an executed scenario whose side differs from the entry's trade side(s) is allowed; the mismatch is surfaced in review (presentation → prototype ticket task-121).
4. State/time: open and closed plans are both pickable; no time-window check. Picker order: open plans first, then closed by closedAt desc.
5. Editing: recording-phase field, set/changed/cleared only while the entry is unreviewed, on the entry page; the create flow (trade picker) is unchanged.
6. Deletion: deleting a plan or a scenario named by any entry is blocked, UI shows 'executed by N entries' (Setup precedent). Deleting the entry drops its link.
7. Errors: unknown plan/scenario, or scenario not of that plan → NOT_FOUND; symbol mismatch, scenario without plan → BAD_REQUEST; write to a reviewed entry, symbol change on a named plan, delete of a named plan/scenario → CONFLICT.
<!-- SECTION:FINAL_SUMMARY:END -->
