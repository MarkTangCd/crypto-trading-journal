---
id: doc-9
title: Plugin marketplace and LTAR map
type: other
created_date: '2026-12-01 13:19'
updated_date: '2026-12-01 13:54'
---
## Destination

A locked **Plugin marketplace and LTAR spec** (Backlog doc) plus the data model (plugin enabled state, `ltar_records`, `ltar_record` image owner kind), the plugin marketplace and LTAR pages validated through an /impeccable prototype, and an ordered set of implementation tasks ready to hand to build sessions. No implementation happens on this map; build sessions follow it.

## Notes

- Domain: crypto trading journal, single trader. LTAR (long-term activity record, 长期活动记录) comes from 《投资的直觉》 ch. 4 合格者, fig. 4-65; the book's form is the photo `long-term-activity-record.jpeg` at the repo root. Vocabulary goes into `GLOSSARY.md` (new section **Plugins / LTAR**) as tickets resolve it.
- Skills every session should consult: `grilling` + `domain-modeling` for grilling tickets; `prototype` for prototype tickets, with all UI/UX through `/impeccable` (read `DESIGN.md` and `PRODUCT.md` first); `research` for research tickets.
- Reuse: `RichTextEditor` (Tiptap) + `shared/richText.ts` for the three comment fields; polymorphic `images` table (add owner kind `ltar_record`) and `ImageSlot` (already supports clipboard paste); precedent for an enabled-ids list: `agent_settings.enabledSkillIds`. Autosave + quiet 'saved hh:mm' pattern from Plans/Journal.
- Labels in the UI follow the book in Chinese (买方/卖方, 较高/较低/不变, 已兑现/部分兑现/失效 ...).

## Decisions so far (charting, 2026-12-01)

Settled directly with the trader while charting; later tickets build on these and must not reopen them.

- **Destination**: planning only — spec, data model, prototype, ordered implementation tasks. No code on this map.
- **Plugin = built-in feature toggle**: plugin code ships with the app; the marketplace lists bundled plugins with name, blurb and an on/off switch; enabling reveals the plugin's nav entry and pages. Disabling only hides them — data is kept and returns intact on re-enable. No loading of external code.
- **LTAR record is standalone**: its own pages (`/ltar` list, `/ltar/:id` detail), no link to plans, journal entries or trades. At most one record per `(market, tradingDay)`. Market is free text, normalized to uppercase, not tied to exchange symbols.
- **Trading day**: a calendar label stored as a `YYYY-MM-DD` string (deliberate exception to the epoch-ms rule; document it in the spec), defaulting to the current UTC+8 date and freely editable via a date picker. No per-market session rules.
- **Expectation verdict**: 'yesterday' = the same market's record with the latest earlier `tradingDay` (skips weekends/gaps). The verdict is a nullable field on that earlier record: null = 未验证, else fulfilled 已兑现 / partial 部分兑现 / failed 失效. Set with one click from a 'previous expectation' strip on the newer record, or on the record itself; editable any time, never locked. GLOSSARY term: **Expectation verdict** (distinct from a Plan's Scenario outcome).
- **Review side v1**: `/ltar` lists records newest `tradingDay` first (date, market, overall intent, VA position, verdict), filter by market, one keyword search over the plain text of intent comment / performance comment / expectation, and a summary line following the current filter: verified N, fulfilled / partial / failed counts, fulfilment rate.

- [Plugin marketplace: enabled-state storage and disabled behaviour](backlog/tasks/task-105%20-%20Plugin-marketplace-enabled-state-storage-and-disabled-behaviour.md) (task-105) — `plugin_settings` table with `enabledPluginIds` JSON; catalogue `PLUGINS` in `shared/plugins.ts`; own `/plugins` page + nav item; disabled plugin routes redirect to `/plugins`, server procedures ungated; all plugins off by default, toggle saves instantly.

- [LTAR field model](backlog/tasks/task-106%20-%20LTAR-field-model.md) (task-106) — only market + tradingDay required; four intent items buyer/seller/none (rotation factor also an integer that preselects side); overallIntent higher/lower/neutral; volume figures + trader-chosen trends; vaPosition 5-state and vaWidth 3-state never derived; optional VAH/POC/VAL ordered; three rich-text fields; GLOSSARY Plugins + LTAR sections added.

- [Overall intent suggestion and override](backlog/tasks/task-107%20-%20Overall-intent-suggestion-and-override.md) (task-107) — buyer−seller count ≥2 → 高, ≤−2 → 低, else 中性, none counted → no suggestion; computed by `suggestOverallIntent` in `shared/ltar.ts`, never stored; overallIntent only set by the trader, no override flag, “≠” derived on the record page only; clicking a selected segment clears it (all LTAR enums).

- [LTAR record lifecycle and creation flow](backlog/tasks/task-108%20-%20LTAR-record-lifecycle-and-creation-flow.md) (task-108) — Plans-style create (market datalist defaulting to the latest, date defaulting to today) then jump; duplicate on create opens the existing record, duplicate on edit is CONFLICT and reverts; no state, always editable, Plans/Journal autosave; confirmed delete cascades images, previous-expectation strip recomputes on read.

- [Prototype the plugin marketplace and LTAR pages](backlog/tasks/task-109%20-%20Prototype-the-plugin-marketplace-and-LTAR-pages.md) (task-109) — variant A chosen as is: record page as a ledger of rows closed by a double-rule sum line with the overall intent at display scale; previous-expectation strip on top; screenshots only in one header chart slot (fog resolved); list page with the fulfilment rate as display hero. Prototype on branch `prototype/ltar-ui` (06849cf).

- [Write the Plugin marketplace and LTAR spec and break it into implementation tasks](backlog/tasks/task-110%20-%20Write-the-Plugin-marketplace-and-LTAR-spec-and-break-it-into-implementation-tasks.md) (task-110) — spec locked as doc-10; fulfilment rate = fulfilled ÷ verified, search extracts plain text on read, chart slot = `chartImageIds`; build chain task-111 → task-118 (shared → schema → db → tRPC → /plugins → /ltar → record page ×2).

## Not yet specified

_None — the way is clear._

## Out of scope

- **Cross-condition statistics** (e.g. fulfilment rate when VA 较窄 + 买方主导, pivots, charts) — no data yet to ask sharp questions; revisit as a fresh effort once records accumulate.
- **Installable or remote plugins** — external code loading, plugin APIs, a remote catalogue; far beyond a single-user local tool's needs.
- **Per-market trading-session configuration** — markets are free text with nowhere to hang session rules; manual trading-day editing covers night sessions.
