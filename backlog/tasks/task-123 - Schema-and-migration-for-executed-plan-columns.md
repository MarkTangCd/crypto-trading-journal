---
id: TASK-123
title: Schema and migration for executed plan columns
status: Done
assignee: []
created_date: '2026-12-03 06:01'
updated_date: '2026-12-03 06:06'
labels:
  - ready-for-agent
dependencies: []
references:
  - backlog/docs/doc-8 - Trade-journal-spec.md
ordinal: 123000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-8, section Amendment: executed plan / scenario → Data model.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 drizzle/schema.ts journal_entries gains nullable executedPlanId and executedScenarioId with the two indexes as the spec
- [x] #2 One generated migration 0019 (drizzle-kit generate only), plain ADD COLUMN with no table rebuild; the scenario-without-plan check only if emitted without a rebuild
- [x] #3 Migration applied on a copy of the real DB and dev.db: row counts unchanged, columns and indexes present
- [x] #4 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added nullable executedPlanId / executedScenarioId (no FK) to journal_entries with journal_entries_executed_plan_idx and journal_entries_executed_scenario_idx. Migration drizzle/0019_journal_executed_plan.sql, generated only: 2x ALTER TABLE ADD + 2x CREATE INDEX, no rebuild.
No CHECK for scenario-without-plan: SQLite cannot add one via ALTER TABLE without a table rebuild, so per spec the router enforces it (task-125).
Verified on a /tmp copy of data/crypto-trading-journal.sqlite: drizzle-kit migrate applied, journal_entries 3 rows before and after, both columns and indexes present. drizzle/dev.db is a stale June DB (users/accounts/transactions only, untracked by migrations past the early ones) and was not used.
format, check, test pass (50 files, 669 tests).
<!-- SECTION:FINAL_SUMMARY:END -->
