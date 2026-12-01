---
id: TASK-105
title: 'Plugin marketplace: enabled-state storage and disabled behaviour'
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:20'
updated_date: '2026-12-01 13:26'
labels:
  - 'wayfinder:grilling'
dependencies: []
references:
  - backlog/docs/doc-9 - Plugin-marketplace-and-LTAR-map.md
ordinal: 105000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Question

Plugins are built-in feature toggles; disabling hides, keeps data (decided on the map). How is that wired?

- Where enabled state lives: a new `plugin_settings` table / JSON enabled-ids column (precedent: `agent_settings.enabledSkillIds`), or elsewhere.
- Where the plugin catalogue (id, name, blurb) is defined — e.g. a constant in `shared/`.
- Where the marketplace lives: its own `/plugins` page + nav item, or a section of Settings.
- What a direct visit to a disabled plugin's route does (redirect to the marketplace vs 404), and whether its tRPC procedures stay callable.
- Default state of LTAR on first run (off?).
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Resolved with the trader (grilling, 2026-12-01):

1. Storage: new table `plugin_settings`, one row per user (userId PK), `enabledPluginIds` JSON string[] default '[]', updatedAt — mirrors `agent_settings.enabledSkillIds` and its upsert in server/db.ts. Ids validated server-side with a zod enum of PluginId. Not added to agent_settings (unrelated concern); no per-plugin rows (no use for enabledAt).
2. Catalogue: `shared/plugins.ts` exports `PLUGINS` as const, each { id, name, fullName, blurb, path }; first entry id 'ltar', name 'LTAR', fullName '长期活动记录 · Long-term activity record', path '/ltar'; `PluginId` type derived from it. No version/author/category. Nav icons mapped client-side by id (shared/ must not import lucide). Copy may be tuned in the prototype.
3. Marketplace: its own page `/plugins`, nav item 'Plugins' between Tools and Settings; one row per plugin with name, full name, blurb, on/off switch. Enabled plugins add a nav item after Journal, before Pre-Trade (order may be tuned in the prototype).
4. Disabled behaviour: client routes of a disabled plugin redirect to `/plugins` with a toast 'LTAR 未启用'; while enabled state is loading show a spinner, never flash-redirect. Server: plugin tRPC procedures are NOT gated — enabled state controls UI visibility only (spec must state this).
5. Default & toggling: every plugin off on first run (missing row = empty list). Toggle saves immediately, no confirm dialog; on success invalidate the enabled-state query so nav updates, no success toast; on failure toast.error and the switch reverts.
<!-- SECTION:FINAL_SUMMARY:END -->
