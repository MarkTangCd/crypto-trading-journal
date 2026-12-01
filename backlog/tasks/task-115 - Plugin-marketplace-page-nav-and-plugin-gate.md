---
id: TASK-115
title: 'Plugin marketplace page, nav and plugin gate'
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:54'
updated_date: '2026-12-01 14:11'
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
- [x] #1 usePlugins hook over plugin.state; DashboardLayout shows Plugins between Tools and Settings and each enabled plugin after Journal, nothing flashing in while loading
- [x] #2 client/src/pages/Plugins.tsx at /plugins renders one row per PLUGINS entry with name, full name, blurb, square ink switch (role=switch, on/off), 'open ->' when on, 'n records kept' when off; toggle saves instantly, invalidates plugin.state, reverts with toast.error on failure
- [x] #3 PluginGate: loading -> centered spinner, disabled -> toast 'LTAR 未启用' and redirect to /plugins, enabled -> children (exercised with a temporary placeholder or the /ltar route of the next task)
- [x] #4 Verified on the :3100 temp-DB dev server against prototype variant A (branch prototype/ltar-ui, VariantA.tsx); explicit loading/empty states; failures toast.error, no success toasts
- [x] #5 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. client/src/hooks/usePlugins.ts: trpc.plugin.state.useQuery() -> { isLoading, isEnabled(id), state }.
2. DashboardLayout: Plugins (/plugins, lucide Blocks) between Tools and Settings; each enabled plugin (catalogue order) inserted after Journal, icon mapped by id (LTAR: NotebookTabs). While loading the list is empty, so nothing flashes in.
3. client/src/pages/Plugins.tsx per prototype PluginsPage: title/sub-line, one row per PLUGINS entry, square ink switch (role=switch, on/off), blurb, 'open ->' when on, 'n records kept' when off. Loading -> centered spinner. Toggle: plugin.setEnabled with optimistic setData on plugin.state, revert + toast.error on failure, invalidate plugin.state on settle; no success toast.
4. client/src/components/PluginGate.tsx: loading -> centered spinner; disabled -> toast('<name> 未启用') once + setLocation('/plugins'); enabled -> children.
5. App.tsx: /plugins route; /ltar wrapped in PluginGate pluginId='ltar' with a minimal placeholder page client/src/pages/Ltar.tsx (title only), replaced by task-116.
6. Verify on :3100 temp-DB dev server with Playwright against VariantA: switch on/off, nav item appears/disappears, /ltar gate redirect + toast when off, records-kept line, narrow width.
7. format (changed files only), check, test; commit.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Plugin marketplace, nav and gate.

- client/src/hooks/usePlugins.ts over plugin.state -> { isLoading, isEnabled, state }.
- DashboardLayout: Plugins (Blocks icon) between Tools and Settings; enabled plugins after Journal in catalogue order, icon by id (LTAR: NotebookTabs); nothing shown while loading.
- client/src/pages/Plugins.tsx at /plugins per prototype: square ink switch (role=switch, on/off), name, full name, blurb, 'open ->' / 'n records kept'. Optimistic setData on plugin.state, revert + toast.error on failure, invalidate on settle; spinner while loading; no success toast.
- client/src/components/PluginGate.tsx: spinner while loading, disabled -> toast '<name> 未启用' + redirect to /plugins, enabled -> children.
- /ltar mounted behind PluginGate with a placeholder client/src/pages/Ltar.tsx (title only) for task-116 to replace.

Verified on the :3100 temp-DB dev server with Playwright (system Chrome): /ltar redirects with 'LTAR 未启用' while off; 0 records kept; switching on adds LTAR after Journal and 'open ->' reaches /ltar; state persists on reload; an aborted setEnabled reverts the switch with toast.error; switching off removes the nav item; 400px layout stacks cleanly; no page errors. format (changed files), check and test (50 files, 669 tests) pass.
<!-- SECTION:FINAL_SUMMARY:END -->
