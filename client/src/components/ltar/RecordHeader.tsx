import { INPUT_CLASS } from "@/lib/ledger";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { LTAR_MARKET_MAX, isTradingDay, normalizeMarket } from "@shared/ltar";
import { utc8Parts } from "@shared/time";
import type { LtarRecord } from "@shared/types";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

const LINK = "text-label hover:text-foreground transition-colors";

/** Back link, market and trading day (saved on blur), saved mark. */
export function RecordHeader({
  record,
  savedAt,
  onSaved,
}: {
  record: LtarRecord;
  savedAt: Date | null;
  onSaved: (updatedAt: Date) => void;
}) {
  const utils = trpc.useUtils();
  // Drafts are null while the field shows the stored value.
  const [market, setMarket] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);

  const update = trpc.ltar.update.useMutation({
    onSuccess: async ({ updatedAt }) => {
      onSaved(updatedAt);
      await Promise.all([
        utils.ltar.get.invalidate({ id: record.id }),
        utils.ltar.list.invalidate(),
        utils.ltar.markets.invalidate(),
      ]);
    },
    onError: (error, input) => {
      toast.error(
        error.data?.code === "CONFLICT"
          ? `${input.market ?? record.market} ${input.tradingDay ?? record.tradingDay} 已有记录`
          : error.message || "failed to save record"
      );
    },
    // Back to the stored value: the new one on success, the old on failure.
    onSettled: () => {
      setMarket(null);
      setDay(null);
    },
  });

  const saveMarket = () => {
    if (market === null) return;
    const next = normalizeMarket(market);
    if (next === "" || next === record.market) return setMarket(null);
    update.mutate({ id: record.id, market: next });
  };

  const saveDay = () => {
    if (day === null) return;
    if (!isTradingDay(day) || day === record.tradingDay) return setDay(null);
    update.mutate({ id: record.id, tradingDay: day });
  };

  return (
    <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
      <div className="flex w-full items-baseline justify-between gap-4">
        <Link href="/ltar" className={LINK}>
          ← ltar
        </Link>
        <span className="text-label tabular-nums" aria-live="polite">
          saved {utc8Parts(savedAt ?? record.updatedAt).hhmm}
        </span>
      </div>
      <label className="space-y-1">
        <span className="text-label block">market</span>
        <input
          value={market ?? record.market}
          maxLength={LTAR_MARKET_MAX}
          onChange={event => setMarket(event.target.value.toUpperCase())}
          onBlur={saveMarket}
          onKeyDown={event => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          aria-label="market"
          className={cn(INPUT_CLASS, "text-heading w-56 py-0")}
        />
      </label>
      <label className="space-y-1">
        <span className="text-label block">trading day</span>
        <input
          type="date"
          value={day ?? record.tradingDay}
          onChange={event => setDay(event.target.value)}
          onBlur={saveDay}
          aria-label="trading day"
          className={cn(INPUT_CLASS, "tabular-nums w-40")}
        />
      </label>
    </div>
  );
}
