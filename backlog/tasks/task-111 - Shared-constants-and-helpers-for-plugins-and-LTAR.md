---
id: TASK-111
title: Shared constants and helpers for plugins and LTAR
status: To Do
assignee: []
created_date: '2026-12-01 13:53'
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
- [ ] #1 shared/plugins.ts exports PLUGINS, PluginId and PLUGIN_IDS exactly as the spec, no React/lucide import
- [ ] #2 shared/ltar.ts exports LTAR_MARKET_MAX, TRADING_DAY_RE, the seven enum tuples with derived types, Chinese label maps, normalizeMarket, isTradingDay (rejects 2026-02-30) and suggestOverallIntent returning { suggestion, buyer, seller } per decision 15
- [ ] #3 shared/richText.ts exports richTextPlainText(doc | null)
- [ ] #4 server/ltar.shared.test.ts covers the suggestion table (2:0, 3:1 higher; 0:2 lower; 2:1, 1:1, 1:0 neutral; none/unset null), isTradingDay, normalizeMarket, richTextPlainText
- [ ] #5 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->
