import { RichTextEditor } from "@/components/RichTextEditor";
import {
  INTENT_SIDES,
  INTENT_SIDE_LABELS,
  OVERALL_INTENTS,
  OVERALL_INTENT_LABELS,
  suggestOverallIntent,
  type IntentSide,
} from "@shared/ltar";
import { isEmptyDoc } from "@shared/richText";
import type { LtarRecord } from "@shared/types";
import { Block } from "./Block";
import { CommentRow, LedgerRow } from "./Ledger";
import { NumField } from "./NumField";
import { Segmented } from "./Segmented";
import { useLtarUpdate } from "./useLtarUpdate";

const INTENT_ITEMS = [
  { key: "rotationFactor", label: "震荡因子", en: "rotation factor" },
  { key: "rangeExtension", label: "区间延伸", en: "range extension" },
  { key: "tails", label: "影线", en: "tails" },
  { key: "compositeDay", label: "买方/卖方复合交易日", en: "composite day" },
] as const;

/** 意愿方向: four intent items, the sum line with the overall intent. */
export function IntentBlock({
  record,
  onSaved,
}: {
  record: LtarRecord;
  onSaved: (updatedAt: Date) => void;
}) {
  const { update, autosave } = useLtarUpdate(record.id, onSaved);
  const { suggestion, buyer, seller } = suggestOverallIntent(record);
  const differs =
    record.overallIntent !== null &&
    suggestion !== null &&
    record.overallIntent !== suggestion;

  // A rotation value preselects the side while it is unset.
  const saveRotationValue = (value: number | null) => {
    let side: IntentSide | null = record.rotationFactor;
    if (side === null && value !== null && value !== 0) {
      side = value > 0 ? "buyer" : "seller";
    }
    return update.mutateAsync({
      id: record.id,
      rotationFactorValue: value,
      rotationFactor: side,
    });
  };

  return (
    <Block title="意愿方向" en="intent">
      {INTENT_ITEMS.map(item => (
        <LedgerRow
          key={item.key}
          label={item.label}
          en={item.en}
          figure={
            item.key === "rotationFactor" && (
              <NumField
                kind="integer"
                value={record.rotationFactorValue}
                ariaLabel="rotation factor value"
                placeholder="( )"
                className="w-16"
                onSave={saveRotationValue}
              />
            )
          }
        >
          <Segmented
            value={record[item.key]}
            options={INTENT_SIDES}
            labels={INTENT_SIDE_LABELS}
            ariaLabel={item.en}
            disabled={update.isPending}
            onChange={next =>
              update.mutate({ id: record.id, [item.key]: next })
            }
          />
        </LedgerRow>
      ))}

      {/* The sum line: a double rule, then the overall intent at display scale. */}
      <div className="border-t-[3px] border-double border-foreground mt-px grid grid-cols-[13rem_1fr_auto] items-end gap-x-6 py-5 max-md:grid-cols-1 max-md:gap-y-3">
        <div>
          <p lang="zh" className="text-sm">
            整体意愿方向
          </p>
          <p className="text-label">overall intent</p>
        </div>
        <div className="space-y-3">
          <Segmented
            value={record.overallIntent}
            options={OVERALL_INTENTS}
            labels={OVERALL_INTENT_LABELS}
            ariaLabel="overall intent"
            disabled={update.isPending}
            onChange={next =>
              update.mutate({ id: record.id, overallIntent: next })
            }
          />
          {suggestion === null ? (
            <p className="text-label">
              no suggestion · mark an intent item first
            </p>
          ) : (
            <p lang="zh" className="text-xs text-muted-foreground tabular-nums">
              <button
                type="button"
                title="adopt the suggestion"
                disabled={
                  update.isPending || record.overallIntent === suggestion
                }
                onClick={() =>
                  update.mutate({ id: record.id, overallIntent: suggestion })
                }
                className="underline-offset-4 hover:underline hover:text-foreground disabled:no-underline disabled:cursor-default"
              >
                建议 {OVERALL_INTENT_LABELS[suggestion]}
              </button>{" "}
              · 买 {buyer} / 卖 {seller}
              {differs && (
                <span
                  className="ml-2 text-foreground"
                  title="your choice differs from the suggestion"
                >
                  ≠ 建议
                </span>
              )}
            </p>
          )}
        </div>
        {/* Not cn(): tailwind-merge drops text-display next to a text-* color. */}
        <p
          lang="zh"
          className={`text-display md:text-right ${record.overallIntent === null ? "text-muted-foreground" : ""}`}
        >
          {record.overallIntent === null
            ? "—"
            : OVERALL_INTENT_LABELS[record.overallIntent]}
        </p>
      </div>

      <CommentRow label="评论 · intent comment">
        <RichTextEditor
          owner={{ kind: "ltar_record", id: record.id }}
          content={record.intentComment}
          editable
          allowImages={false}
          onSave={doc =>
            autosave.mutate({
              id: record.id,
              intentComment: isEmptyDoc(doc) ? null : doc,
            })
          }
          placeholder="盘面语境：延伸发生在什么时段，影线留在哪里……"
        />
      </CommentRow>
    </Block>
  );
}
