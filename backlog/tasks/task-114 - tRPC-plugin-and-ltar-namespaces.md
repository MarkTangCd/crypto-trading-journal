---
id: TASK-114
title: tRPC plugin and ltar namespaces
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:53'
updated_date: '2026-12-01 14:07'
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
- [x] #1 plugin.state and plugin.setEnabled (z.enum(PLUGIN_IDS)) as the spec; no gating of ltar procedures on enabled state
- [x] #2 ltar.list, markets, get ({ record, previous }), create, update, addChartImage, removeChartImage, delete as the spec, all publicProcedure
- [x] #3 update: market/tradingDay normalised and validated, VA order checked on stored+patch merged values -> BAD_REQUEST, duplicate pair -> CONFLICT, unknown id -> NOT_FOUND; returns updatedAt
- [x] #4 server/ltar.test.ts with vi.mock('./db') covers validation, VA order, CONFLICT mapping, NOT_FOUND, create existed, chart image owner and SLOT_IMAGE_MAX checks, unknown plugin id
- [x] #5 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
All in server/routers.ts (new plugin and ltar namespaces after journal) plus server/ltar.test.ts.

1. Imports: db plugin/LTAR functions (getLtarRecordRow serves as getLtarRecord), PLUGIN_IDS, LTAR shared constants/helpers.
2. Schemas: ltarMarket = string -> normalizeMarket -> 1..LTAR_MARKET_MAX; ltarTradingDay = string refine isTradingDay; enums via z.enum(...).nullable().optional(); rotationFactorValue int finite; volumes nonnegative finite; vah/poc/val positive finite; rich text via richTextField.
3. notFound gains 'LTAR record'; requireLtarRecord(ctx, id) -> getLtarRecordRow or NOT_FOUND.
4. plugin.state -> { enabledPluginIds, recordCounts: { ltar } }; plugin.setEnabled({ pluginId: z.enum(PLUGIN_IDS), enabled }) -> enabledPluginIds. No gating anywhere.
5. ltar.list / markets / get ({ record, previous ?? null }) / create ({ id, existed }).
6. ltar.update: require record; merge stored+patch vah/poc/val, all three set and not val<=poc<=vah -> BAD_REQUEST; call updateLtarRecord; on throw, findLtarRecord(merged market, day) returns another id -> CONFLICT, else rethrow (linkTrades style); undefined -> NOT_FOUND; returns { updatedAt }.
7. ltar.addChartImage: owner must be ltar_record/this id else BAD_REQUEST; not already in slot and at SLOT_IMAGE_MAX -> BAD_REQUEST; returns { imageIds }. removeChartImage -> { imageIds }; delete -> { success } or NOT_FOUND.
8. server/ltar.test.ts with vi.mock('./db') per setup.test.ts pattern covering AC #4.
9. format, check, test.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added plugin (state, setEnabled) and ltar (list, markets, get, create, update, addChartImage, removeChartImage, delete) namespaces to server/routers.ts, all publicProcedure and ungated by plugin state.

- market normalised via normalizeMarket then 1..LTAR_MARKET_MAX; tradingDay via isTradingDay; numeric fields finite with int / nonnegative / positive per spec.
- update checks VAL <= POC <= VAH on stored+patch merged values (only when all three set) -> BAD_REQUEST; a failed write whose merged pair belongs to another record maps to CONFLICT (linkTrades style), otherwise rethrows; unknown id -> NOT_FOUND.
- addChartImage requires an ltar_record image of this record (BAD_REQUEST otherwise, per spec, unlike journal's NOT_FOUND) and enforces SLOT_IMAGE_MAX.
- getLtarRecordRow doubles as the spec's getLtarRecord.
- server/ltar.test.ts: 36 router tests with vi.mock('./db').

format, check and test (50 files, 669 tests) pass.
<!-- SECTION:FINAL_SUMMARY:END -->
