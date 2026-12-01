---
id: TASK-110
title: >-
  Write the Plugin marketplace and LTAR spec and break it into implementation
  tasks
status: Done
assignee:
  - '@myself'
created_date: '2026-12-01 13:20'
updated_date: '2026-12-01 13:54'
labels:
  - 'wayfinder:task'
dependencies:
  - TASK-105
  - TASK-106
  - TASK-107
  - TASK-108
  - TASK-109
references:
  - backlog/docs/doc-9 - Plugin-marketplace-and-LTAR-map.md
ordinal: 110000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Question

Consolidate every decision on the map into a locked **Plugin marketplace and LTAR spec** Backlog doc (data model, procedures, pages, GLOSSARY additions, the trading-day string exception), then create the ordered implementation tasks with acceptance criteria and dependencies for build sessions.
<!-- SECTION:DESCRIPTION:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Spec written as doc-10 'Plugin marketplace and LTAR spec' (specification), consolidating task-105…109 plus the charting decisions: 17 locked decisions, shared/plugins.ts + shared/ltar.ts + richTextPlainText, plugin_settings and ltar_records tables (chartImageIds JSON slot, unique (userId, market, tradingDay)), images owner ltar_record, db functions, tRPC plugin/ltar namespaces, client gate/nav, variant-A UI, tests.

Gaps closed while consolidating (agent's choices, consistent with the tickets): fulfilment rate = fulfilled ÷ verified (partial is verified, not fulfilled); keyword search extracts plain text on read in JS, no stored column; chart slot stored as chartImageIds like the journal slots; RichTextEditor gains allowImages=false for LTAR; LTAR_MARKET_MAX = 40; volumes ≥ 0, prices > 0; plugin.state returns record counts for 'n records kept'.

Implementation tasks (ready-for-agent, linear chain): TASK-111 shared → TASK-112 schema/migration/image owner → TASK-113 db functions → TASK-114 tRPC → TASK-115 /plugins + nav + gate → TASK-116 /ltar list → TASK-117 record page shell/chart/previous strip/expectation/delete → TASK-118 intent + performance ledgers. Map complete.
<!-- SECTION:FINAL_SUMMARY:END -->
