import { describe, expect, it } from "vitest";
import {
  isTradingDay,
  normalizeMarket,
  suggestOverallIntent,
  type IntentItems,
  type IntentSide,
} from "./ltar";

// Builds the four items from b buyers, s sellers, rest none.
function items(b: number, s: number): IntentItems {
  const sides: IntentSide[] = [
    ...Array<IntentSide>(b).fill("buyer"),
    ...Array<IntentSide>(s).fill("seller"),
    ...Array<IntentSide>(4 - b - s).fill("none"),
  ];
  return {
    rotationFactor: sides[0],
    rangeExtension: sides[1],
    tails: sides[2],
    compositeDay: sides[3],
  };
}

describe("suggestOverallIntent", () => {
  it.each([
    [2, 0, "higher"],
    [3, 1, "higher"],
    [4, 0, "higher"],
    [0, 2, "lower"],
    [1, 3, "lower"],
    [2, 1, "neutral"],
    [1, 1, "neutral"],
    [1, 0, "neutral"],
    [0, 1, "neutral"],
    [0, 0, null],
  ] as const)("%i buyer : %i seller -> %s", (b, s, expected) => {
    expect(suggestOverallIntent(items(b, s))).toEqual({
      suggestion: expected,
      buyer: b,
      seller: s,
    });
  });

  it("gives no suggestion when every item is unset", () => {
    expect(
      suggestOverallIntent({
        rotationFactor: null,
        rangeExtension: null,
        tails: null,
        compositeDay: null,
      }).suggestion
    ).toBeNull();
  });

  it("ignores unset items when counting", () => {
    expect(
      suggestOverallIntent({
        rotationFactor: "seller",
        rangeExtension: null,
        tails: "seller",
        compositeDay: null,
      })
    ).toEqual({ suggestion: "lower", buyer: 0, seller: 2 });
  });
});

describe("isTradingDay", () => {
  it("accepts real calendar dates", () => {
    expect(isTradingDay("2026-12-01")).toBe(true);
    expect(isTradingDay("2028-02-29")).toBe(true);
  });

  it("rejects bad shapes and impossible dates", () => {
    expect(isTradingDay("2026-2-1")).toBe(false);
    expect(isTradingDay("2026/12/01")).toBe(false);
    expect(isTradingDay("2026-12-01T00:00")).toBe(false);
    expect(isTradingDay("2026-02-30")).toBe(false);
    expect(isTradingDay("2026-13-01")).toBe(false);
    expect(isTradingDay("")).toBe(false);
  });
});

describe("normalizeMarket", () => {
  it("trims and uppercases", () => {
    expect(normalizeMarket("  es mini ")).toBe("ES MINI");
  });
});
