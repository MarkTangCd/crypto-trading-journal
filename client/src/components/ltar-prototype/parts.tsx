// PROTOTYPE (TASK-109). Record-page controls every variant composes in its
// own layout: intent items, overall intent with suggestion, performance
// fields and the previous-expectation verdict strip.
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { NumField, Seg, useLtarNav, vaOrderError } from "./shared";
import {
  actions,
  INTENT_LABEL,
  plainText,
  previousRecord,
  SIDE_LABEL,
  suggestOverallIntent,
  TREND_LABEL,
  VA_POSITION_LABEL,
  VA_WIDTH_LABEL,
  VERDICT_LABEL,
  type Intent,
  type IntentItemKey,
  type LtarRecord,
  type Side,
  type Trend,
  type VaPosition,
  type VaWidth,
  type Verdict,
} from "./store";

type Save = (patch: Partial<LtarRecord>) => boolean;

const SIDES: readonly Side[] = ["buyer", "seller", "none"];
const INTENTS: readonly Intent[] = ["higher", "lower", "neutral"];
const TRENDS: readonly Trend[] = ["higher", "lower", "unchanged"];
const VA_POSITIONS: readonly VaPosition[] = [
  "higher",
  "overlap_higher",
  "lower",
  "overlap_lower",
  "unchanged",
];
const VA_WIDTHS: readonly VaWidth[] = ["wider", "average", "narrower"];
const VERDICTS: readonly Verdict[] = ["fulfilled", "partial", "failed"];

export function SideControl({
  rec,
  item,
  label,
  save,
}: {
  rec: LtarRecord;
  item: IntentItemKey;
  label: string;
  save: Save;
}) {
  return (
    <Seg
      value={rec[item]}
      options={SIDES}
      labels={SIDE_LABEL}
      ariaLabel={label}
      onChange={next => save({ [item]: next })}
    />
  );
}

/** Rotation factor sum; a value preselects the side while it is unset. */
export function RotationValue({ rec, save }: { rec: LtarRecord; save: Save }) {
  return (
    <NumField
      integer
      value={rec.rotationFactorValue}
      ariaLabel="rotation factor"
      placeholder="( )"
      className="w-16"
      onSave={value => {
        const side: Side | null =
          rec.rotationFactor === null && value !== null && value !== 0
            ? value > 0
              ? "buyer"
              : "seller"
            : rec.rotationFactor;
        return save({ rotationFactorValue: value, rotationFactor: side });
      }}
    />
  );
}

export function OverallIntentControl({
  rec,
  save,
  size = "sm",
}: {
  rec: LtarRecord;
  save: Save;
  size?: "sm" | "lg";
}) {
  return (
    <Seg
      value={rec.overallIntent}
      options={INTENTS}
      labels={INTENT_LABEL}
      ariaLabel="overall intent"
      size={size}
      onChange={next => save({ overallIntent: next })}
    />
  );
}

/** "suggestion: 高 · 买 3 / 卖 1" (click to adopt) and a neutral ≠ mark. */
export function SuggestionLine({
  rec,
  save,
  className,
}: {
  rec: LtarRecord;
  save: Save;
  className?: string;
}) {
  const s = suggestOverallIntent(rec);
  if (!s) {
    return (
      <p className={cn("text-label", className)}>
        no suggestion · mark an intent item first
      </p>
    );
  }
  const differs = rec.overallIntent !== null && rec.overallIntent !== s.value;
  return (
    <p
      lang="zh"
      className={cn("text-xs text-muted-foreground tabular-nums", className)}
    >
      <button
        type="button"
        onClick={() => save({ overallIntent: s.value })}
        disabled={rec.overallIntent === s.value}
        className="underline-offset-4 hover:underline hover:text-foreground disabled:no-underline disabled:cursor-default"
        title="adopt the suggestion"
      >
        建议 {INTENT_LABEL[s.value]}
      </button>{" "}
      · 买 {s.buyers} / 卖 {s.sellers}
      {differs && (
        <span
          className="ml-2 text-foreground"
          title="your choice differs from the suggestion"
        >
          ≠ 建议
        </span>
      )}
    </p>
  );
}

/** The overall intent as the page's hero numeral-equivalent. */
export function IntentHero({
  rec,
  className,
}: {
  rec: LtarRecord;
  className?: string;
}) {
  return (
    <p
      lang="zh"
      className={cn(
        "text-display",
        !rec.overallIntent && "text-muted-foreground",
        className
      )}
    >
      {rec.overallIntent ? INTENT_LABEL[rec.overallIntent] : "—"}
    </p>
  );
}

export function TrendControl({
  rec,
  field,
  label,
  save,
}: {
  rec: LtarRecord;
  field: "dayVolumeTrend" | "auctionAvgVolumeTrend";
  label: string;
  save: Save;
}) {
  return (
    <Seg
      value={rec[field]}
      options={TRENDS}
      labels={TREND_LABEL}
      ariaLabel={label}
      onChange={next => save({ [field]: next })}
    />
  );
}

export function VolumeValue({
  rec,
  field,
  label,
  save,
}: {
  rec: LtarRecord;
  field: "dayVolume" | "auctionAvgVolume";
  label: string;
  save: Save;
}) {
  return (
    <NumField
      value={rec[field]}
      ariaLabel={label}
      placeholder="( )"
      onSave={value => save({ [field]: value })}
    />
  );
}

export function VaPositionControl({
  rec,
  save,
}: {
  rec: LtarRecord;
  save: Save;
}) {
  return (
    <Seg
      value={rec.vaPosition}
      options={VA_POSITIONS}
      labels={VA_POSITION_LABEL}
      ariaLabel="va position"
      onChange={next => save({ vaPosition: next })}
    />
  );
}

export function VaWidthControl({ rec, save }: { rec: LtarRecord; save: Save }) {
  return (
    <Seg
      value={rec.vaWidth}
      options={VA_WIDTHS}
      labels={VA_WIDTH_LABEL}
      ariaLabel="va width"
      onChange={next => save({ vaWidth: next })}
    />
  );
}

/** Optional VAH / POC / VAL with the ordering rule shown inline. */
export function VaPrices({ rec, save }: { rec: LtarRecord; save: Save }) {
  const error = vaOrderError(rec);
  const field = (key: "vah" | "poc" | "val", label: string) => (
    <label className="flex items-baseline gap-2">
      <span className="text-label">{label}</span>
      <NumField
        value={rec[key]}
        ariaLabel={label}
        onSave={value => save({ [key]: value })}
      />
    </label>
  );
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {field("vah", "vah")}
        {field("poc", "poc")}
        {field("val", "val")}
      </div>
      {error && (
        <p lang="zh" className="text-xs status-loss" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * The same market's previous record: its day, its expectation, and the
 * verdict buttons that write onto it. Clicking the chosen verdict clears it.
 */
export function PrevExpectation({
  rec,
  size = "sm",
  className,
}: {
  rec: LtarRecord;
  size?: "sm" | "lg";
  className?: string;
}) {
  const { href } = useLtarNav();
  const prev = previousRecord(rec);
  if (!prev) {
    return (
      <p className={cn("text-label", className)}>
        no earlier {rec.market.toLowerCase()} record to verify
      </p>
    );
  }
  const text = plainText(prev.expectation);
  return (
    <div className={cn("space-y-3", className)}>
      <p className="text-label">
        previous expectation ·{" "}
        <Link
          href={href(`/ltar/${prev.id}`)}
          className="hover:text-foreground underline-offset-4 hover:underline tabular-nums"
        >
          {prev.tradingDay}
        </Link>
      </p>
      <p
        lang="zh"
        className={cn(
          "leading-relaxed max-w-[65ch]",
          size === "lg" ? "text-base" : "text-sm",
          !text && "text-muted-foreground"
        )}
      >
        {text || "（那天没有写预期）"}
      </p>
      <Seg
        value={prev.verdict}
        options={VERDICTS}
        labels={VERDICT_LABEL}
        ariaLabel="verdict on the previous expectation"
        size={size}
        onChange={next => {
          actions.update(prev.id, { verdict: next });
        }}
      />
    </div>
  );
}

/** This record's own verdict, editable here too. */
export function OwnVerdict({ rec, save }: { rec: LtarRecord; save: Save }) {
  return (
    <div className="flex items-baseline gap-4">
      <span className="text-label">verdict on this expectation</span>
      <Seg
        value={rec.verdict}
        options={VERDICTS}
        labels={VERDICT_LABEL}
        ariaLabel="verdict on this expectation"
        onChange={next => save({ verdict: next })}
      />
    </div>
  );
}
