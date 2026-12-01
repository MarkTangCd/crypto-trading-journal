// PROTOTYPE (TASK-109, branch prototype/ltar-ui). In-memory plugin state and
// LTAR records; a reload reseeds. Not for merge.
import type { RichTextDoc } from "@shared/richText";
import { utc8DayKey } from "@shared/time";
import { useSyncExternalStore } from "react";

export type Side = "buyer" | "seller" | "none";
export type Intent = "higher" | "lower" | "neutral";
export type Trend = "higher" | "lower" | "unchanged";
export type VaPosition =
  | "higher"
  | "overlap_higher"
  | "lower"
  | "overlap_lower"
  | "unchanged";
export type VaWidth = "wider" | "average" | "narrower";
export type Verdict = "fulfilled" | "partial" | "failed";
export type Shot = { id: number; src: string };

export type LtarRecord = {
  id: number;
  market: string;
  tradingDay: string;
  rotationFactor: Side | null;
  rotationFactorValue: number | null;
  rangeExtension: Side | null;
  tails: Side | null;
  compositeDay: Side | null;
  overallIntent: Intent | null;
  dayVolume: number | null;
  dayVolumeTrend: Trend | null;
  auctionAvgVolume: number | null;
  auctionAvgVolumeTrend: Trend | null;
  vaPosition: VaPosition | null;
  vah: number | null;
  poc: number | null;
  val: number | null;
  vaWidth: VaWidth | null;
  intentComment: RichTextDoc | null;
  performanceComment: RichTextDoc | null;
  expectation: RichTextDoc | null;
  verdict: Verdict | null;
  shots: Shot[];
  updatedAt: number;
};

export const SIDE_LABEL: Record<Side, string> = {
  buyer: "买方",
  seller: "卖方",
  none: "无",
};
export const INTENT_LABEL: Record<Intent, string> = {
  higher: "高",
  lower: "低",
  neutral: "中性",
};
export const TREND_LABEL: Record<Trend, string> = {
  higher: "较高",
  lower: "较低",
  unchanged: "不变",
};
export const VA_POSITION_LABEL: Record<VaPosition, string> = {
  higher: "较高",
  overlap_higher: "OL/高",
  lower: "较低",
  overlap_lower: "OL/低",
  unchanged: "不变",
};
export const VA_WIDTH_LABEL: Record<VaWidth, string> = {
  wider: "较宽",
  average: "一般",
  narrower: "较窄",
};
export const VERDICT_LABEL: Record<Verdict, string> = {
  fulfilled: "已兑现",
  partial: "部分兑现",
  failed: "失效",
};

export const INTENT_ITEMS = [
  { key: "rotationFactor", label: "震荡因子", en: "rotation factor" },
  { key: "rangeExtension", label: "区间延伸", en: "range extension" },
  { key: "tails", label: "影线", en: "tails" },
  { key: "compositeDay", label: "买方/卖方复合交易日", en: "composite day" },
] as const;
export type IntentItemKey = (typeof INTENT_ITEMS)[number]["key"];

// ---------- derived ----------

export type Suggestion = { value: Intent; buyers: number; sellers: number };

/** buyer − seller ≥ 2 → higher, ≤ −2 → lower, else neutral; none counted → null. */
export function suggestOverallIntent(rec: LtarRecord): Suggestion | null {
  const sides = INTENT_ITEMS.map(item => rec[item.key]);
  const buyers = sides.filter(side => side === "buyer").length;
  const sellers = sides.filter(side => side === "seller").length;
  if (buyers + sellers === 0) return null;
  const diff = buyers - sellers;
  const value = diff >= 2 ? "higher" : diff <= -2 ? "lower" : "neutral";
  return { value, buyers, sellers };
}

/** Same market, latest earlier trading day. */
export function previousRecord(rec: LtarRecord): LtarRecord | null {
  return (
    state.records
      .filter(r => r.market === rec.market && r.tradingDay < rec.tradingDay)
      .sort((a, b) => (a.tradingDay < b.tradingDay ? 1 : -1))[0] ?? null
  );
}

export function plainText(doc: RichTextDoc | null): string {
  if (!doc) return "";
  const walk = (node: unknown): string => {
    if (!node || typeof node !== "object") return "";
    const n = node as { text?: string; content?: unknown[] };
    return (n.text ?? "") + (n.content ?? []).map(walk).join(" ");
  };
  return walk(doc).trim();
}

export function todayKey(): string {
  return utc8DayKey(Date.now());
}

// ---------- store ----------

type State = {
  enabledPlugins: string[];
  records: LtarRecord[];
};

function doc(...paragraphs: string[]): RichTextDoc {
  return {
    type: "doc",
    content: paragraphs.map(text => ({
      type: "paragraph",
      content: [{ type: "text", text }],
    })),
  } as RichTextDoc;
}

function dayOffset(days: number): string {
  return utc8DayKey(Date.now() - days * 86_400_000);
}

let nextId = 1;
function blank(market: string, tradingDay: string): LtarRecord {
  return {
    id: nextId++,
    market,
    tradingDay,
    rotationFactor: null,
    rotationFactorValue: null,
    rangeExtension: null,
    tails: null,
    compositeDay: null,
    overallIntent: null,
    dayVolume: null,
    dayVolumeTrend: null,
    auctionAvgVolume: null,
    auctionAvgVolumeTrend: null,
    vaPosition: null,
    vah: null,
    poc: null,
    val: null,
    vaWidth: null,
    intentComment: null,
    performanceComment: null,
    expectation: null,
    verdict: null,
    shots: [],
    updatedAt: Date.now(),
  };
}

function seed(): LtarRecord[] {
  const rows: Array<[string, number, Partial<LtarRecord>]> = [
    [
      "BTCUSDT",
      9,
      {
        rotationFactor: "seller",
        rotationFactorValue: -6,
        rangeExtension: "seller",
        tails: "buyer",
        compositeDay: "seller",
        overallIntent: "lower",
        dayVolumeTrend: "higher",
        dayVolume: 41230,
        vaPosition: "lower",
        vah: 96120,
        poc: 95480,
        val: 94900,
        vaWidth: "wider",
        expectation: doc(
          "跌破昨日 VAL 后卖方接管，若反弹不回 95.5k 则继续向下找 93k。"
        ),
        verdict: "fulfilled",
      },
    ],
    [
      "BTCUSDT",
      8,
      {
        rotationFactor: "seller",
        rotationFactorValue: -3,
        rangeExtension: "none",
        tails: "buyer",
        compositeDay: "none",
        overallIntent: "neutral",
        dayVolumeTrend: "lower",
        vaPosition: "overlap_lower",
        vaWidth: "narrower",
        performanceComment: doc(
          "下跌放缓，底部出现买方影线，成交萎缩——卖方衰竭迹象。"
        ),
        expectation: doc("窄幅 VA 酝酿突破，方向看 94.2k 与 96k 哪边先破。"),
        verdict: "partial",
      },
    ],
    [
      "BTCUSDT",
      7,
      {
        rotationFactor: "buyer",
        rotationFactorValue: 5,
        rangeExtension: "buyer",
        tails: "buyer",
        compositeDay: "buyer",
        overallIntent: "higher",
        dayVolumeTrend: "higher",
        auctionAvgVolumeTrend: "higher",
        vaPosition: "higher",
        vah: 97350,
        poc: 96800,
        val: 96010,
        vaWidth: "average",
        intentComment: doc("初始平衡区向上延伸两次，买方影线留在 95.9k。"),
        expectation: doc("若守住 96k 则延续上行，目标前高 98k。"),
        verdict: "failed",
      },
    ],
    [
      "BTCUSDT",
      4,
      {
        rotationFactor: "buyer",
        rotationFactorValue: 2,
        rangeExtension: "seller",
        tails: "none",
        compositeDay: "buyer",
        overallIntent: "lower",
        dayVolumeTrend: "unchanged",
        vaPosition: "overlap_higher",
        vaWidth: "average",
        intentComment: doc(
          "计数偏买，但下午向下延伸且收在区间下沿——我更相信盘面语境，判低。"
        ),
        performanceComment: doc("意愿强但表现弱：VA 只是重叠偏高，量没跟上。"),
        expectation: doc("跌回 96k 下方则多头吸收失败，看 95k。"),
        verdict: null,
      },
    ],
    [
      "BTCUSDT",
      1,
      {
        rotationFactor: "seller",
        rotationFactorValue: -4,
        rangeExtension: "seller",
        tails: "seller",
        compositeDay: "none",
        overallIntent: "lower",
        dayVolumeTrend: "higher",
        auctionAvgVolumeTrend: "higher",
        vaPosition: "lower",
        vah: 95210,
        poc: 94760,
        val: 94030,
        vaWidth: "wider",
        expectation: doc(
          "若反抽不过昨日 VAL 95.1k，延续下行，关注 93.5k 的前低。"
        ),
        verdict: null,
      },
    ],
    [
      "ETHUSDT",
      6,
      {
        rotationFactor: "buyer",
        rotationFactorValue: 4,
        rangeExtension: "buyer",
        tails: "none",
        compositeDay: "buyer",
        overallIntent: "higher",
        vaPosition: "higher",
        vaWidth: "narrower",
        expectation: doc("窄幅上移，3.4k 上方站稳则加速。"),
        verdict: "fulfilled",
      },
    ],
    [
      "ETHUSDT",
      2,
      {
        rotationFactor: "none",
        rotationFactorValue: 0,
        rangeExtension: "buyer",
        tails: "seller",
        compositeDay: "none",
        overallIntent: "neutral",
        vaPosition: "unchanged",
        vaWidth: "average",
        expectation: doc("区间内来回，等 VA 外的接受。"),
        verdict: null,
      },
    ],
    [
      "ES",
      3,
      {
        rotationFactor: "seller",
        rotationFactorValue: -2,
        rangeExtension: "seller",
        tails: "seller",
        compositeDay: "seller",
        overallIntent: "lower",
        vaPosition: "lower",
        vaWidth: "wider",
        expectation: doc("开盘若在昨日 VA 下方被接受，看 5,980。"),
        verdict: "partial",
      },
    ],
  ];
  return rows.map(([market, offset, patch]) => ({
    ...blank(market, dayOffset(offset)),
    ...patch,
  }));
}

let state: State = { enabledPlugins: [], records: seed() };
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLtar(): State {
  return useSyncExternalStore(subscribe, () => state);
}

export const actions = {
  togglePlugin(id: string) {
    const on = state.enabledPlugins.includes(id);
    set({
      ...state,
      enabledPlugins: on
        ? state.enabledPlugins.filter(p => p !== id)
        : [...state.enabledPlugins, id],
    });
  },
  /** Returns the id to open; `existed` when (market, day) was already taken. */
  create(market: string, tradingDay: string) {
    const upper = market.trim().toUpperCase();
    const existing = state.records.find(
      r => r.market === upper && r.tradingDay === tradingDay
    );
    if (existing) return { id: existing.id, existed: true };
    const rec = blank(upper, tradingDay);
    set({ ...state, records: [...state.records, rec] });
    return { id: rec.id, existed: false };
  },
  /** Returns an error message on a (market, day) conflict. */
  update(id: number, patch: Partial<LtarRecord>): string | null {
    const current = state.records.find(r => r.id === id);
    if (!current) return "record not found";
    const next = { ...current, ...patch, updatedAt: Date.now() };
    next.market = next.market.trim().toUpperCase();
    const clash = state.records.find(
      r =>
        r.id !== id &&
        r.market === next.market &&
        r.tradingDay === next.tradingDay
    );
    if (clash) return `${next.market} ${next.tradingDay} 已有记录`;
    set({
      ...state,
      records: state.records.map(r => (r.id === id ? next : r)),
    });
    return null;
  },
  remove(id: number) {
    set({ ...state, records: state.records.filter(r => r.id !== id) });
  },
};
