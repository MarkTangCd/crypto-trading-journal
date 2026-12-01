import { CreateRow } from "@/components/ltar/CreateRow";
import { INPUT_CLASS } from "@/lib/ledger";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import {
  EXPECTATION_VERDICT_LABELS,
  OVERALL_INTENT_LABELS,
  VA_POSITION_LABELS,
} from "@shared/ltar";
import { keepPreviousData } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";

const SEARCH_DEBOUNCE_MS = 300;
const COLUMNS = [
  "trading day",
  "market",
  "overall intent",
  "va position",
  "verdict",
];

export default function Ltar() {
  const [market, setMarket] = useState<string | undefined>(undefined);
  const [query, setQuery] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setQ(query.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: markets } = trpc.ltar.markets.useQuery();
  const { data, isLoading } = trpc.ltar.list.useQuery(
    { market, q: q || undefined },
    { placeholderData: keepPreviousData }
  );
  const summary = data?.summary;
  const rate =
    summary && summary.verified > 0
      ? `${Math.round((summary.fulfilled / summary.verified) * 100)}%`
      : "—";

  return (
    <div className="space-y-10 max-w-5xl">
      <header className="flex flex-wrap items-end justify-between gap-8">
        <div className="space-y-2">
          <h1 className="text-title">ltar</h1>
          <p className="text-label">
            long-term activity record · one market, one trading day
          </p>
        </div>
        <div className="text-right">
          <p className="text-display tabular-nums">{rate}</p>
          <p className="text-label tabular-nums">
            fulfilled · {summary?.fulfilled ?? 0} of {summary?.verified ?? 0}{" "}
            verified
          </p>
        </div>
      </header>

      <CreateRow />

      <div className="flex flex-wrap items-end gap-6 border-b border-border pb-3">
        <div
          className="flex flex-wrap gap-4 text-sm"
          role="group"
          aria-label="market"
        >
          {[undefined, ...(markets ?? [])].map(m => (
            <button
              key={m ?? "all"}
              type="button"
              aria-pressed={market === m}
              onClick={() => setMarket(m)}
              className={cn(
                "underline-offset-4 hover:underline",
                market === m
                  ? "text-foreground underline"
                  : "text-muted-foreground"
              )}
            >
              {m?.toLowerCase() ?? "all"}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="search comments and expectations"
          aria-label="keyword search"
          className={cn(INPUT_CLASS, "w-72 ml-auto placeholder:normal-case")}
        />
      </div>

      {isLoading || !data ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <Loader2
            className="h-6 w-6 animate-spin text-foreground"
            aria-label="loading"
          />
        </div>
      ) : data.rows.length === 0 ? (
        <p className="text-sm py-4">
          {markets?.length === 0
            ? "no records yet. pick a market and a trading day above to write the first one."
            : "nothing matches this filter."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm tabular-nums whitespace-nowrap">
            <thead>
              <tr className="text-left">
                {COLUMNS.map(h => (
                  <th key={h} className="text-label font-normal pb-2 pr-6">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map(r => (
                <tr
                  key={r.id}
                  className="border-t border-border hover:bg-muted/40"
                >
                  <td className="py-3">
                    <Link
                      href={`/ltar/${r.id}`}
                      className="hover:underline underline-offset-4"
                    >
                      {r.tradingDay}
                    </Link>
                  </td>
                  <td className="font-medium">{r.market.toLowerCase()}</td>
                  <td lang="zh">
                    {r.overallIntent
                      ? OVERALL_INTENT_LABELS[r.overallIntent]
                      : "—"}
                  </td>
                  <td lang="zh">
                    {r.vaPosition ? VA_POSITION_LABELS[r.vaPosition] : "—"}
                  </td>
                  <td
                    lang="zh"
                    className={cn(
                      !r.expectationVerdict && "text-muted-foreground"
                    )}
                  >
                    {r.expectationVerdict
                      ? EXPECTATION_VERDICT_LABELS[r.expectationVerdict]
                      : "未验证"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
