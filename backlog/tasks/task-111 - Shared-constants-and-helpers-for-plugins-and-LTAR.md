---
id: TASK-111
title: Shared constants and helpers for plugins and LTAR
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:53'
updated_date: '2026-12-01 13:57'
labels:
  - ready-for-agent
dependencies: []
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 111000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, section Shared constants and helpers (and Locked decisions 5, 6, 15). Additive: no consumers yet.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 shared/plugins.ts exports PLUGINS, PluginId and PLUGIN_IDS exactly as the spec, no React/lucide import
- [x] #2 shared/ltar.ts exports LTAR_MARKET_MAX, TRADING_DAY_RE, the seven enum tuples with derived types, Chinese label maps, normalizeMarket, isTradingDay (rejects 2026-02-30) and suggestOverallIntent returning { suggestion, buyer, seller } per decision 15
- [x] #3 shared/richText.ts exports richTextPlainText(doc | null)
- [x] #4 server/ltar.shared.test.ts covers the suggestion table (2:0, 3:1 higher; 0:2 lower; 2:1, 1:1, 1:0 neutral; none/unset null), isTradingDay, normalizeMarket, richTextPlainText
- [x] #5 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. shared/plugins.ts (new): PLUGINS as const (ltar entry verbatim from doc-10), PluginId, PLUGIN_IDS.
2. shared/ltar.ts (new): LTAR_MARKET_MAX, TRADING_DAY_RE, INTENT_SIDES / OVERALL_INTENTS / VOLUME_TRENDS / VA_POSITIONS / VA_WIDTHS / EXPECTATION_VERDICTS + derived types; Chinese label maps (Record<Type, string>); normalizeMarket; isTradingDay (regex + Date.UTC round-trip); suggestOverallIntent(items) -> { suggestion, buyer, seller }.
3. shared/richText.ts: richTextPlainText(doc | null) — text nodes joined with spaces, '' for null.
4. Tests: shared/ltar.test.ts (suggestion table, isTradingDay, normalizeMarket) and richTextPlainText cases appended to shared/richText.test.ts — deviates from AC #4's server/ltar.shared.test.ts because shared tests already live next to their modules in shared/ (vitest includes shared/**/*.test.ts).
5. format, check, test.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Shared constants and helpers for plugins and LTAR (spec doc-10).

- shared/plugins.ts: PLUGINS (ltar entry verbatim from the spec), PluginId, PLUGIN_IDS.
- shared/ltar.ts: LTAR_MARKET_MAX = 40, TRADING_DAY_RE, the six enum tuples with derived types and Chinese label maps, normalizeMarket, isTradingDay (regex + Date.UTC round-trip), IntentItems type and suggestOverallIntent -> { suggestion, buyer, seller }.
- shared/richText.ts: richTextPlainText(doc | null), text nodes joined with spaces.
- Deviation from AC #4: tests live in shared/ltar.test.ts and shared/richText.test.ts (existing convention, vitest includes shared/**/*.test.ts) instead of server/ltar.shared.test.ts.
- check passes; full suite 625 tests pass.
<!-- SECTION:FINAL_SUMMARY:END -->
