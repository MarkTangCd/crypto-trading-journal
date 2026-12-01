---
id: doc-10
title: Plugin marketplace and LTAR spec
type: specification
created_date: "2026-12-01 13:52"
updated_date: "2026-12-01 13:52"
---

Spec for the **Plugin marketplace** and its first plugin, **LTAR** (long-term
activity record, 长期活动记录): bundled features the trader turns on and off,
and a daily reading of one market's intent, performance and expected outcome
with a later verdict on that expectation. Vocabulary per `GLOSSARY.md` →
sections _Plugins_ and _LTAR_. Every decision below was settled with the trader
on 2026-12-01 on the _Plugin marketplace and LTAR map_ (doc-9) and its tickets
(task-105 … task-109); implementation must not reopen them. Where this spec is
silent about layout, variant A of the prototype on branch `prototype/ltar-ui`
(commit 06849cf, `client/src/components/ltar-prototype/VariantA.tsx`,
`parts.tsx`, `shared.tsx`) is the reference. That branch is never merged.

## Purpose

Give the trader a disciplined daily form, after the book's fig. 4-65 (photo
`long-term-activity-record.jpeg` at the repo root): four intent items, an
overall intent, the day's performance, a written expectation — then, on the
same market's next record, a one-click verdict on yesterday's expectation, so
the fulfilment rate becomes something that can be reviewed. Plugins keep such
niche tools out of the nav until the trader asks for them.

## Locked decisions

1. **Plugin = built-in feature toggle.** Plugin code ships with the app. The
   marketplace lists bundled plugins with an on/off switch. Turning one off
   hides its nav item and pages and keeps its data intact; turning it on
   again brings everything back. No external code loading, no versions.
2. **Visibility only.** Enabled state controls the UI; plugin tRPC
   procedures and image uploads are **not** gated by it.
3. **Defaults.** Every plugin is off on first run (missing row = empty
   list). The switch saves immediately, no confirm dialog, no success toast;
   failure → `toast.error` and the switch reverts.
4. **LTAR record is standalone.** No link to plans, journal entries, trades
   or accounts; the AccountSwitcher has no effect. At most one record per
   `(market, tradingDay)`.
5. **Market** is free text, trimmed and uppercased, 1..`LTAR_MARKET_MAX`
   chars, not tied to exchange symbols or `TRADING_PAIR_RE`.
6. **Trading day** is a calendar label stored as a `YYYY-MM-DD` **string** —
   a deliberate exception to the epoch-ms rule for time fields: it names a
   session, not an instant, and the trader edits it freely for night
   sessions. Default = today in UTC+8 (`utc8DayKey(Date.now())`). No
   per-market session rules.
7. **Only market and trading day are required**; every other field is
   nullable and a new record starts with all of them null.
8. **Enums are never derived** from numbers: volume trends, VA position and
   VA width are the trader's reading, whatever the figures say.
9. **Overall intent suggestion** is a hint computed on read
   (`suggestOverallIntent`, decision 15); `overallIntent` is only ever set
   by the trader. No override flag is stored; "≠ suggestion" is derived on
   the record page only.
10. **Toggle-off.** Clicking the selected segment of any LTAR enum control
    clears it to null.
11. **Expectation verdict** is a nullable field on the record whose
    expectation it judges (null = 未验证 unverified). "Previous record" = the
    same market's record with the latest earlier `tradingDay` (gaps and
    weekends skipped), computed on read. The verdict is set from the newer
    record's previous-expectation strip or on the record itself; editable at
    any time, never locked.
12. **No lifecycle state.** A record is always editable. Delete is confirmed,
    irreversible, and cascades its images; no soft delete. The next record's
    previous-expectation strip falls back to the next earlier record.
13. **Saving** copies Plans/Journal: rich text autosaves ~1 s after the last
    keystroke; enum controls save on change; numeric inputs and market /
    trading day save on blur; last write wins; quiet `saved hh:mm`, no
    success toast, `toast.error` on failure.
14. **Screenshots live only in the header chart slot** (an ordered list of
    image ids, journal-slot style). The three rich-text fields take no
    images.
15. **Suggestion rule.** Over the four intent items (equal weight; only the
    buyer/seller/none choice counts, `rotationFactorValue` is ignored): b =
    items set to buyer, s = items set to seller.
    `b − s ≥ 2` → `higher`; `s − b ≥ 2` → `lower`; else `b + s > 0` →
    `neutral`; `b + s = 0` → `null` (no suggestion).
16. **Fulfilment rate** = fulfilled ÷ verified (verified = records with a
    non-null verdict; partial counts as verified, not fulfilled); `—` when
    nothing is verified. It follows the current list filter.
17. UI labels follow the book in Chinese (买方/卖方/无, 高/低/中性, 较高/较低/
    不变, 已兑现/部分兑现/失效 …); identifiers and section labels are English.

## Shared constants and helpers

`shared/plugins.ts` (no React / lucide import):

```ts
export const PLUGINS = [
  {
    id: "ltar",
    name: "LTAR",
    fullName: "长期活动记录 · long-term activity record",
    blurb:
      "按市场 × 交易日记录意愿方向与方向性表现，写下预期，次日给出验证。出自《投资的直觉》第 4 章。",
    path: "/ltar",
  },
] as const;
export type PluginId = (typeof PLUGINS)[number]["id"];
export const PLUGIN_IDS = PLUGINS.map(p => p.id) as [PluginId, ...PluginId[]];
```

`shared/ltar.ts`:

```ts
export const LTAR_MARKET_MAX = 40;
export const TRADING_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
export const INTENT_SIDES = ["buyer", "seller", "none"] as const;
export const OVERALL_INTENTS = ["higher", "lower", "neutral"] as const;
export const VOLUME_TRENDS = ["higher", "lower", "unchanged"] as const;
export const VA_POSITIONS = [
  "higher",
  "overlap_higher",
  "lower",
  "overlap_lower",
  "unchanged",
] as const;
export const VA_WIDTHS = ["wider", "average", "narrower"] as const;
export const EXPECTATION_VERDICTS = ["fulfilled", "partial", "failed"] as const;
// + a derived type per tuple (IntentSide, OverallIntent, …)
```

- `normalizeMarket(raw)` → trimmed uppercase string.
- `isTradingDay(value)` → `TRADING_DAY_RE` **and** a real calendar date
  (round-trips through `Date.UTC`), so `2026-02-30` is rejected.
- `suggestOverallIntent({ rotationFactor, rangeExtension, tails, compositeDay })`
  → `{ suggestion: OverallIntent | null; buyer: number; seller: number }`
  per decision 15 (the counts feed the `建议 低 · 买 0 / 卖 3` line).
- Chinese label maps for every enum (used by the list and record pages).

`shared/const.ts`: `IMAGE_OWNER_KINDS` gains `"ltar_record"`.

`shared/richText.ts`: `richTextPlainText(doc: RichTextDoc | null): string`
— text nodes joined with spaces, `""` for null; used by keyword search.

## Data model

`drizzle/schema.ts`, same conventions as `plans` / `journal_entries`: integer
autoincrement ids, camelCase columns, `timestamp_ms` timestamps with
`(unixepoch() * 1000)` defaults, `check` constraints for enums, **no foreign
keys**. One drizzle-kit generated migration (`npm run db:push`); because the
`images` check constraint changes, drizzle-kit rebuilds `images` — verify the
generated `INSERT … SELECT` copies every column unchanged (cf. 0015).

### `plugin_settings` (new)

| column             | type                 | notes                                 |
| ------------------ | -------------------- | ------------------------------------- |
| `userId`           | integer pk           | one row per user                      |
| `enabledPluginIds` | text json `string[]` | not null, default `'[]'`; `PluginId`s |
| `updatedAt`        | timestamp_ms         | default now                           |

Mirrors `agent_settings.enabledSkillIds` and its upsert. Unknown ids read
back from the column are dropped when parsed.

### `ltar_records` (new)

| column                  | type                 | notes                                                 |
| ----------------------- | -------------------- | ----------------------------------------------------- |
| `id`                    | integer pk           |                                                       |
| `userId`                | integer not null     |                                                       |
| `market`                | text not null        | normalised uppercase                                  |
| `tradingDay`            | text not null        | `YYYY-MM-DD` (decision 6)                             |
| `rotationFactor`        | text null            | `INTENT_SIDES`                                        |
| `rotationFactorValue`   | integer null         | may be negative                                       |
| `rangeExtension`        | text null            | `INTENT_SIDES`                                        |
| `tails`                 | text null            | `INTENT_SIDES`                                        |
| `compositeDay`          | text null            | `INTENT_SIDES`                                        |
| `overallIntent`         | text null            | `OVERALL_INTENTS`                                     |
| `intentComment`         | text json null       | `RichTextDoc`                                         |
| `dayVolume`             | real null            | ≥ 0, unit per market by convention                    |
| `dayVolumeTrend`        | text null            | `VOLUME_TRENDS`                                       |
| `auctionAvgVolume`      | real null            | ≥ 0                                                   |
| `auctionAvgVolumeTrend` | text null            | `VOLUME_TRENDS`                                       |
| `vaPosition`            | text null            | `VA_POSITIONS`                                        |
| `vah` / `poc` / `val`   | real null            | > 0; when all three set, `val ≤ poc ≤ vah`            |
| `vaWidth`               | text null            | `VA_WIDTHS`                                           |
| `performanceComment`    | text json null       | `RichTextDoc`                                         |
| `expectation`           | text json null       | `RichTextDoc`                                         |
| `expectationVerdict`    | text null            | `EXPECTATION_VERDICTS`; null = unverified             |
| `chartImageIds`         | text json `number[]` | not null, default `'[]'`; ordered, ≤ `SLOT_IMAGE_MAX` |
| `createdAt`/`updatedAt` | timestamp_ms         | defaults now; `updatedAt` bumped on every write       |

Indexes: `uniqueIndex("ltar_records_user_market_day_unique").on(userId,
market, tradingDay)` — the uniqueness guard and the previous-record lookup;
`index("ltar_records_user_day_idx").on(userId, tradingDay)` for the list.
`check` constraints for every enum column (`is null or … in (…)`). The VA
ordering is enforced in the router, not by a check.

### `images`

Owner check becomes `in ('plan', 'journal_entry', 'setup', 'ltar_record')`.
Nothing else changes.

## Derived values (computed on read)

- **Previous record** of R: same `userId` and `market`, `tradingDay <
R.tradingDay`, order by `tradingDay` desc, limit 1.
- **Suggestion** and **≠**: `suggestOverallIntent(record)`; ≠ when
  `overallIntent !== null && suggestion !== null && overallIntent !==
suggestion`. Client only.
- **List summary** over the filtered rows: `verified`, `fulfilled`,
  `partial`, `failed`; rate computed on the client (decision 16).
- **Plugin record count** for the marketplace's "n records kept": LTAR =
  count of the user's `ltar_records`.

## DB functions (`server/db.ts`)

Plain exported functions, all scoped by `userId`; `.all()` / `limit(1)` and
destructure, no joins through the sqlite-proxy callback (doc-6 rules).

- `getPluginSettings(userId)` → `PluginId[]` (`[]` when no row).
- `setPluginEnabled(userId, pluginId, enabled)` → upserted list (dedupe,
  catalogue order).
- `countLtarRecords(userId)`.
- `listLtarRecords(userId, { market?, q? })` → rows newest `tradingDay`
  first (ties by `id` desc) with only the list columns plus the three rich
  texts; market filter exact; `q` (trimmed, non-empty) = case-insensitive
  substring match over `richTextPlainText` of `intentComment`,
  `performanceComment`, `expectation`, filtered in JS after the query.
  Returns `{ rows, summary }`; `rows` drop the rich-text fields.
- `listLtarMarkets(userId)` → distinct markets ordered by their latest
  `tradingDay` desc.
- `getLtarRecord(userId, id)` → record or `undefined`;
  `getPreviousLtarRecord(userId, market, tradingDay)` → `{ id, tradingDay,
expectation, expectationVerdict } | undefined`.
- `findLtarRecord(userId, market, tradingDay)` → id or `undefined`.
- `createLtarRecord(userId, market, tradingDay)` → `{ id, existed }`:
  returns the existing id when the pair exists (pre-select, then insert; a
  unique-violation race re-selects).
- `updateLtarRecord(userId, id, patch)` → `updatedAt`; throws the raw
  unique-violation error for the router to map.
- `addLtarChartImage` / `removeLtarChartImage(userId, id, imageId)` → new
  `chartImageIds` (the journal `changeSlotImages` shape).
- `deleteLtarRecord(userId, id)` — `runInSqliteTransaction`: delete its
  `ltar_record` images, then the row.
- Image owner lookup: `getLtarRecordRow(userId, id)` for the image route.

## tRPC surface (`server/routers.ts`)

All `publicProcedure`. Zod failures → `BAD_REQUEST`; unknown or foreign
record id → `NOT_FOUND`.

Namespace `plugin`:

| procedure    | input                   | notes                                                      |
| ------------ | ----------------------- | ---------------------------------------------------------- |
| `state`      | —                       | `{ enabledPluginIds, recordCounts: { ltar } }`             |
| `setEnabled` | `{ pluginId, enabled }` | `pluginId: z.enum(PLUGIN_IDS)`; returns `enabledPluginIds` |

Namespace `ltar`:

| procedure          | input                       | notes                                                                                                                                                                                     |
| ------------------ | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `list`             | `{ market?, q? }`           | `{ rows, summary }`                                                                                                                                                                       |
| `markets`          | —                           | `listLtarMarkets`                                                                                                                                                                         |
| `get`              | `{ id }`                    | `{ record, previous }`, `previous` null when none                                                                                                                                         |
| `create`           | `{ market, tradingDay }`    | normalise + validate (decisions 5, 6); `{ id, existed }`                                                                                                                                  |
| `update`           | `{ id, …any record field }` | every field optional, nullable ones accept null; market/tradingDay validated; VA order checked on the merged values → `BAD_REQUEST`; duplicate pair → `CONFLICT`; returns `{ updatedAt }` |
| `addChartImage`    | `{ id, imageId }`           | image must belong to this record (`getImageOwner`) else `BAD_REQUEST`; over `SLOT_IMAGE_MAX` → `BAD_REQUEST`                                                                              |
| `removeChartImage` | `{ id, imageId }`           |                                                                                                                                                                                           |
| `delete`           | `{ id }`                    |                                                                                                                                                                                           |

The verdict strip writes `ltar.update({ id: previous.id, expectationVerdict })`.
Numbers: `rotationFactorValue` `z.number().int()`; volumes `nonnegative()`;
prices `positive()`; all `finite()`. Rich text via `richTextDocSchema`.

## Image route (`server/_core/imageRoutes.ts`)

`ownerRejection` gains `case "ltar_record"`: record not owned → 404; no 409
(records are never locked). Nothing else changes.

## Client

- **Plugin state**: `usePlugins()` hook in `client/src/hooks/` over
  `trpc.plugin.state.useQuery()` → `{ isLoading, isEnabled(id), state }`.
- **Nav** (`DashboardLayout`): `Plugins` (`/plugins`) between Tools and
  Settings; each enabled plugin inserted after Journal, icon mapped
  client-side by id (LTAR: a lucide notebook/ruler icon). Nothing flashes in
  while loading.
- **Gate**: `PluginGate pluginId` wraps the plugin's routes in `App.tsx` —
  loading → centered spinner; disabled → `toast("LTAR 未启用")` once and
  `setLocation("/plugins")`; enabled → children. Routes `/plugins`,
  `/ltar`, `/ltar/:id`; `/ltar/:id` is `React.lazy` (pulls in Tiptap).
- **RichTextEditor** gains `allowImages?: boolean` (default `true`); when
  false the `Image` and `FileHandler` extensions are not loaded. LTAR passes
  `false`, owner `{ kind: "ltar_record", id }`.
- **ImageSlot** (`components/journal/ImageSlot.tsx`) is reused as is for the
  chart slot.
- **Segmented control**: `components/ltar/Segmented.tsx` — square, 1px ink
  border, selected = ink fill with paper text, others muted with hover;
  `role="radiogroup"`; clicking the selected segment calls `onChange(null)`.
- Components under `client/src/components/ltar/`; keep each under 200 lines.
- Mutations: structured writes invalidate `ltar.get` (current and, for the
  verdict strip, previous) and `ltar.list`; rich-text autosave does **not**
  invalidate `ltar.get`. `plugin.setEnabled` invalidates `plugin.state`.

## UI (variant A; read `DESIGN.md`, `PRODUCT.md` first)

**`/plugins`** (`client/src/pages/Plugins.tsx`): title `plugins`, sub-line
`bundled with the journal · off until you turn them on · turning one off
hides it and keeps its data`. One row per plugin between 1px mist rules: name
(text-heading) + full name label, square ink switch (`role="switch"`, `on` /
`off` beside it) top right, Chinese blurb (≤60ch), bottom right `open →` when
on or `n records kept` when off.

**`/ltar`** (`client/src/pages/Ltar.tsx`): title `ltar` + `long-term activity
record · one market, one trading day`; top right the fulfilment rate as the
display hero (`—` when nothing verified) with `fulfilled · x of n verified`
under it, both following the filter. Create row: market input (uppercased
as typed, datalist from `ltar.markets`, default = first market) · trading
day date input (today UTC+8) · `new record →`; on `existed` a neutral toast
`已有 <MARKET> <YYYY-MM-DD> 的记录`, then navigate either way. Filter row:
market text toggles `all` + each market (underlined when active), keyword
input on the right (`search comments and expectations`, debounced ~300 ms).
Table with tabular numerals: trading day (link) · market (lowercase, medium
weight) · overall intent (`—` when null) · va position · verdict (`未验证`
muted when null); newest first. Explicit empty states for no records and for
no match.

**`/ltar/:id`** (`client/src/pages/LtarRecord.tsx`):

- Top: `← ltar`; editable market (text-heading, save on blur, uppercased)
  and trading day (date input); `saved hh:mm` right. `CONFLICT` →
  `toast.error("<MARKET> <day> 已有记录")` and the field reverts.
- Header chart slot directly below (paste / drop / click; thumbnails, zoom,
  remove on hover) — the only screenshot place.
- Previous-expectation strip between rules: `previous expectation · <day
link>`, its expectation text read-only, 已兑现/部分兑现/失效 segmented
  control writing onto that record; `no earlier <market> record to verify`
  when none.
- Three blocks, each headed `<中文> <en label>` over a 1px ink rule:
  - **意愿方向 intent**: one ledger row per item — label column (Chinese +
    English) · 买方/卖方/无 segmented · figure column (rotation factor only:
    integer `( )` input; entering a value while the side is unset
    preselects buyer for > 0, seller for < 0, saved together). The four
    rows close with a double ink rule (the sum line), then the 整体意愿方向
    row: 高/低/中性 segmented + suggestion line (`建议 低 · 买 0 / 卖 3`,
    click adopts it; `≠ 建议` in neutral ink when the choice differs; `no
suggestion · mark an intent item first`) and the overall intent at
    display scale on the right (`—` muted when null). Then `评论 · intent
comment`.
  - **方向性表现 performance**: 成交量·当日 and 成交量·竞价平均 (较高/较低/不变 +
    `( )` figure), 价值区间定位 (5-state), 当日 VAH / POC / VAL (three inline
    numeric fields; `需满足 VAL ≤ POC ≤ VAH` inline in loss colour when out
    of order — the client checks before saving and does not send an
    out-of-order set), 价值区间宽度 (3-state), then `评论 · performance
comment`.
  - **预期结果 expectation**: rich text at text-base, then `verdict on this
expectation` segmented on the left and `delete record` on the right —
    confirm dialog `删除 <MARKET> <day> 的记录及其截图，无法恢复。`; on
    success navigate to `/ltar`, no toast.
- Narrow screens stack each ledger row into one column.

## Testing

- `server/ltar.shared.test.ts` — `suggestOverallIntent` table (2:0, 3:1 →
  higher; 0:2 → lower; 2:1, 1:1, 1:0 → neutral; all none/unset → null),
  `isTradingDay` (bad shape, `2026-02-30`), `normalizeMarket`,
  `richTextPlainText`.
- `server/ltar.test.ts` — router with `vi.mock("./db")`: market / trading
  day validation, `BAD_REQUEST` on VA order (merged with stored values),
  `CONFLICT` mapping, `NOT_FOUND`, `create` returning `existed`,
  `addChartImage` owner and cap checks; `plugin.setEnabled` rejects unknown
  ids.
- `server/ltar.db.test.ts` — real temp SQLite: unique pair, create returns
  existing id, previous-record lookup across gaps and markets and after
  delete, list ordering / market filter / keyword search / summary, delete
  cascades images, user scoping; plugin settings default `[]` and upsert.
- `server/_core/imageRoutes.test.ts` — upload to `ltar_record` 201, foreign
  record 404.
- UI tasks are verified on the `:3100` temp-DB dev server against variant A.

## Out of scope (v1)

- Cross-condition statistics (pivots, charts, rate by VA width × intent).
- Installable or remote plugins, plugin APIs, versions, a remote catalogue.
- Per-market trading-session configuration.
- Any link to plans, journal entries, trades or the agents.
- Images inside LTAR rich text; orphan-image GC.
- Gating plugin procedures on the server.
