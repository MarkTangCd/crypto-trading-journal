---
id: TASK-115
title: 'Plugin marketplace page, nav and plugin gate'
status: To Do
assignee: []
created_date: '2026-12-01 13:54'
labels:
  - ready-for-agent
dependencies:
  - TASK-114
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 115000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, sections Client (plugin state, nav, gate) and UI /plugins; Locked decisions 1-3.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 usePlugins hook over plugin.state; DashboardLayout shows Plugins between Tools and Settings and each enabled plugin after Journal, nothing flashing in while loading
- [ ] #2 client/src/pages/Plugins.tsx at /plugins renders one row per PLUGINS entry with name, full name, blurb, square ink switch (role=switch, on/off), 'open ->' when on, 'n records kept' when off; toggle saves instantly, invalidates plugin.state, reverts with toast.error on failure
- [ ] #3 PluginGate: loading -> centered spinner, disabled -> toast 'LTAR 未启用' and redirect to /plugins, enabled -> children (exercised with a temporary placeholder or the /ltar route of the next task)
- [ ] #4 Verified on the :3100 temp-DB dev server against prototype variant A (branch prototype/ltar-ui, VariantA.tsx); explicit loading/empty states; failures toast.error, no success toasts
- [ ] #5 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->
