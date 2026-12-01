import { RichTextEditor } from "@/components/RichTextEditor";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { trpc } from "@/lib/trpc";
import { EXPECTATION_VERDICTS, EXPECTATION_VERDICT_LABELS } from "@shared/ltar";
import { isEmptyDoc } from "@shared/richText";
import type { LtarRecord } from "@shared/types";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { Block } from "./Block";
import { Segmented } from "./Segmented";
import { useLtarUpdate } from "./useLtarUpdate";

/** 预期结果: the written expectation, its verdict, and delete. */
export function ExpectationBlock({
  record,
  onSaved,
}: {
  record: LtarRecord;
  onSaved: (updatedAt: Date) => void;
}) {
  const { update, autosave } = useLtarUpdate(record.id, onSaved);

  return (
    <Block title="预期结果" en="expectation">
      <div className="py-4 border-b border-border">
        <RichTextEditor
          owner={{ kind: "ltar_record", id: record.id }}
          content={record.expectation}
          editable
          allowImages={false}
          onSave={doc =>
            autosave.mutate({
              id: record.id,
              expectation: isEmptyDoc(doc) ? null : doc,
            })
          }
          placeholder="若守住昨日 VAH 则延续上行……"
          className="text-base"
        />
      </div>
      <div className="py-4 flex flex-wrap items-baseline justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-4">
          <span className="text-label">verdict on this expectation</span>
          <Segmented
            value={record.expectationVerdict}
            options={EXPECTATION_VERDICTS}
            labels={EXPECTATION_VERDICT_LABELS}
            ariaLabel="verdict on this expectation"
            disabled={update.isPending}
            onChange={next =>
              update.mutate({ id: record.id, expectationVerdict: next })
            }
          />
        </div>
        <DeleteRecord record={record} />
      </div>
    </Block>
  );
}

function DeleteRecord({ record }: { record: LtarRecord }) {
  const utils = trpc.useUtils();
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(false);

  const remove = trpc.ltar.delete.useMutation({
    onSuccess: () => {
      setLocation("/ltar");
      // Mark stale without refetching: the record no longer exists.
      utils.ltar.get.invalidate(undefined, { refetchType: "none" });
      utils.ltar.list.invalidate();
      utils.ltar.markets.invalidate();
      utils.plugin.state.invalidate();
    },
    onError: error => toast.error(error.message || "failed to delete record"),
  });

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-label hover:text-foreground transition-colors"
      >
        delete record
      </button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>delete this record?</AlertDialogTitle>
            <AlertDialogDescription lang="zh">
              删除 {record.market} {record.tradingDay}{" "}
              的记录及其截图，无法恢复。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={remove.isPending}
              onClick={() => remove.mutate({ id: record.id })}
            >
              delete record
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
