---
id: TASK-126
title: 'Journal entry page: executed plan and scenario'
status: To Do
assignee: []
created_date: '2026-12-03 06:01'
updated_date: '2026-12-03 06:02'
labels:
  - ready-for-agent
dependencies:
  - TASK-125
references:
  - backlog/docs/doc-8 - Trade-journal-spec.md
ordinal: 126000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec doc-8, Amendment → Client (entry before and after pages). Read DESIGN.md and PRODUCT.md first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Before page 2x2 grid: executed plan / scenario selects above setups / emotion, labels and ordering per spec, save on change, scenario cleared on plan change and disabled without a plan
- [ ] #2 '→ open plan' link and ink mismatch line under the selects; reviewed entry shows read-only text with the link
- [ ] #3 After page outcome line under the actual r formula for all four cases in the spec
- [ ] #4 Verified in the running app on a temp DB; devbox run -- npm run format and npm run check pass
<!-- AC:END -->
