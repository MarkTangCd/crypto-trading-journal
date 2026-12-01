// PROTOTYPE (TASK-109). Variant C — verdict first. The page opens by closing
// yesterday's loop: the previous expectation at reading size with its verdict.
// Below, a sticky left column holds the overall intent hero and the chart
// slot; the right column is one dense grid of every control; the three
// texts sit side by side at the foot.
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

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt lang="zh" className="text-sm py-2 border-b border-border">
        {label}
      </dt>
      <dd className="flex flex-wrap items-center gap-3 py-2 border-b border-border">
        {children}
      </dd>
    </>
  );
}

function GroupHead({ children }: { children: ReactNode }) {
  return (
    <p lang="zh" className="col-span-2 text-label pt-6 pb-2 first:pt-0">
      {children}
    </p>
  );
}

export function RecordC({ rec }: { rec: LtarRecord }) {
  const { save, savedAt } = useRecordSave(rec.id);
  return (
    <div className="max-w-6xl space-y-10 pb-24">
      <RecordTopBar rec={rec} savedAt={savedAt} save={save} />

      <PrevExpectation
        rec={rec}
        size="lg"
        className="border-b border-border pb-8"
      />

      <div className="grid lg:grid-cols-[18rem_1fr] gap-12">
        <aside className="space-y-6 lg:sticky lg:top-6 self-start">
          <div className="space-y-3">
            <p className="text-label">overall intent · 整体意愿方向</p>
            <IntentHero rec={rec} />
            <OverallIntentControl rec={rec} save={save} />
            <SuggestionLine rec={rec} save={save} />
          </div>
          <ShotSlot
            shots={rec.shots}
            onChange={shots => save({ shots })}
            thumbClassName="h-24"
          />
        </aside>

        <dl className="grid grid-cols-[minmax(9rem,auto)_1fr] gap-x-6 content-start">
          <GroupHead>意愿方向 · intent</GroupHead>
          {INTENT_ITEMS.map(item => (
            <Cell key={item.key} label={item.label}>
              <SideControl
                rec={rec}
                item={item.key}
                label={item.en}
                save={save}
              />
              {item.key === "rotationFactor" && (
                <RotationValue rec={rec} save={save} />
              )}
            </Cell>
          ))}
          <GroupHead>方向性表现 · performance</GroupHead>
          <Cell label="成交量 · 当日">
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
          </Cell>
          <Cell label="成交量 · 竞价平均">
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
          </Cell>
          <Cell label="价值区间定位">
            <VaPositionControl rec={rec} save={save} />
          </Cell>
          <Cell label="VAH / POC / VAL">
            <VaPrices rec={rec} save={save} />
          </Cell>
          <Cell label="价值区间宽度">
            <VaWidthControl rec={rec} save={save} />
          </Cell>
        </dl>
      </div>

      <div className="grid xl:grid-cols-3 gap-8 border-t border-border pt-8">
        <div className="space-y-2">
          <p className="text-label">intent comment · 意愿评论</p>
          <RichField
            value={rec.intentComment}
            onSave={doc => save({ intentComment: doc })}
            placeholder="盘面语境……"
          />
        </div>
        <div className="space-y-2">
          <p className="text-label">performance comment · 表现评论</p>
          <RichField
            value={rec.performanceComment}
            onSave={doc => save({ performanceComment: doc })}
            placeholder="吸收、衰竭、背离……"
          />
        </div>
        <div className="space-y-2">
          <p className="text-label">expectation · 预期结果</p>
          <RichField
            value={rec.expectation}
            onSave={doc => save({ expectation: doc })}
            placeholder="若守住昨日 VAH……"
          />
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-baseline gap-4 border-t border-border pt-4">
        <OwnVerdict rec={rec} save={save} />
        <DeleteRecord rec={rec} />
      </div>
    </div>
  );
}
