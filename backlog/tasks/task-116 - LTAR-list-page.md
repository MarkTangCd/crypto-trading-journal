---
id: TASK-116
title: LTAR list page
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:54'
updated_date: '2026-12-01 14:14'
labels:
  - ready-for-agent
dependencies:
  - TASK-115
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 116000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, section UI /ltar; Locked decision 16.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Routes /ltar and /ltar/:id (lazy) registered in App.tsx inside PluginGate ltar; LtarRecord may be a stub until the next task
- [x] #2 client/src/pages/Ltar.tsx: title, fulfilment-rate hero following the filter ('—' when none verified) with 'fulfilled · x of n verified'
- [x] #3 Create row: uppercased market with ltar.markets datalist defaulting to the first market, date input defaulting to today UTC+8, 'new record ->'; existed -> neutral toast '已有 <MARKET> <day> 的记录'; navigates to /ltar/:id either way
- [x] #4 Filter row: all + market toggles, debounced keyword search; table trading day (link) · market · overall intent · va position · verdict ('未验证' muted) newest first, tabular numerals; explicit empty states for no records and no match
- [x] #5 Verified on the :3100 temp-DB dev server against prototype variant A (branch prototype/ltar-ui, VariantA.tsx); explicit loading/empty states; failures toast.error, no success toasts
- [x] #6 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. App.tsx: /ltar (Ltar page) and /ltar/:id (React.lazy LtarRecord stub, Suspense) both inside PluginGate ltar; client/src/pages/LtarRecord.tsx is a stub ('ltar record' title + back link) for task-117.
2. client/src/components/ltar/CreateRow.tsx: market input uppercased as typed with datalist from ltar.markets, default = first market once loaded; date input default utc8DayKey(Date.now()); 'new record ->' -> ltar.create; existed -> neutral toast '已有 <MARKET> <day> 的记录'; navigate to /ltar/:id either way; invalidate ltar.list/ltar.markets; failure toast.error.
3. client/src/pages/Ltar.tsx (replaces placeholder): header with title + fulfilment hero (round(fulfilled/verified*100)%, '—' when 0 verified, 'fulfilled · x of n verified') from list summary; CreateRow; filter row: 'all' + ltar.markets toggles (underlined when active), keyword input debounced 300 ms; table trading day (link) · market (lowercase, medium) · overall intent · va position · verdict ('未验证' muted), labels from shared/ltar, tabular-nums. Loading -> spinner (keep previous data while the filter changes); empty: no records at all vs nothing matches this filter.
4. Verify on :3100 temp DB with Playwright (system Chrome) against VariantA: create, existed toast, filter, search, rate, empty states, narrow width.
5. format (changed files), check, test; commit.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
LTAR list page.

- App.tsx: /ltar and lazy /ltar/:id, both inside PluginGate ltar; client/src/pages/LtarRecord.tsx is a stub (back link + title) for task-117.
- client/src/components/ltar/CreateRow.tsx: market uppercased as typed, datalist from ltar.markets, defaults to the latest market until typed; date defaults to utc8DayKey(now); 'new record ->' calls ltar.create, existed -> neutral toast '已有 <MARKET> <day> 的记录', navigates to /ltar/:id either way; new records invalidate ltar.list / ltar.markets; failure toast.error.
- client/src/pages/Ltar.tsx: title + fulfilment hero (rounded %, '—' with nothing verified, 'fulfilled · x of n verified') from the filtered summary; 'all' + market toggles in ltar.markets order; keyword search debounced 300 ms; table trading day (link) · market · overall intent · va position · verdict ('未验证' muted), tabular nums, nowrap with its own horizontal scroll on narrow screens; spinner on first load, previous data kept while the filter changes; empty states 'no records yet…' and 'nothing matches this filter.'

Verified on the :3100 temp-DB dev server with Playwright (system Chrome) against VariantA: empty state and '—' hero; create via UI (ES typed lowercase, default day today UTC+8) navigates to the record; seeded rows list newest first with labels; hero 50% / 1 of 2, nq filter 0% / 0 of 1, search 'GAP' finds the expectation and hero follows; existed toast for NQ 2026-11-30; no-match state; /ltar/:id gated when disabled; 400px has no page-level horizontal scroll; no page errors. check and test (50 files, 669 tests) pass; changed files formatted.
<!-- SECTION:FINAL_SUMMARY:END -->
