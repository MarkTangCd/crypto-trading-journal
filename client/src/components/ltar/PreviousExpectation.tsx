import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { EXPECTATION_VERDICTS, EXPECTATION_VERDICT_LABELS } from "@shared/ltar";
import { richTextPlainText } from "@shared/richText";
import type { LtarRecord } from "@shared/types";
import { toast } from "sonner";
import { Link } from "wouter";
import { Segmented } from "./Segmented";

type Previous = Pick<
  LtarRecord,
  "id" | "tradingDay" | "expectation" | "expectationVerdict"
>;

/**
 * The same market's previous record: its day, its expectation, and the
 * verdict on it, written onto that record.
 */
export function PreviousExpectation({
  record,
  previous,
  onSaved,
}: {
  record: LtarRecord;
  previous: Previous | null;
  onSaved: (updatedAt: Date) => void;
}) {
  const utils = trpc.useUtils();
  const update = trpc.ltar.update.useMutation({
    onSuccess: ({ updatedAt }, input) => {
      onSaved(updatedAt);
      utils.ltar.get.invalidate({ id: record.id });
      utils.ltar.get.invalidate({ id: input.id });
      utils.ltar.list.invalidate();
    },
    onError: error => toast.error(error.message || "failed to save verdict"),
  });

  if (!previous) {
    return (
      <p className="text-label border-y border-border py-5">
        no earlier {record.market.toLowerCase()} record to verify
      </p>
    );
  }

  const text = richTextPlainText(previous.expectation);
  return (
    <div className="space-y-3 border-y border-border py-5">
      <p className="text-label">
        previous expectation ·{" "}
        <Link
          href={`/ltar/${previous.id}`}
          className="hover:text-foreground underline-offset-4 hover:underline tabular-nums"
        >
          {previous.tradingDay}
        </Link>
      </p>
      <p
        lang="zh"
        className={cn(
          "text-sm leading-relaxed max-w-[65ch]",
          !text && "text-muted-foreground"
        )}
      >
        {text || "（那天没有写预期）"}
      </p>
      <Segmented
        value={previous.expectationVerdict}
        options={EXPECTATION_VERDICTS}
        labels={EXPECTATION_VERDICT_LABELS}
        ariaLabel="verdict on the previous expectation"
        disabled={update.isPending}
        onChange={next =>
          update.mutate({ id: previous.id, expectationVerdict: next })
        }
      />
    </div>
  );
}
