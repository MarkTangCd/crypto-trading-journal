// PROTOTYPE (TASK-109). Variant B — facing pages. Intent on the left page
// under the overall intent hero, performance on the right; the bottom spread
// pairs yesterday's expectation (verdict) with today's. No separate chart
// slot: screenshots are pasted inside each comment.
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
import { DeleteRecord, RecordTopBar, RichField, useRecordSave } from "./shared";
import { INTENT_ITEMS, type LtarRecord } from "./store";

function Item({
  label,
  en,
  children,
}: {
  label: string;
  en: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <p className="flex items-baseline gap-2">
        <span lang="zh" className="text-sm">
          {label}
        </span>
        <span className="text-label">{en}</span>
      </p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

function PageHead({ title, en }: { title: string; en: string }) {
  return (
    <h2 className="flex items-baseline gap-3">
      <span lang="zh" className="text-base font-medium">
        {title}
      </span>
      <span className="text-label">{en}</span>
    </h2>
  );
}

export function RecordB({ rec }: { rec: LtarRecord }) {
  const { save, savedAt } = useRecordSave(rec.id);
  return (
    <div className="max-w-6xl space-y-10 pb-24">
      <RecordTopBar rec={rec} savedAt={savedAt} save={save} />

      <div className="grid lg:grid-cols-2 lg:divide-x divide-border border-y border-border">
        <section className="space-y-8 py-8 lg:pr-10">
          <PageHead title="意愿方向" en="intent" />
          <div className="space-y-3">
            <IntentHero rec={rec} />
            <OverallIntentControl rec={rec} save={save} />
            <SuggestionLine rec={rec} save={save} />
          </div>
          <div className="space-y-5 pt-6 border-t border-border">
            {INTENT_ITEMS.map(item => (
              <Item key={item.key} label={item.label} en={item.en}>
                <SideControl
                  rec={rec}
                  item={item.key}
                  label={item.en}
                  save={save}
                />
                {item.key === "rotationFactor" && (
                  <RotationValue rec={rec} save={save} />
                )}
              </Item>
            ))}
          </div>
          <div className="space-y-2 pt-6 border-t border-border">
            <p className="text-label">intent comment · paste charts inline</p>
            <RichField
              allowImages
              value={rec.intentComment}
              onSave={doc => save({ intentComment: doc })}
              placeholder="盘面语境、截图……"
            />
          </div>
        </section>

        <section className="space-y-8 py-8 lg:pl-10">
          <PageHead title="方向性表现" en="performance" />
          <div className="space-y-5">
            <Item label="成交量 · 当日" en="day volume">
              <TrendControl
                rec={rec}
                field="dayVolumeTrend"
                label="day volume trend"
                save={save}
              />
              <VolumeValue
                rec={rec}
                field="dayVolume"
                label="day volume"
                save={save}
              />
            </Item>
            <Item label="成交量 · 竞价平均" en="auction average">
              <TrendControl
                rec={rec}
                field="auctionAvgVolumeTrend"
                label="auction average trend"
                save={save}
              />
              <VolumeValue
                rec={rec}
                field="auctionAvgVolume"
                label="auction average volume"
                save={save}
              />
            </Item>
            <Item label="价值区间定位" en="va position">
              <VaPositionControl rec={rec} save={save} />
            </Item>
            <VaPrices rec={rec} save={save} />
            <Item label="价值区间宽度" en="va width">
              <VaWidthControl rec={rec} save={save} />
            </Item>
          </div>
          <div className="space-y-2 pt-6 border-t border-border">
            <p className="text-label">
              performance comment · paste charts inline
            </p>
            <RichField
              allowImages
              value={rec.performanceComment}
              onSave={doc => save({ performanceComment: doc })}
              placeholder="吸收、衰竭、背离……"
            />
          </div>
        </section>
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        <PrevExpectation rec={rec} />
        <div className="space-y-3">
          <p className="text-label">expectation · 预期结果</p>
          <RichField
            allowImages
            value={rec.expectation}
            onSave={doc => save({ expectation: doc })}
            placeholder="窄幅 VA 酝酿突破……"
            className="text-base"
          />
          <div className="pt-4">
            <OwnVerdict rec={rec} save={save} />
          </div>
        </div>
      </div>

      <div className="flex justify-end border-t border-border pt-4">
        <DeleteRecord rec={rec} />
      </div>
    </div>
  );
}
