import { INPUT_CLASS } from "@/lib/ledger";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { utc8DayKey } from "@shared/time";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

/** Market + trading day -> the record for that pair, new or existing. */
export function CreateRow() {
  const utils = trpc.useUtils();
  const [, setLocation] = useLocation();
  const { data: markets } = trpc.ltar.markets.useQuery();
  // null until the trader types: defaults to the latest market.
  const [typed, setTyped] = useState<string | null>(null);
  const [day, setDay] = useState(() => utc8DayKey(Date.now()));
  const market = typed ?? markets?.[0] ?? "";

  const create = trpc.ltar.create.useMutation({
    onSuccess: ({ id, existed }, input) => {
      if (existed) {
        toast(
          `已有 ${input.market.trim().toUpperCase()} ${input.tradingDay} 的记录`
        );
      } else {
        utils.ltar.list.invalidate();
        utils.ltar.markets.invalidate();
      }
      setLocation(`/ltar/${id}`);
    },
    onError: error => toast.error(error.message || "failed to create record"),
  });

  const canSubmit = market.trim() !== "" && day !== "" && !create.isPending;

  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        if (canSubmit) create.mutate({ market, tradingDay: day });
      }}
      className="flex flex-wrap items-end gap-6"
    >
      <label className="space-y-1 w-48">
        <span className="text-label block">market</span>
        <input
          value={market}
          onChange={event => setTyped(event.target.value.toUpperCase())}
          list="ltar-markets"
          placeholder="e.g. BTCUSDT"
          className={cn(INPUT_CLASS, "placeholder:normal-case")}
        />
      </label>
      <datalist id="ltar-markets">
        {markets?.map(m => (
          <option key={m} value={m} />
        ))}
      </datalist>
      <label className="space-y-1">
        <span className="text-label block">trading day</span>
        <input
          type="date"
          value={day}
          onChange={event => setDay(event.target.value)}
          className={cn(INPUT_CLASS, "tabular-nums w-40")}
        />
      </label>
      <button
        type="submit"
        disabled={!canSubmit}
        className="text-label hover:text-foreground transition-colors disabled:opacity-50 whitespace-nowrap pb-1.5"
      >
        new record →
      </button>
    </form>
  );
}
