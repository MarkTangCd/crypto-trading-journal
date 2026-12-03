import { SELECT_CLASS, fmtDayTime } from "@/lib/ledger";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { toast } from "sonner";

const LINK = "text-label hover:text-foreground transition-colors";

type Side = "long" | "short";

export type ExecutedEntry = {
  id: number;
  reviewedAt: Date | null;
  sides: Side[];
  executedPlan: { id: number; createdAt: Date; closedAt: Date | null } | null;
  executedScenario: {
    id: number;
    letter: string;
    name: string;
    side: Side;
    primaryTimeFrame: string;
    outcome: "triggered" | "invalidated" | null;
  } | null;
};

type PlanLike = { createdAt: Date; closedAt: Date | null };
type ScenarioLike = {
  letter: string;
  name: string;
  side: Side;
  primaryTimeFrame: string;
};

const planLabel = (plan: PlanLike) =>
  `${fmtDayTime(plan.createdAt)} · ${plan.closedAt === null ? "open" : "closed"}`;

const scenarioLabel = (scenario: ScenarioLike) =>
  `${scenario.letter} · ${scenario.name} · ${scenario.side} ${scenario.primaryTimeFrame}`;

const toId = (value: string) => (value === "" ? null : Number(value));

/** Two grid cells: executed plan and scenario, with the link and mismatch. */
export function ExecutedPlanSelects({
  entry,
  onSaved,
}: {
  entry: ExecutedEntry;
  onSaved: (updatedAt: Date) => void;
}) {
  const utils = trpc.useUtils();
  const editable = entry.reviewedAt === null;
  const { data: plans } = trpc.journal.executablePlans.useQuery(
    { id: entry.id },
    { enabled: editable }
  );

  const save = trpc.journal.setExecutedPlan.useMutation({
    onSuccess: ({ updatedAt }) => {
      onSaved(updatedAt);
      return Promise.all([
        utils.journal.get.invalidate({ id: entry.id }),
        utils.plan.get.invalidate(),
      ]);
    },
    onError: error => {
      toast.error(error.message || "failed to save executed plan");
    },
  });

  const plan = entry.executedPlan;
  const scenario = entry.executedScenario;
  const scenarios = plans?.find(p => p.id === plan?.id)?.scenarios ?? [];
  const mismatch = scenario
    ? entry.sides.filter(side => side !== scenario.side)
    : [];
  const busy = !plans || save.isPending;
  const selectClass = cn(
    SELECT_CLASS,
    "disabled:border-transparent disabled:cursor-default"
  );

  return (
    <>
      <div className="space-y-2">
        <label className="space-y-2 block">
          <span className="text-label block">executed plan</span>
          {editable ? (
            <select
              value={plan?.id ?? ""}
              disabled={busy}
              onChange={event =>
                save.mutate({
                  id: entry.id,
                  planId: toId(event.target.value),
                  scenarioId: null,
                })
              }
              className={selectClass}
            >
              <option value="">—</option>
              {(plans ?? []).map(option => (
                <option key={option.id} value={option.id}>
                  {planLabel(option)}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-sm py-1.5 tabular-nums">
              {plan ? planLabel(plan) : "—"}
            </p>
          )}
        </label>
        {plan && (
          <Link href={`/plans/${plan.id}`} className={LINK}>
            → open plan
          </Link>
        )}
      </div>

      <div className="space-y-2">
        <label className="space-y-2 block">
          <span className="text-label block">scenario</span>
          {editable ? (
            <select
              value={scenario?.id ?? ""}
              disabled={busy || !plan}
              onChange={event =>
                save.mutate({
                  id: entry.id,
                  planId: plan?.id ?? null,
                  scenarioId: toId(event.target.value),
                })
              }
              className={selectClass}
            >
              <option value="">—</option>
              {scenarios.map(option => (
                <option key={option.id} value={option.id}>
                  {scenarioLabel(option)}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-sm py-1.5">
              {scenario ? scenarioLabel(scenario) : "—"}
            </p>
          )}
        </label>
        {mismatch.length > 0 && (
          <p className="text-label">≠ trades {mismatch.join(" / ")}</p>
        )}
      </div>
    </>
  );
}

/** The executed plan's outcome under the actual r formula; null with no plan. */
export function ExecutedOutcomeLine({ entry }: { entry: ExecutedEntry }) {
  const plan = entry.executedPlan;
  const scenario = entry.executedScenario;
  if (!plan) return null;
  if (!scenario) {
    return (
      <p className="text-label tabular-nums">
        plan {fmtDayTime(plan.createdAt)} · no scenario
      </p>
    );
  }
  const result =
    plan.closedAt === null
      ? "plan still open"
      : scenario.outcome === "triggered"
        ? "✓ triggered"
        : "✗ invalidated";
  return (
    <p className="text-label">
      scenario {scenario.letter} · {scenario.side} · {result}
    </p>
  );
}
