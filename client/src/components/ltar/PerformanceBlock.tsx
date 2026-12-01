import { RichTextEditor } from "@/components/RichTextEditor";
import {
  VA_POSITIONS,
  VA_POSITION_LABELS,
  VA_WIDTHS,
  VA_WIDTH_LABELS,
  VOLUME_TRENDS,
  VOLUME_TREND_LABELS,
} from "@shared/ltar";
import { isEmptyDoc } from "@shared/richText";
import type { LtarRecord } from "@shared/types";
import { Block } from "./Block";
import { CommentRow, LedgerRow } from "./Ledger";
import { NumField } from "./NumField";
import { Segmented } from "./Segmented";
import { useLtarUpdate } from "./useLtarUpdate";
import { VaPrices } from "./VaPrices";

const VOLUME_ROWS = [
  {
    label: "成交量 · 当日",
    en: "day volume",
    value: "dayVolume",
    trend: "dayVolumeTrend",
  },
  {
    label: "成交量 · 竞价平均",
    en: "auction average",
    value: "auctionAvgVolume",
    trend: "auctionAvgVolumeTrend",
  },
] as const;

/** 方向性表现: volumes, value area position, prices and width. */
export function PerformanceBlock({
  record,
  onSaved,
}: {
  record: LtarRecord;
  onSaved: (updatedAt: Date) => void;
}) {
  const { update, autosave } = useLtarUpdate(record.id, onSaved);

  return (
    <Block title="方向性表现" en="performance">
      {VOLUME_ROWS.map(row => (
        <LedgerRow
          key={row.value}
          label={row.label}
          en={row.en}
          figure={
            <NumField
              kind="nonnegative"
              value={record[row.value]}
              ariaLabel={row.en}
              placeholder="( )"
              onSave={value =>
                update.mutateAsync({ id: record.id, [row.value]: value })
              }
            />
          }
        >
          <Segmented
            value={record[row.trend]}
            options={VOLUME_TRENDS}
            labels={VOLUME_TREND_LABELS}
            ariaLabel={`${row.en} trend`}
            disabled={update.isPending}
            onChange={next =>
              update.mutate({ id: record.id, [row.trend]: next })
            }
          />
        </LedgerRow>
      ))}
      <LedgerRow label="价值区间定位" en="va position">
        <Segmented
          value={record.vaPosition}
          options={VA_POSITIONS}
          labels={VA_POSITION_LABELS}
          ariaLabel="va position"
          disabled={update.isPending}
          onChange={next => update.mutate({ id: record.id, vaPosition: next })}
        />
      </LedgerRow>
      <LedgerRow label="当日 VAH / POC / VAL" en="optional prices">
        <VaPrices
          record={record}
          save={patch => update.mutateAsync({ id: record.id, ...patch })}
        />
      </LedgerRow>
      <LedgerRow label="价值区间宽度" en="va width">
        <Segmented
          value={record.vaWidth}
          options={VA_WIDTHS}
          labels={VA_WIDTH_LABELS}
          ariaLabel="va width"
          disabled={update.isPending}
          onChange={next => update.mutate({ id: record.id, vaWidth: next })}
        />
      </LedgerRow>

      <CommentRow label="评论 · performance comment">
        <RichTextEditor
          owner={{ kind: "ltar_record", id: record.id }}
          content={record.performanceComment}
          editable
          allowImages={false}
          onSave={doc =>
            autosave.mutate({
              id: record.id,
              performanceComment: isEmptyDoc(doc) ? null : doc,
            })
          }
          placeholder="推进是否顺畅？意愿强表现弱（吸收 / 衰竭），或意愿弱表现强？"
        />
      </CommentRow>
    </Block>
  );
}
