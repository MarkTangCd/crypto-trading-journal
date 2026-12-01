// PROTOTYPE (TASK-109). Variant A — ledger with sum line. The book's form
// set as one ledger: each item a row (label · control · figure), the four
// intent rows closed by a double rule and the overall intent as the sum, in
// display scale. Screenshots live in one chart slot in the header.
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import {
  IntentHero,
  OverallIntentControl,
  OwnVerdict,
  PrevExpectation,
  RotationValue,
  SideControl,
  SuggestionLine,
  TrendControl,
  VaPositionControl,
  VaPrices,
  VaWidthControl,
  VolumeValue,
} from "./parts";
import {
  DeleteRecord,
  RecordTopBar,
  RichField,
  ShotSlot,
  useRecordSave,
} from "./shared";
import { INTENT_ITEMS, type LtarRecord } from "./store";

function Row({
  label,
  en,
  children,
  figure,
}: {
  label: string;
  en: string;
  children: ReactNode;
  figure?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[13rem_1fr_7rem] items-center gap-x-6 py-3 border-b border-border max-md:grid-cols-1 max-md:gap-y-2">
      <div>
        <p lang="zh" className="text-sm">
          {label}
        </p>
        <p className="text-label">{en}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
      <div className="md:text-right">{figure}</div>
    </div>
  );
}

function Block({
  title,
  en,
  children,
}: {
  title: string;
  en: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-0">
      <h2 className="flex items-baseline gap-3 pb-3 border-b border-foreground">
        <span lang="zh" className="text-base font-medium">
          {title}
        </span>
        <span className="text-label">{en}</span>
      </h2>
      {children}
    </section>
  );
}

function CommentRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[13rem_1fr] gap-x-6 py-4 border-b border-border max-md:grid-cols-1">
      <p className="text-label pt-1">{label}</p>
      <div className="min-h-[3rem]">{children}</div>
    </div>
  );
}

export function RecordA({ rec }: { rec: LtarRecord }) {
  const { save, savedAt } = useRecordSave(rec.id);
  return (
    <div className="max-w-5xl space-y-10 pb-24">
      <div className="space-y-5">
        <RecordTopBar rec={rec} savedAt={savedAt} save={save} />
        <ShotSlot
          shots={rec.shots}
          onChange={shots => save({ shots })}
          thumbClassName="h-40"
        />
      </div>

      <PrevExpectation rec={rec} className="border-y border-border py-5" />

      <Block title="意愿方向" en="intent">
        {INTENT_ITEMS.map(item => (
          <Row
            key={item.key}
            label={item.label}
            en={item.en}
            figure={
              item.key === "rotationFactor" ? (
                <RotationValue rec={rec} save={save} />
              ) : null
            }
          >
            <SideControl
              rec={rec}
              item={item.key}
              label={item.en}
              save={save}
            />
          </Row>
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
            <OverallIntentControl rec={rec} save={save} />
            <SuggestionLine rec={rec} save={save} />
          </div>
          <IntentHero rec={rec} className="md:text-right" />
        </div>
        <CommentRow label="评论 · intent comment">
          <RichField
            value={rec.intentComment}
            onSave={doc => save({ intentComment: doc })}
            placeholder="盘面语境：延伸发生在什么时段，影线留在哪里……"
          />
        </CommentRow>
      </Block>

      <Block title="方向性表现" en="performance">
        <Row
          label="成交量 · 当日"
          en="day volume"
          figure={
            <VolumeValue
              rec={rec}
              field="dayVolume"
              label="day volume"
              save={save}
            />
          }
        >
          <TrendControl
            rec={rec}
            field="dayVolumeTrend"
            label="day volume trend"
            save={save}
          />
        </Row>
        <Row
          label="成交量 · 竞价平均"
          en="auction average"
          figure={
            <VolumeValue
              rec={rec}
              field="auctionAvgVolume"
              label="auction average volume"
              save={save}
            />
          }
        >
          <TrendControl
            rec={rec}
            field="auctionAvgVolumeTrend"
            label="auction average trend"
            save={save}
          />
        </Row>
        <Row label="价值区间定位" en="va position">
          <VaPositionControl rec={rec} save={save} />
        </Row>
        <Row label="当日 VAH / POC / VAL" en="optional prices">
          <VaPrices rec={rec} save={save} />
        </Row>
        <Row label="价值区间宽度" en="va width">
          <VaWidthControl rec={rec} save={save} />
        </Row>
        <CommentRow label="评论 · performance comment">
          <RichField
            value={rec.performanceComment}
            onSave={doc => save({ performanceComment: doc })}
            placeholder="推进是否顺畅？意愿强表现弱（吸收 / 衰竭），或意愿弱表现强？"
          />
        </CommentRow>
      </Block>

      <Block title="预期结果" en="expectation">
        <div className="py-4 border-b border-border">
          <RichField
            value={rec.expectation}
            onSave={doc => save({ expectation: doc })}
            placeholder="若守住昨日 VAH 则延续上行……"
            className="text-base"
          />
        </div>
        <div
          className={cn(
            "py-4 flex justify-between items-baseline flex-wrap gap-4"
          )}
        >
          <OwnVerdict rec={rec} save={save} />
          <DeleteRecord rec={rec} />
        </div>
      </Block>
    </div>
  );
}
