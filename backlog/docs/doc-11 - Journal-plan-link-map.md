---
id: doc-11
title: Journal plan link map
type: other
created_date: "2026-12-03 03:26"
---

## Destination

An amendment to the **Trade journal spec** (doc-8) adding the link from a journal entry to the Plan it executed — data model, tRPC changes, UI placement (validated through an /impeccable prototype if the UI change warrants one), GLOSSARY wording — plus an ordered set of implementation tasks ready to hand to build sessions. No implementation happens on this map.

## Notes

- Domain: crypto trading journal, single trader. Vocabulary in `GLOSSARY.md` → sections **Trading plans** (Plan, Open/Closed plan, Scenario, Scenario outcome, Observation) and **Trade journal** (Journal entry, Unreviewed/Reviewed entry, Review, Setup, Actual R). 交易日志 = Journal entry, 交易计划 = Plan. Never call a Scenario a 'setup' or vice versa.
- Origin: doc-7 (Trade journal map) ruled 'Linking an entry to a Plan or Scenario' out of scope as a later effort once both exist; this map is that effort. Purpose: when reviewing an entry, know which plan was being executed.
- Skills every session should consult: `grilling` + `domain-modeling` for grilling tickets; `prototype` for prototype tickets, with all UI/UX through `/impeccable` (read `DESIGN.md` and `PRODUCT.md` first).
- Reuse/precedent: `journal_entry_setups` (link table, setup in use cannot be deleted); Plan detail `/plans/:id` (variant A ledger) and entry spread `/journal/:id` (variant B facing pages); setups popover multi-select in the entry's before page.

## Decisions so far (charting, 2026-12-03)

Settled directly with the trader while charting; later tickets build on these and must not reopen them.

- **Destination**: planning only — amend doc-8 (schema, tRPC, UI, GLOSSARY), prototype if warranted, ordered implementation tasks. No code on this map.
- **At most one plan per entry**: a journal entry links zero or one Plan (multi-plan linking is out of scope).

- [Link target: Plan or Scenario](backlog/tasks/task-119%20-%20Link-target-Plan-or-Scenario.md) (task-119) — Plan + optional Scenario of that plan; scenario never without its plan; terms **Executed plan / Executed scenario** added to GLOSSARY.

- [Link rules: cardinality, constraints and plan deletion](backlog/tasks/task-120%20-%20Link-rules-cardinality-constraints-and-plan-deletion.md) (task-120) — plan/scenario → many entries; same symbol required and a named plan's symbol locks; side mismatch allowed, flagged in review; closed plans pickable, no time check; unreviewed-only, set on the entry page; named plan/scenario cannot be deleted; NOT_FOUND / BAD_REQUEST / CONFLICT per journal conventions.

- [Prototype the plan link on the journal and plan pages](backlog/tasks/task-121%20-%20Prototype-the-plan-link-on-the-journal-and-plan-pages.md) (task-121) — ASCII sketches, no /impeccable run or branch: plan/scenario selects join setups/emotion as a 2×2 grid; '≠ trades <side>' under the scenario; outcome line under actual r; 'executed by' section on the Plan page with per-scenario counts; /journal list unchanged.

- [Amend the Trade journal spec with the plan link and break it into implementation tasks](backlog/tasks/task-122%20-%20Amend-the-Trade-journal-spec-with-the-plan-link-and-break-it-into-implementation-tasks.md) (task-122) — doc-8 gains 'Amendment: executed plan / scenario'; two nullable columns on journal_entries (migration 0019); build chain task-123 → task-124 → task-125 → task-126 ∥ task-127. Map complete.

## Not yet specified

- Agents reading the link (review agent / pre-trade skill comparing plan vs. trades).
- Plan list (`/plans`) showing how many entries executed each plan.
- e2e coverage of linking in the Playwright smoke.

## Out of scope

- Linking one journal entry to several Plans — ruled out while charting; an entry executes at most one plan.
