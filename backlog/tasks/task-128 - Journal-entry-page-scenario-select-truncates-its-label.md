---
id: TASK-128
title: 'Journal entry page: scenario select truncates its label'
status: Done
assignee:
  - '@myself'
created_date: '2026-12-03 06:45'
updated_date: '2026-12-03 06:52'
labels:
  - ready-for-agent
dependencies: []
references:
  - backlog/docs/doc-8 - Trade-journal-spec.md
ordinal: 128000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
On the entry before page (task-126) the scenario select sits in one half of the 2x2 grid, so the selected label '<letter> · <name> · <side> <timeframe>' is clipped at ~1080px viewport width (e.g. 'b · Fade · short 1H' shows as '… short 1'). The open option list and the reviewed read-only text are not affected. Fix within ExecutedPlanSelects (client/src/components/journal/ExecutedPlan.tsx) without changing the spec'd option format unless agreed.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The selected scenario label is fully readable at 1080px viewport width with the app sidebar open
- [x] #2 Option labels keep the spec format '<letter> · <name> · <side> <timeframe>' unless the change is agreed first
- [x] #3 2x2 grid order (executed plan, scenario / setups, emotion) and the reviewed read-only layout are unchanged
- [x] #4 Verified in the running app on a temp DB; devbox run -- npm run format and npm run check pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Cause: each grid cell is ~150px at 1080px viewport with the sidebar open, and scenario names run to SCENARIO_NAME_MAX (80), so no single-line select can fit; the selected label must wrap.
2. Small local WrappingSelect in ExecutedPlan.tsx: a relative wrapper showing the selected label as wrapping text styled like SELECT_CLASS (underline, focus-within border), with the native select stretched over it at opacity 0. Keeps native select behaviour, keyboard and option format.
3. Use it for the scenario select and the plan select (the plan label '<day hh:mm> · closed' clips too).
4. Verify on a temp DB at 1080px with a long scenario name, keyboard focus visible; format touched files, check.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
client/src/components/journal/ExecutedPlan.tsx: new local WrappingSelect renders the selected label as wrapping text styled like SELECT_CLASS (mist underline, ink on focus-within, transparent when disabled) with the native select stretched over it at opacity 0. Used for both the plan and scenario selects (the plan label '<day hh:mm> · closed' clipped too). Option format, grid order and the reviewed read-only text are unchanged.
Verified on a temp DB at 1080px viewport with the sidebar open: 153px cells, an 80-char scenario label wraps to 6 lines with no overflow, '· closed' wraps to 2, select covers the label box, focus turns the underline ink, selecting still saves. format and check pass.
<!-- SECTION:FINAL_SUMMARY:END -->
