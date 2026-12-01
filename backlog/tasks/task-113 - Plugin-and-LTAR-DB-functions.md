---
id: TASK-113
title: Plugin and LTAR DB functions
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:53'
updated_date: '2026-12-01 14:03'
labels:
  - ready-for-agent
dependencies:
  - TASK-112
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 113000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, sections DB functions and Derived values.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 server/db.ts exports getPluginSettings, setPluginEnabled, countLtarRecords, listLtarRecords (market filter, keyword search over plain text, summary), listLtarMarkets, getLtarRecord, getPreviousLtarRecord, findLtarRecord, createLtarRecord ({ id, existed }, race re-selects), updateLtarRecord, addLtarChartImage, removeLtarChartImage, deleteLtarRecord (transaction, cascades images) as the spec
- [x] #2 Every function scoped by userId; no joins through the sqlite-proxy callback
- [x] #3 server/ltar.db.test.ts on a temp SQLite: unique pair, create returns the existing id, previous record across gaps/markets and after delete, list order/filter/search/summary, delete cascades images, user scoping, plugin settings default [] and upsert
- [x] #4 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
All in server/db.ts, new '// Plugins' and '// LTAR' sections after the setup functions, following the journal/setup idioms (getDb, .limit(1) destructure, runInSqliteTransaction, no joins).

Plugins:
1. getPluginSettings(userId): PluginId[] — [] when no row; ids not in PLUGIN_IDS dropped.
2. setPluginEnabled(userId, pluginId, enabled): PluginId[] — read current inside a transaction, add/remove, keep PLUGINS order, upsert (agent_settings onConflictDoUpdate pattern).

LTAR:
3. Types: LtarRecordPatch = Partial<Pick<LtarRecord, market, tradingDay, all reading fields, expectationVerdict>> (no chartImageIds/ids/timestamps); LtarListRow = id, market, tradingDay, overallIntent, vaPosition, expectationVerdict; LtarSummary = verified/fulfilled/partial/failed; LtarPrevious = id, tradingDay, expectation, expectationVerdict.
4. countLtarRecords(userId).
5. listLtarRecords(userId, { market?, q? }) -> { rows, summary }: one query (list columns + the three rich texts), market eq filter, order tradingDay desc, id desc; q trimmed non-empty -> lowercase substring over richTextPlainText of the three fields, in JS; summary over the filtered rows; rows drop rich text.
6. listLtarMarkets(userId): string[] — group by market order by max(tradingDay) desc.
7. getLtarRecord(userId, id) = getLtarRecordRow (alias not needed: reuse getLtarRecordRow, the router calls it) — so only getPreviousLtarRecord(userId, market, tradingDay) is new: same market, tradingDay < given, order desc limit 1.
8. findLtarRecord(userId, market, tradingDay): id | undefined.
9. createLtarRecord(userId, market, tradingDay) -> { id, existed }: find first; else insert returning id; on insert error re-find, rethrow when still absent (imageRoutes race pattern).
10. updateLtarRecord(userId, id, patch): Date | undefined — updatedAt bumped; unique violation propagates (router re-checks with findLtarRecord to map CONFLICT).
11. addLtarChartImage / removeLtarChartImage(userId, id, imageId): number[] | undefined — changeSlotImages shape on chartImageIds (append no-op when present, remove no-op when absent, image row stays).
12. deleteLtarRecord(userId, id): boolean — transaction: ownership, delete ltar_record images of this user, delete row.
Note: spec lists getLtarRecord separately; getLtarRecordRow from task-112 already returns the full row, so it is reused instead of adding a duplicate.

Tests: server/ltar.db.test.ts in the journal.db.test.ts runCase pattern — unique pair (raw insert throws), create existed, previous record across gaps / other markets / after delete, list order + market filter + keyword search (case-insensitive, rich text only) + summary, markets order, update bump + unique throw, chart image add/remove no-ops, delete cascades only its images, user scoping everywhere, plugin settings default [] / enable / disable / idempotent / order.
format, check, test.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Plugin and LTAR DB functions (spec doc-10), in server/db.ts after the setup section.

- Plugins: getPluginSettings (unknown ids dropped, [] without a row), setPluginEnabled (transaction, catalogue order, upsert).
- LTAR: types LtarRecordPatch, LtarListRow, LtarSummary, LtarPrevious; countLtarRecords; listLtarRecords (market eq filter, tradingDay desc then id desc, keyword = case-insensitive substring over richTextPlainText of the three rich texts in JS, summary over the filtered rows, rows without rich text); listLtarMarkets (latest day first, then name); getPreviousLtarRecord; findLtarRecord; createLtarRecord ({ id, existed }, re-find on a lost unique race); updateLtarRecord (bumps updatedAt, unique violation propagates for the router to map); add/removeLtarChartImage (journal slot shape, no-ops); deleteLtarRecord (transaction, own ltar_record images only).
- Deviation: no separate getLtarRecord — getLtarRecordRow from TASK-112 already returns the full row and is reused.
- server/ltar.db.test.ts (6 cases, temp SQLite, journal.db.test.ts pattern): plugin toggles, create/existed, update + duplicate throw + foreign no-op, previous across gaps/markets/delete, list order/filter/search/summary + markets order, chart slot order/no-ops + delete cascade scoped to the record.
- check passes; full suite 633 tests pass.
<!-- SECTION:FINAL_SUMMARY:END -->
