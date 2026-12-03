---
id: TASK-123
title: Schema and migration for executed plan columns
status: To Do
assignee: []
created_date: '2026-12-03 06:01'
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
- [ ] #1 drizzle/schema.ts journal_entries gains nullable executedPlanId and executedScenarioId with the two indexes as the spec
- [ ] #2 One generated migration 0019 (drizzle-kit generate only), plain ADD COLUMN with no table rebuild; the scenario-without-plan check only if emitted without a rebuild
- [ ] #3 Migration applied on a copy of the real DB and dev.db: row counts unchanged, columns and indexes present
- [ ] #4 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->
