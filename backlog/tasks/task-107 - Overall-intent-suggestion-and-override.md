---
id: TASK-107
title: Overall intent suggestion and override
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:20'
updated_date: '2026-12-01 13:33'
labels:
  - 'wayfinder:grilling'
dependencies:
  - TASK-106
references:
  - backlog/docs/doc-9 - Plugin-marketplace-and-LTAR-map.md
ordinal: 107000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Question

How is the suggested overall intent (高 / 低 / 中性) derived from the four intent items, and how does manual override behave?

- The rule: simple count of 买方 vs 卖方, a margin threshold for 中性, weighting, what 'all 无' yields.
- Display: suggestion shown next to the chosen value; what marks an override.
- If the trader overrides and later changes an item, does the stored value stay (override sticks) or follow the new suggestion?
- Whether the suggestion is computed on read (shared helper) or stored.
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Resolved with the trader (grilling, 2026-12-01):

1. Rule: over the four intent items (rotation factor, range extension, tails, composite day; equal weight; rotationFactorValue ignored, only its tri-state counts) let b = items set to buyer, s = items set to seller (none/unset not counted). b − s ≥ 2 → higher (高); s − b ≥ 2 → lower (低); otherwise if b + s > 0 → neutral (中性); b + s = 0 → no suggestion (null). E.g. 2:0, 3:1 → 高; 2:1, 1:1, 1:0 → 中性.
2. Relation to the stored value: suggestion is a hint only. Pure helper `suggestOverallIntent(items)` in `shared/ltar.ts`, shared by client and server, never stored. `overallIntent` starts null and is set only by the trader (clicking the suggestion adopts it, or pick any of 高/低/中性). Later item changes never alter the stored value; only the suggestion updates live. No override flag — 'overridden' is derived on read: overallIntent set AND ≠ current suggestion.
3. Display: record page shows the 高/低/中性 segmented control with 'suggestion: 高 · 买 3 / 卖 1' beside it, plus a neutral '≠' mark (no warning colour) when the choice differs from the suggestion; nothing shown when there is no suggestion. Clicking the selected segment again clears it to null — this toggle-off rule applies to every LTAR enum control. List page shows only the chosen value ('—' when null), no suggestion or ≠. Visual details deferred to the prototype.
<!-- SECTION:FINAL_SUMMARY:END -->
