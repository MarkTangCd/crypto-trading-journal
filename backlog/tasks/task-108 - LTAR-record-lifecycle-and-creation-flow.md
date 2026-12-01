---
id: TASK-108
title: LTAR record lifecycle and creation flow
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:20'
updated_date: '2026-12-01 13:37'
labels:
  - 'wayfinder:grilling'
dependencies:
  - TASK-106
references:
  - backlog/docs/doc-9 - Plugin-marketplace-and-LTAR-map.md
ordinal: 108000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Question

How is an LTAR record created, edited and removed?

- Creation: from `/ltar`, what the trader supplies up front (market, trading day) — prefill market from the latest record? create-then-jump to `/ltar/:id` like Plans/Journal?
- Collision on `(market, tradingDay)` at create or when editing either field: open the existing record, or reject with a message?
- Any finished/locked state, or always editable (leaning: always editable, no state)?
- Save model: autosave rich text, save-on-change structured fields (Plans/Journal pattern)?
- Delete: confirmation, image cascade; effect on the newer record's 'previous expectation' strip.
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Resolved with the trader (grilling, 2026-12-01):

1. Creation (copies the Plans flow): `/ltar` top row = market input with a datalist of markets used (most recent first), defaulting to the latest record's market; trading-day date picker defaulting to today UTC+8; create button. Create inserts the row and jumps to `/ltar/:id` for in-place editing. If (market, tradingDay) already exists, no error: return the existing id, jump there and show a neutral toast '已有 <MARKET> <YYYY-MM-DD> 的记录'.
2. Editing market/tradingDay on the detail page into an existing pair: server throws TRPCError CONFLICT; client toast.error '<MARKET> <day> 已有记录' and the field reverts. No merge, no jump. Uniqueness enforced by a unique index (userId, market, tradingDay), no extra app-side pre-check. The 'previous expectation' strip is computed on read so it follows the new values automatically.
3. Lifecycle: no state at all — always editable, no finished/locked flag. Saving copies Plans/Journal: rich text autosaves ~1 s after the last keystroke; enum controls save on change, numeric inputs on blur; quiet 'saved hh:mm', no success toast, toast.error on failure. Images: `images` owner kind `ltar_record`, reuse `ImageSlot` paste; placement still fog → prototype.
4. Delete: footer action (PlanFooter style) with confirmation naming market + day and stating images go too, irreversible. Deletes the record and its images in one transaction (app-level cascade, no FK). Its verdict goes with it; the next record's 'previous expectation' falls back to the next earlier record on read. Navigates back to `/ltar`, no success toast. No soft delete.
<!-- SECTION:FINAL_SUMMARY:END -->
