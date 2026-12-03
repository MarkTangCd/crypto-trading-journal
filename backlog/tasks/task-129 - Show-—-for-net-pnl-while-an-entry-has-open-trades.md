---
id: TASK-129
title: Show — for net pnl while an entry has open trades
status: Done
assignee:
  - '@myself'
created_date: '2026-12-03 06:56'
updated_date: '2026-12-03 07:06'
labels:
  - ready-for-agent
dependencies: []
references:
  - backlog/docs/doc-8 - Trade-journal-spec.md
ordinal: 129000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
An entry with an open linked trade shows a net pnl of +$0.00 (or a partial realized sum) on the journal list and on the plan page 'executed by' rows, which reads like a result. Decided 2026-12-03: while openTradeCount > 0 the net pnl cell shows '—' in ink (no win/loss hue), matching actual r. Client display only: server netPnlUsd stays Σ realizedPnlUsd (doc-8) and actualR is unchanged. The entry page after line ('net … · n of m trades still open') is out of scope and stays as is.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 client/src/pages/Journal.tsx net pnl column shows '—' in ink when openTradeCount > 0, the toned value otherwise
- [x] #2 client/src/components/plans/PlanExecutedBy.tsx net pnl shows '—' in ink when openTradeCount > 0, the toned value otherwise
- [x] #3 Entry page after line, server netPnlUsd, actualR and their tests unchanged
- [x] #4 doc-8 notes the display rule next to the netPnlUsd derivation
- [x] #5 Verified in the running app on a temp DB (fully open, partly open and closed entries); devbox run -- npm run format and npm run check pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Journal.tsx: net pnl cell renders '—' (ink) when entry.openTradeCount > 0, else <Pnl>.
2. PlanExecutedBy.tsx: same rule for execution.openTradeCount.
3. doc-8: one line under the netPnlUsd derivation: list and plan executed-by rows show '—' while openTradeCount > 0 (task-129); entry page after line unchanged. Edit via backlog document_update (MCP) rather than by hand.
4. Verify on a temp DB: fully open, partly open (2 trades, 1 open), closed entries on /journal and the plan page; format touched files, check.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
client/src/pages/Journal.tsx and client/src/components/plans/PlanExecutedBy.tsx: the net pnl cell shows '—' in ink while openTradeCount > 0, the toned value otherwise. Server netPnlUsd, actualR, tests and the entry page net line unchanged.
doc-8: display rule noted under the netPnlUsd derivation (edited the file directly like the earlier amendment commit; document_update would have rewritten the whole doc).
Verified on a temp DB: fully open and partly open (1 of 2) entries show '—' on /journal and the plan executed-by rows, the closed entry shows toned -$7.50; the entry page still reads 'net -$4.20 · 1 of 2 trades still open'. format and check pass.
<!-- SECTION:FINAL_SUMMARY:END -->
