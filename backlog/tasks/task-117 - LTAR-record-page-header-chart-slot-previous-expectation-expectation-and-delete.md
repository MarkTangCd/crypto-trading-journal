---
id: TASK-117
title: >-
  LTAR record page: header, chart slot, previous expectation, expectation and
  delete
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:54'
updated_date: '2026-12-01 14:17'
labels:
  - ready-for-agent
dependencies:
  - TASK-116
references:
  - backlog/docs/doc-10 - Plugin-marketplace-and-LTAR-spec.md
ordinal: 117000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-10, sections Client and UI /ltar/:id (top, chart slot, previous-expectation strip, 预期结果 block); Locked decisions 10-14.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 RichTextEditor gains allowImages (default true; false drops Image and FileHandler); existing callers unchanged
- [x] #2 components/ltar/Segmented.tsx: square, ink border, selected = ink fill, role=radiogroup, clicking the selected segment yields null
- [x] #3 Header: '← ltar', market and trading day editable (save on blur), saved hh:mm; CONFLICT -> toast.error '<MARKET> <day> 已有记录' and the field reverts
- [x] #4 Chart slot via journal ImageSlot with ltar.addChartImage/removeChartImage; previous-expectation strip with day link, read-only text and verdict control writing onto the previous record (invalidates both gets and list); 'no earlier <market> record to verify' when none
- [x] #5 预期结果 block: expectation rich text (no images, autosave without invalidating get), own verdict control, delete with confirm '删除 <MARKET> <day> 的记录及其截图，无法恢复。' then navigate to /ltar
- [x] #6 Verified on the :3100 temp-DB dev server against prototype variant A (branch prototype/ltar-ui, VariantA.tsx); explicit loading/empty states; failures toast.error, no success toasts
- [x] #7 devbox run -- npm run format, npm run check and npm run test pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. RichTextEditor: allowImages?: boolean (default true); false leaves out Image and FileHandler. Existing callers untouched.
2. components/ltar/Segmented.tsx: generic <T extends string> { value, options, labels, onChange(T|null), ariaLabel }; role=radiogroup with role=radio/aria-checked buttons; square 1px ink border, selected ink fill + paper text, others muted with hover; clicking the selected one -> onChange(null).
3. components/ltar/useLtarUpdate.ts: update mutation (onSuccess: saved mark, invalidate ltar.get for the record and ltar.list) and autosave mutation (saved mark only); toast.error on failure.
4. components/ltar/RecordHeader.tsx: '← ltar', market input (text-heading, uppercased as typed, maxLength LTAR_MARKET_MAX) and date input, both drafts saved on blur when changed/valid; CONFLICT -> toast.error('<MARKET> <day> 已有记录') and the draft reverts; 'saved hh:mm' (utc8, savedAt ?? updatedAt) on the right.
5. components/ltar/PreviousExpectation.tsx: 'previous expectation · <day link>', read-only richTextPlainText (muted '（那天没有写预期）' when empty), Segmented verdict -> ltar.update on previous.id, invalidates both gets + list; 'no earlier <market> record to verify' when previous is null.
6. components/ltar/Block.tsx: '<中文> <en>' heading over a 1px ink rule (task-118 reuses it). components/ltar/ExpectationBlock.tsx: 预期结果 expectation rich text (allowImages=false, owner ltar_record, autosave, empty -> null), 'verdict on this expectation' Segmented, 'delete record' + AlertDialog '删除 <MARKET> <day> 的记录及其截图，无法恢复。' -> ltar.delete, navigate /ltar, no toast.
7. pages/LtarRecord.tsx: ltar.get; spinner while loading; 'ltar record not found' + back link; layout per VariantA: header + ImageSlot (ltar.addChartImage/removeChartImage, owner ltar_record), previous strip between rules, (task-118 ledgers go here), expectation block. Key the page by id so drafts/editors reset when navigating to the previous record.
8. Verify on :3100 temp DB with Playwright (system Chrome) against VariantA: market/day edit + CONFLICT revert, chart upload/remove, previous strip verdict writes onto previous (list shows it), toggle-off, expectation autosave + reload, delete confirm -> /ltar, not found, narrow width.
9. format (changed files), check, test; commit.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
LTAR record page: header, chart slot, previous expectation, expectation and delete.

- RichTextEditor: allowImages (default true); false leaves out Image and FileHandler. Existing callers unchanged.
- components/ltar/Segmented.tsx: generic radiogroup (role=radio, aria-checked), square 1px ink border, selected ink fill; clicking the selected segment -> null. Reused by task-118.
- components/ltar/useLtarUpdate.ts: update (saved mark + invalidate ltar.get for the record and ltar.list) and autosave (saved mark only).
- components/ltar/RecordHeader.tsx: '← ltar', saved hh:mm (UTC+8), market (uppercased, maxLength) and trading day drafts saved on blur/Enter; CONFLICT -> toast.error '<MARKET> <day> 已有记录' and the draft reverts; also invalidates ltar.markets.
- components/ltar/PreviousExpectation.tsx: day link, read-only plain-text expectation ('（那天没有写预期）' muted when empty), verdict writes onto the previous record and invalidates both gets + list; 'no earlier <market> record to verify'.
- components/ltar/Block.tsx (heading over ink rule) and ExpectationBlock.tsx: expectation rich text (no images, autosave, empty -> null), own verdict, delete record with confirm '删除 <MARKET> <day> 的记录及其截图，无法恢复。' -> /ltar, no toast.
- pages/LtarRecord.tsx: spinner, 'ltar record not found' + back link, page keyed by record id; header + journal ImageSlot over ltar.addChartImage/removeChartImage, previous strip, expectation block. The intent/performance ledgers slot in between in task-118.

Verified on the :3100 temp-DB dev server with Playwright (system Chrome) against VariantA: no-previous line for NQ; strip shows 11-30, falls back to 11-27 after it is deleted; verdict on previous saved, toggled off to null, re-set; own verdict saved; expectation autosaves and survives reload; market typed uppercase, rename to an existing pair toasts 'NQ 2026-12-01 已有记录' and reverts, rename to CL and day change saved; chart upload then remove; delete dialog text, lands on /ltar with no toast; not-found state; 400px has no page-level horizontal scroll; no page errors. check and test (50 files, 669 tests) pass; changed files formatted.
<!-- SECTION:FINAL_SUMMARY:END -->
