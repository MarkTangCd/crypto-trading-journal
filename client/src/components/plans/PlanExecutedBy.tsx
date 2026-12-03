import { SectionHeader, fmtDayTime, fmtMoney, toneClass } from "@/lib/ledger";
import { Link } from "wouter";

type Execution = {
  id: number;
  date: number | null;
  sides: ("long" | "short")[];
  scenarioId: number | null;
  netPnlUsd: number;
  openTradeCount: number;
  state: "unreviewed" | "reviewed";
};

function stateWord(execution: Execution): string {
  if (execution.state === "reviewed") return "reviewed";
  return execution.openTradeCount > 0
    ? `${execution.openTradeCount} open`
    : "to review";
}

function Pnl({ value }: { value: number }) {
  const tone = value > 0 ? "win" : value < 0 ? "loss" : undefined;
  return (
    <span className={toneClass(tone)}>
      {value >= 0 ? "+" : "-"}${fmtMoney(Math.abs(value))}
    </span>
  );
}

/**
 * Journal entries naming the plan as executed, date desc; omitted when none.
 * Scenario letters follow the plan's scenarios in id order.
 */
export function PlanExecutedBy({
  executedBy,
  scenarioIds,
}: {
  executedBy: Execution[];
  /** The plan's scenario ids in id order */
  scenarioIds: number[];
}) {
  if (executedBy.length === 0) return null;

  const letter = (scenarioId: number | null) => {
    const index = scenarioId === null ? -1 : scenarioIds.indexOf(scenarioId);
    return index === -1 ? "—" : String.fromCharCode(97 + index);
  };

  return (
    <section aria-labelledby="executed-by-label" className="space-y-2">
      <SectionHeader id="executed-by-label">
        executed by · {executedBy.length}
      </SectionHeader>
      <ul className="overflow-x-auto text-sm tabular-nums">
        {executedBy.map(execution => (
          <li
            key={execution.id}
            className="grid grid-cols-[7.5rem_7.5rem_1.5rem_1fr_6rem_1rem] gap-x-4 items-baseline py-3 border-b border-border whitespace-nowrap"
          >
            <span>
              {execution.date === null ? "—" : fmtDayTime(execution.date)}
            </span>
            <span>{execution.sides.join(" / ")}</span>
            <span>{letter(execution.scenarioId)}</span>
            <span className="text-right">
              {execution.openTradeCount > 0 ? (
                "—"
              ) : (
                <Pnl value={execution.netPnlUsd} />
              )}
            </span>
            <span
              className={
                execution.state === "reviewed" ? "text-muted-foreground" : ""
              }
            >
              {stateWord(execution)}
            </span>
            <Link
              href={`/journal/${execution.id}`}
              aria-label={`open journal entry ${execution.date === null ? execution.id : fmtDayTime(execution.date)}`}
              className="text-label hover:text-foreground"
            >
              →
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
