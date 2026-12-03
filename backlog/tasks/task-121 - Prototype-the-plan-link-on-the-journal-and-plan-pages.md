---
id: TASK-121
title: Prototype the plan link on the journal and plan pages
status: Done
assignee:
  - '@myself'
created_date: '2026-12-03 03:26'
updated_date: '2026-12-03 05:59'
labels:
  - 'wayfinder:prototype'
dependencies:
  - TASK-119
  - TASK-120
references:
  - backlog/docs/doc-11 - Journal-plan-link-map.md
ordinal: 121000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Question

How does the executed plan / scenario link look and behave in the UI? Rules are fixed by task-119 and task-120.

- Picker on the entry's before page (`/journal/:id`): where it sits; plan then optional scenario; only same-symbol plans, open first then closed by closedAt desc; clearing; read-only once reviewed.
- Review: how the executed plan and scenario (side, scenario outcome) read on the entry against Actual R, and how a scenario side that differs from the trades' side is flagged.
- Backlink on the Plan detail (`/plans/:id`): the entries that executed it (per scenario?), and the 'executed by N entries' state that blocks delete of the plan or a scenario and locks its symbol.
- `/journal` list: a column or filter by plan, or nothing.

Decide whether the change is big enough for an /impeccable prototype; if not, record the placement decisions directly.
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
No /impeccable run: placement decided with ASCII sketches in-session (additions to the approved journal variant B and plans variant A, no new visual direction). No prototype branch.
1. Entry before page: field grid becomes 2x2 — row 1 executed plan / scenario, row 2 setups / emotion.
2. Plan option label '<createdAt dd-mm hh:mm> · open|closed' (same-symbol plans, open first, closed by closedAt desc); scenario option '<letter> · <name> · <side> <timeframe>'; empty '—'. Native selects, save on change; scenario disabled until a plan is chosen; changing plan clears scenario. Under the plan select a '→ open plan' link to /plans/:id. Reviewed: both read-only text, link kept.
3. Side mismatch: ink line under the scenario select, e.g. '≠ trades short' (no win/loss hue).
4. After page: one line under the actual r formula — 'scenario b · long · ✓ triggered' / '✗ invalidated'; plan still open → 'scenario b · long · plan still open'; plan without scenario → 'plan 12-02 21:00 · no scenario'; no plan → nothing.
5. Plan detail: new 'executed by' section between scenarios and observations, one row per entry (date, side(s), scenario letter or —, net pnl, state word, → link), entry date desc; scenario rows end with 'N entries' when > 0. Named plan: symbol read-only, delete disabled with 'executed by N entries'; named scenario: delete disabled.
6. /journal list unchanged.
<!-- SECTION:FINAL_SUMMARY:END -->
