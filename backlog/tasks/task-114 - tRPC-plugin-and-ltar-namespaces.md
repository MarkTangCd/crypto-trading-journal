---
id: TASK-114
title: tRPC plugin and ltar namespaces
status: To Do
assignee: []
created_date: '2026-12-01 13:53'
labels:
  - ready-for-agent
dependencies:
  - TASK-113
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 114000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, section tRPC surface; Locked decisions 2, 5, 6, 13.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 plugin.state and plugin.setEnabled (z.enum(PLUGIN_IDS)) as the spec; no gating of ltar procedures on enabled state
- [ ] #2 ltar.list, markets, get ({ record, previous }), create, update, addChartImage, removeChartImage, delete as the spec, all publicProcedure
- [ ] #3 update: market/tradingDay normalised and validated, VA order checked on stored+patch merged values -> BAD_REQUEST, duplicate pair -> CONFLICT, unknown id -> NOT_FOUND; returns updatedAt
- [ ] #4 server/ltar.test.ts with vi.mock('./db') covers validation, VA order, CONFLICT mapping, NOT_FOUND, create existed, chart image owner and SLOT_IMAGE_MAX checks, unknown plugin id
- [ ] #5 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->
