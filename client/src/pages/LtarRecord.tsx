import { ImageSlot } from "@/components/journal/ImageSlot";
import { ExpectationBlock } from "@/components/ltar/ExpectationBlock";
import { IntentBlock } from "@/components/ltar/IntentBlock";
import { PerformanceBlock } from "@/components/ltar/PerformanceBlock";
import { PreviousExpectation } from "@/components/ltar/PreviousExpectation";
import { RecordHeader } from "@/components/ltar/RecordHeader";
import { trpc } from "@/lib/trpc";
import type { LtarRecord as LtarRecordRow } from "@shared/types";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "wouter";

export default function LtarRecord() {
  const params = useParams<{ id: string }>();
  const recordId = parseInt(params.id || "0");
  const { data, isLoading, error } = trpc.ltar.get.useQuery(
    { id: recordId },
    { enabled: recordId > 0, retry: false }
  );

  if (recordId > 0 && isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2
          className="h-6 w-6 animate-spin text-foreground"
          aria-label="loading"
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4 max-w-3xl">
        <p className="text-title">
          {!error || error.data?.code === "NOT_FOUND"
            ? "ltar record not found"
            : "failed to load ltar record"}
        </p>
        <Link
          href="/ltar"
          className="text-label hover:text-foreground transition-colors"
        >
          ← ltar
        </Link>
      </div>
    );
  }

  // Keyed so drafts and editors start fresh on another record.
  return <RecordPage key={data.record.id} {...data} />;
}

function RecordPage({
  record,
  previous,
}: {
  record: LtarRecordRow;
  previous: Pick<
    LtarRecordRow,
    "id" | "tradingDay" | "expectation" | "expectationVerdict"
  > | null;
}) {
  const utils = trpc.useUtils();
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  // ImageSlot toasts failures; these only refresh the record.
  const onImageSaved = () => {
    setSavedAt(new Date());
    return utils.ltar.get.invalidate({ id: record.id });
  };
  const addImage = trpc.ltar.addChartImage.useMutation({
    onSuccess: onImageSaved,
  });
  const removeImage = trpc.ltar.removeChartImage.useMutation({
    onSuccess: onImageSaved,
  });

  return (
    <div className="max-w-5xl space-y-10 pb-24">
      <div className="space-y-5">
        <RecordHeader record={record} savedAt={savedAt} onSaved={setSavedAt} />
        <ImageSlot
          imageIds={record.chartImageIds}
          owner={{ kind: "ltar_record", id: record.id }}
          editable
          onAdd={imageId => addImage.mutateAsync({ id: record.id, imageId })}
          onRemove={imageId =>
            removeImage.mutateAsync({ id: record.id, imageId })
          }
        />
      </div>

      <PreviousExpectation
        record={record}
        previous={previous}
        onSaved={setSavedAt}
      />

      <IntentBlock record={record} onSaved={setSavedAt} />

      <PerformanceBlock record={record} onSaved={setSavedAt} />

      <ExpectationBlock record={record} onSaved={setSavedAt} />
    </div>
  );
}
