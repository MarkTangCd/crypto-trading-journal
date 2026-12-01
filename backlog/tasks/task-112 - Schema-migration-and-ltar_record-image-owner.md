---
id: TASK-112
title: 'Schema, migration and ltar_record image owner'
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:53'
updated_date: '2026-12-01 14:00'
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
- [x] #1 drizzle/schema.ts adds plugin_settings and ltar_records with the columns, enum checks, unique (userId, market, tradingDay) index and (userId, tradingDay) index exactly as the spec; Insert/select types exported
- [x] #2 IMAGE_OWNER_KINDS gains ltar_record and the images owner check includes it; one generated migration whose images rebuild copies every existing row unchanged (verified on a copy of dev.db)
- [x] #3 server/db.ts getLtarRecordRow(userId, id); imageRoutes ownerRejection handles ltar_record (404 when not owned, never 409)
- [x] #4 server/_core/imageRoutes.test.ts: upload to an ltar_record owner 201, foreign/unknown record 404
- [x] #5 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. drizzle/schema.ts: import LTAR enum types from ../shared/ltar; add pluginSettings (after agentSettings) and ltarRecords (after images/journal block) exactly as doc-10, enum check constraints 'is null or … in (…)', uniqueIndex ltar_records_user_market_day_unique, index ltar_records_user_day_idx; export PluginSettings/InsertPluginSettings and LtarRecord/InsertLtarRecord; images owner check adds 'ltar_record'; update images doc comment.
2. shared/const.ts: IMAGE_OWNER_KINDS adds 'ltar_record'.
3. Migration: run only 'drizzle-kit generate' (not migrate — that would apply to the live data/crypto-trading-journal.sqlite; the server applies migrations on start). Review the generated SQL: images rebuild INSERT…SELECT copies every column as is.
4. Verify on copies: copy data/crypto-trading-journal.sqlite and drizzle/dev.db to /tmp, apply migrations via drizzle-kit migrate with DATABASE_URL pointing at each copy; compare images row count + sha256 list before/after and confirm the new tables/indexes exist.
5. server/db.ts: getLtarRecordRow(userId, id) next to getSetupRow, same shape.
6. server/_core/imageRoutes.ts: ownerRejection case 'ltar_record' -> 404 'ltar record not found', never 409.
7. imageRoutes.test.ts: mock getLtarRecordRow over store.ltarRecords; 201 upload to an owned ltar_record; add ltar_record to the 404 unknown/foreign it.each.
8. format, check, test.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Schema, migration and ltar_record image owner (spec doc-10).

- drizzle/schema.ts: plugin_settings (userId pk, enabledPluginIds JSON default '[]', updatedAt) and ltar_records (all columns per spec, ten enum checks 'is null or … in (…)', unique (userId, market, tradingDay), index (userId, tradingDay)); PluginSettings/InsertPluginSettings, LtarRecord/InsertLtarRecord exported; images owner check adds 'ltar_record'.
- shared/const.ts: IMAGE_OWNER_KINDS adds 'ltar_record'.
- Migration drizzle/0018_clumsy_gunslinger.sql generated with drizzle-kit generate only (not db:push, whose migrate step would touch the live data/ DB; the server applies migrations on start). images rebuild INSERT…SELECT copies every column as is.
- Verified on copies of data/crypto-trading-journal.sqlite (163 images) and drizzle/dev.db through the app's own migrator (getDb): images rows byte-identical before/after (hash of every column incl. bytes), new tables and indexes present, integrity_check ok, unique pair and enum checks reject as expected.
- server/db.ts getLtarRecordRow; imageRoutes ownerRejection case ltar_record (404 when not owned, never 409).
- imageRoutes.test.ts: ltar_record added to the 201 owner and 404 unknown/foreign cases.
- check passes; full suite 627 tests pass.
<!-- SECTION:FINAL_SUMMARY:END -->
