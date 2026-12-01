---
id: TASK-112
title: 'Schema, migration and ltar_record image owner'
status: To Do
assignee: []
created_date: '2026-12-01 13:53'
labels:
  - ready-for-agent
dependencies:
  - TASK-111
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 112000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, sections Data model and Image route.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 drizzle/schema.ts adds plugin_settings and ltar_records with the columns, enum checks, unique (userId, market, tradingDay) index and (userId, tradingDay) index exactly as the spec; Insert/select types exported
- [ ] #2 IMAGE_OWNER_KINDS gains ltar_record and the images owner check includes it; one generated migration whose images rebuild copies every existing row unchanged (verified on a copy of dev.db)
- [ ] #3 server/db.ts getLtarRecordRow(userId, id); imageRoutes ownerRejection handles ltar_record (404 when not owned, never 409)
- [ ] #4 server/_core/imageRoutes.test.ts: upload to an ltar_record owner 201, foreign/unknown record 404
- [ ] #5 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->
