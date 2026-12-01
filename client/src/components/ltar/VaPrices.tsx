import { INPUT_CLASS } from "@/lib/ledger";
import { cn } from "@/lib/utils";
import type { LtarRecord } from "@shared/types";
import { useState } from "react";
import { toast } from "sonner";
import { parseNum } from "./NumField";

type PriceKey = "vah" | "poc" | "val";
type Prices = Record<PriceKey, number | null>;

const PRICE_KEYS: readonly PriceKey[] = ["vah", "poc", "val"];
const NO_DRAFTS: Record<PriceKey, string | null> = {
  vah: null,
  poc: null,
  val: null,
};

function inOrder({ vah, poc, val }: Prices): boolean {
  if (vah === null || poc === null || val === null) return true;
  return val <= poc && poc <= vah;
}

/**
 * VAH / POC / VAL saved on blur. The order VAL ≤ POC ≤ VAH is checked on
 * the drafts merged with the stored values; an out-of-order set stays as
 * drafts with the rule shown, and nothing is sent.
 */
export function VaPrices({
  record,
  save,
}: {
  record: LtarRecord;
  save: (patch: Partial<Prices>) => Promise<unknown>;
}) {
  const [drafts, setDrafts] = useState(NO_DRAFTS);

  // Drafts that parse override the stored values.
  const merged = {} as Prices;
  for (const key of PRICE_KEYS) {
    const draft = drafts[key];
    const parsed = draft === null ? undefined : parseNum(draft, "positive");
    merged[key] = parsed === undefined ? record[key] : parsed;
  }
  const ordered = inOrder(merged);

  const commit = (key: PriceKey) => {
    const draft = drafts[key];
    if (draft === null) return;
    if (parseNum(draft, "positive") === undefined) {
      toast.error(`${key}: not a number > 0`);
      return setDrafts(d => ({ ...d, [key]: null }));
    }
    if (!ordered) return;
    const patch: Partial<Prices> = {};
    for (const k of PRICE_KEYS) {
      if (merged[k] !== record[k]) patch[k] = merged[k];
    }
    if (Object.keys(patch).length === 0) return setDrafts(NO_DRAFTS);
    // Failures are toasted by the caller's mutation; either way, revert to
    // the stored values, keeping drafts typed while the save was in flight.
    const sent = drafts;
    const clear = () =>
      setDrafts(d => {
        const next = { ...d };
        for (const k of PRICE_KEYS) if (d[k] === sent[k]) next[k] = null;
        return next;
      });
    save(patch).then(clear, clear);
  };

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {PRICE_KEYS.map(key => (
          <label key={key} className="flex items-baseline gap-2">
            <span className="text-label">{key}</span>
            <input
              inputMode="decimal"
              aria-label={key}
              value={drafts[key] ?? (record[key] === null ? "" : record[key])}
              onChange={event =>
                setDrafts(d => ({ ...d, [key]: event.target.value }))
              }
              onBlur={() => commit(key)}
              onKeyDown={event => {
                if (event.key === "Enter") event.currentTarget.blur();
              }}
              className={cn(INPUT_CLASS, "tabular-nums w-24")}
            />
          </label>
        ))}
      </div>
      {!ordered && (
        <p lang="zh" className="text-xs status-loss" role="alert">
          需满足 VAL ≤ POC ≤ VAH
        </p>
      )}
    </div>
  );
}
