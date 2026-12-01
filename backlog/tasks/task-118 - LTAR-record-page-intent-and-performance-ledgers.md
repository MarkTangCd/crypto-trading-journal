---
id: TASK-118
title: 'LTAR record page: intent and performance ledgers'
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:54'
updated_date: '2026-12-01 14:25'
labels:
  - ready-for-agent
dependencies:
  - TASK-117
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 118000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, section UI /ltar/:id (意愿方向 and 方向性表现 blocks); Locked decisions 8-10, 15.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 意愿方向: four ledger rows (label · 买方/卖方/无 · figure); rotation factor integer input preselects buyer (>0) / seller (<0) when the side is unset, saved together
- [x] #2 Double-rule sum line then 整体意愿方向: 高/低/中性 control, suggestion line '建议 X · 买 b / 卖 s' (click adopts), '≠ 建议' in neutral ink when differing, 'no suggestion · mark an intent item first' when null, overall intent at display scale ('—' muted when null); intent comment rich text
- [x] #3 方向性表现: two volume rows (trend + figure), 价值区间定位 5-state, VAH/POC/VAL inline with '需满足 VAL ≤ POC ≤ VAH' in loss colour and no save when out of order, 价值区间宽度 3-state, performance comment
- [x] #4 Enum controls save on change, numbers on blur; narrow screens stack each row into one column; components each under 200 lines
- [x] #5 Verified on the :3100 temp-DB dev server against prototype variant A (branch prototype/ltar-ui, VariantA.tsx); explicit loading/empty states; failures toast.error, no success toasts
- [x] #6 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. components/ltar/Ledger.tsx: LedgerRow (label zh + en · controls · figure; grid 13rem/1fr/7rem, max-md one column) and CommentRow (label · body), per VariantA.
2. components/ltar/NumField.tsx: numeric input, draft while typing, onSave on blur/Enter; empty -> null; rejects non-finite / non-integer / out-of-range (kind: integer | nonnegative | positive) with toast.error and reverts; no request when unchanged.
3. components/ltar/IntentBlock.tsx: 意愿方向 intent — four LedgerRows (震荡因子 rotation factor, 区间延伸 range extension, 影线 tails, 买方/卖方复合交易日 composite day) with 买方/卖方/无 Segmented; rotation factor figure = integer NumField '( )', preselecting buyer (>0) / seller (<0) when the side is null, sent in one update. Double ink rule, then 整体意愿方向: Segmented 高/低/中性, suggestion line from suggestOverallIntent ('建议 X · 买 b / 卖 s', click adopts; '≠ 建议' in foreground when differing; 'no suggestion · mark an intent item first' when null), overall intent at text-display on the right ('—' muted when null). Then 评论 · intent comment RichTextEditor (allowImages=false, autosave, empty -> null).
4. components/ltar/PerformanceBlock.tsx: 方向性表现 performance — 成交量·当日 / 成交量·竞价平均 (较高/较低/不变 + nonnegative NumField figure), 价值区间定位 5-state, VaPrices row, 价值区间宽度 3-state, 评论 · performance comment.
5. components/ltar/VaPrices.tsx: VAH / POC / VAL inline positive NumFields; checks VAL ≤ POC ≤ VAH on the merged values before saving; out of order -> keeps the draft, shows '需满足 VAL ≤ POC ≤ VAH' in status-loss, sends nothing.
6. pages/LtarRecord.tsx: mount IntentBlock and PerformanceBlock between the previous strip and ExpectationBlock. Enums via useLtarUpdate.update (save on change), comments via autosave.
7. Verify on the :3100 temp-DB dev server with Playwright against VariantA (rows, preselect, suggestion/adopt/≠, toggle-off, VA order block, comment autosave + reload, 400px stacking, no page errors).
8. format changed files, check, test; commit.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
LTAR record page: intent and performance ledgers.

- components/ltar/Ledger.tsx: LedgerRow (label zh + en · controls · figure; one column below md) and CommentRow, per VariantA.
- components/ltar/NumField.tsx: numeric input saving on blur/Enter, empty -> null; integer / nonnegative / positive checks toast.error and revert; unchanged sends nothing; the draft stays until the save settles and the record is refetched.
- components/ltar/IntentBlock.tsx: four 买方/卖方/无 rows; rotation factor integer '( )' preselects buyer (>0) / seller (<0) when the side is unset, sent in one update. Double ink rule, then 整体意愿方向: 高/低/中性, suggestion line '建议 X · 买 b / 卖 s' (click adopts), '≠ 建议' in ink when differing, 'no suggestion · mark an intent item first' when null; overall intent at text-display ('—' when null). Intent comment rich text (no images, autosave, empty -> null).
- components/ltar/PerformanceBlock.tsx: day / auction-average volume rows (较高/较低/不变 + ≥ 0 figure), 价值区间定位 5-state, VaPrices, 价值区间宽度 3-state, performance comment.
- components/ltar/VaPrices.tsx: VAH / POC / VAL checked on drafts merged with stored values; out of order keeps the drafts, shows '需满足 VAL ≤ POC ≤ VAH' in status-loss and sends nothing; fixing one field sends the whole changed set.
- useLtarUpdate: update's onSuccess returns the invalidations so mutateAsync resolves after the refetch (no flash of the old value in number fields).
- pages/LtarRecord.tsx: blocks mounted between the previous strip and the expectation block.

Verified on the :3100 temp-DB dev server with Playwright (system Chrome) against VariantA: rotation -3 preselects seller, later +5 keeps the side; suggestion 建议 低 · 买 0 / 卖 3, adopt sets 低, choosing 高 shows ≠ 建议, toggle-off clears to null and the hero shows —; -1 volume toasts and is not sent; VA 100/120/90 blocked with the rule and no request, vah 130 then saves vah+val; enums saved; both comments autosave and survive reload; 400px stacks rows with no horizontal scroll; no page errors. Found and fixed during verification: cn() dropped text-display next to a colour (now a template string, as elsewhere). format, check and test (50 files, 669 tests) pass.
<!-- SECTION:FINAL_SUMMARY:END -->
