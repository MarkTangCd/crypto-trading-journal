/**
 * LTAR (long-term activity record) constants and pure helpers, shared by
 * the client and the server.
 */

export const LTAR_MARKET_MAX = 40;
/** Trading day label, a calendar date string rather than an epoch ms */
export const TRADING_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export const INTENT_SIDES = ["buyer", "seller", "none"] as const;
export type IntentSide = (typeof INTENT_SIDES)[number];

export const OVERALL_INTENTS = ["higher", "lower", "neutral"] as const;
export type OverallIntent = (typeof OVERALL_INTENTS)[number];

export const VOLUME_TRENDS = ["higher", "lower", "unchanged"] as const;
export type VolumeTrend = (typeof VOLUME_TRENDS)[number];

export const VA_POSITIONS = [
  "higher",
  "overlap_higher",
  "lower",
  "overlap_lower",
  "unchanged",
] as const;
export type VaPosition = (typeof VA_POSITIONS)[number];

export const VA_WIDTHS = ["wider", "average", "narrower"] as const;
export type VaWidth = (typeof VA_WIDTHS)[number];

export const EXPECTATION_VERDICTS = ["fulfilled", "partial", "failed"] as const;
export type ExpectationVerdict = (typeof EXPECTATION_VERDICTS)[number];

// UI labels follow the book in Chinese.
export const INTENT_SIDE_LABELS: Record<IntentSide, string> = {
  buyer: "买方",
  seller: "卖方",
  none: "无",
};

export const OVERALL_INTENT_LABELS: Record<OverallIntent, string> = {
  higher: "高",
  lower: "低",
  neutral: "中性",
};

export const VOLUME_TREND_LABELS: Record<VolumeTrend, string> = {
  higher: "较高",
  lower: "较低",
  unchanged: "不变",
};

export const VA_POSITION_LABELS: Record<VaPosition, string> = {
  higher: "较高",
  overlap_higher: "OL高",
  lower: "较低",
  overlap_lower: "OL低",
  unchanged: "不变",
};

export const VA_WIDTH_LABELS: Record<VaWidth, string> = {
  wider: "较宽",
  average: "一般",
  narrower: "较窄",
};

export const EXPECTATION_VERDICT_LABELS: Record<ExpectationVerdict, string> = {
  fulfilled: "已兑现",
  partial: "部分兑现",
  failed: "失效",
};

export function normalizeMarket(raw: string): string {
  return raw.trim().toUpperCase();
}

/** `YYYY-MM-DD` naming a real calendar date (rejects e.g. 2026-02-30). */
export function isTradingDay(value: string): boolean {
  if (!TRADING_DAY_RE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

export type IntentItems = {
  rotationFactor: IntentSide | null;
  rangeExtension: IntentSide | null;
  tails: IntentSide | null;
  compositeDay: IntentSide | null;
};

/**
 * Suggested overall intent from the four intent items, equal weight: a lead
 * of two or more sides wins, any other marked mix is neutral, nothing marked
 * gives no suggestion.
 */
export function suggestOverallIntent(items: IntentItems): {
  suggestion: OverallIntent | null;
  buyer: number;
  seller: number;
} {
  const sides = [
    items.rotationFactor,
    items.rangeExtension,
    items.tails,
    items.compositeDay,
  ];
  const buyer = sides.filter(s => s === "buyer").length;
  const seller = sides.filter(s => s === "seller").length;
  let suggestion: OverallIntent | null = null;
  if (buyer - seller >= 2) suggestion = "higher";
  else if (seller - buyer >= 2) suggestion = "lower";
  else if (buyer + seller > 0) suggestion = "neutral";
  return { suggestion, buyer, seller };
}
