---
id: TASK-105
title: 'Plugin marketplace: enabled-state storage and disabled behaviour'
status: To Do
assignee: []
created_date: '2026-12-01 13:20'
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
