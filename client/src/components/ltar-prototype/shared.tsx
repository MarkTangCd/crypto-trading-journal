// PROTOTYPE (TASK-109). Pieces every LTAR variant uses: the variant switcher,
// variant-preserving navigation, the plugin marketplace, the list page, the
// segmented control, rich text, the screenshot slot and the record footer.
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { INPUT_CLASS } from "@/lib/ledger";
import { cn } from "@/lib/utils";
import type { RichTextDoc } from "@shared/richText";
import { isEmptyDoc } from "@shared/richText";
import FileHandler from "@tiptap/extension-file-handler";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Link, useLocation, useSearch } from "wouter";
import {
  actions,
  INTENT_LABEL,
  plainText,
  todayKey,
  useLtar,
  VA_POSITION_LABEL,
  VERDICT_LABEL,
  type LtarRecord,
  type Shot,
  type Verdict,
} from "./store";

export const VARIANTS = [
  { key: "A", name: "ledger with sum line" },
  { key: "B", name: "facing pages" },
  { key: "C", name: "verdict first" },
] as const;
export type VariantKey = (typeof VARIANTS)[number]["key"];

export function useVariant(): VariantKey {
  const raw = new URLSearchParams(useSearch()).get("variant");
  return VARIANTS.find(v => v.key === raw)?.key ?? "A";
}

// Navigate inside the prototype without losing ?variant=.
export function useLtarNav() {
  const variant = useVariant();
  const [, setLocation] = useLocation();
  const href = useCallback(
    (path: string) => `${path}?variant=${variant}`,
    [variant]
  );
  const go = useCallback(
    (path: string) => setLocation(href(path)),
    [href, setLocation]
  );
  return { href, go };
}

export function PrototypeSwitcher() {
  const current = useVariant();
  const [location, setLocation] = useLocation();
  const index = VARIANTS.findIndex(v => v.key === current);

  const step = useCallback(
    (delta: number) => {
      const next =
        VARIANTS[(index + delta + VARIANTS.length) % VARIANTS.length];
      setLocation(`${location}?variant=${next.key}`, { replace: true });
    },
    [index, location, setLocation]
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.closest("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  if (!import.meta.env.DEV) return null;

  return (
    <div
      role="toolbar"
      aria-label="prototype variant"
      className="fixed bottom-4 right-4 z-[60] flex items-center gap-1 rounded-full bg-[oklch(0.45_0.2_290)] text-white px-2 py-1 text-xs shadow-lg"
    >
      <button
        type="button"
        onClick={() => step(-1)}
        className="p-1 hover:opacity-70"
        aria-label="previous variant"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="px-2 whitespace-nowrap">
        prototype · {current} ({VARIANTS[index].name})
      </span>
      <button
        type="button"
        onClick={() => step(1)}
        className="p-1 hover:opacity-70"
        aria-label="next variant"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

// ---------- plugin gate ----------

/** Disabled plugin routes go to the marketplace; never flash the page. */
export function usePluginGate(id: string): boolean {
  const { enabledPlugins } = useLtar();
  const { go } = useLtarNav();
  const enabled = enabledPlugins.includes(id);
  useEffect(() => {
    if (!enabled) {
      toast("LTAR 未启用");
      go("/plugins");
    }
  }, [enabled, go]);
  return enabled;
}

// ---------- plugin marketplace ----------

const PLUGINS = [
  {
    id: "ltar",
    name: "LTAR",
    fullName: "长期活动记录 · long-term activity record",
    blurb:
      "按市场 × 交易日记录意愿方向与方向性表现，写下预期，次日给出验证。出自《投资的直觉》第 4 章。",
    path: "/ltar",
  },
];

export function PluginsPage() {
  const { enabledPlugins, records } = useLtar();
  const { href } = useLtarNav();
  return (
    <div className="space-y-12 max-w-3xl">
      <header className="space-y-2">
        <h1 className="text-title">plugins</h1>
        <p className="text-label">
          bundled with the journal · off until you turn them on · turning one
          off hides it and keeps its data
        </p>
      </header>
      <ul className="border-t border-border">
        {PLUGINS.map(plugin => {
          const on = enabledPlugins.includes(plugin.id);
          return (
            <li
              key={plugin.id}
              className="grid grid-cols-[1fr_auto] gap-x-8 gap-y-3 py-6 border-b border-border"
            >
              <div className="space-y-1">
                <p className="text-heading">{plugin.name}</p>
                <p className="text-label">{plugin.fullName}</p>
              </div>
              <PluginSwitch
                on={on}
                label={plugin.name}
                onToggle={() => actions.togglePlugin(plugin.id)}
              />
              <p lang="zh" className="text-sm leading-relaxed max-w-[60ch]">
                {plugin.blurb}
              </p>
              <p className="text-label tabular-nums self-end text-right">
                {on ? (
                  <Link
                    href={href(plugin.path)}
                    className="hover:text-foreground underline-offset-4 hover:underline"
                  >
                    open →
                  </Link>
                ) : (
                  `${records.length} records kept`
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PluginSwitch({
  on,
  label,
  onToggle,
}: {
  on: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`${label} plugin`}
      onClick={onToggle}
      className="flex items-center gap-3 text-sm self-start focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-foreground"
    >
      <span
        aria-hidden
        className={cn(
          "relative h-4 w-8 border border-foreground transition-colors",
          on && "bg-foreground"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-2.5 w-2.5 transition-[left] duration-150",
            on ? "left-[1.1rem] bg-background" : "left-0.5 bg-foreground"
          )}
        />
      </span>
      <span className="w-6 tabular-nums">{on ? "on" : "off"}</span>
    </button>
  );
}

// ---------- list ----------

export function CreateRow() {
  const { records } = useLtar();
  const { go } = useLtarNav();
  const latest = [...records].sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const [market, setMarket] = useState(latest?.market ?? "");
  const [day, setDay] = useState(todayKey());
  const markets = [...new Set(records.map(r => r.market))];

  const create = () => {
    if (!market.trim()) return;
    const { id, existed } = actions.create(market, day);
    if (existed) toast(`已有 ${market.toUpperCase()} ${day} 的记录`);
    go(`/ltar/${id}`);
  };

  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        create();
      }}
      className="flex items-end gap-6"
    >
      <label className="space-y-1 w-48">
        <span className="text-label block">market</span>
        <input
          value={market}
          onChange={event => setMarket(event.target.value.toUpperCase())}
          list="ltar-markets"
          placeholder="e.g. BTCUSDT"
          className={cn(INPUT_CLASS, "placeholder:normal-case")}
        />
      </label>
      <datalist id="ltar-markets">
        {markets.map(m => (
          <option key={m} value={m} />
        ))}
      </datalist>
      <label className="space-y-1">
        <span className="text-label block">trading day</span>
        <input
          type="date"
          value={day}
          onChange={event => setDay(event.target.value)}
          className={cn(INPUT_CLASS, "tabular-nums w-40")}
        />
      </label>
      <button
        type="submit"
        disabled={!market.trim()}
        className="text-label hover:text-foreground transition-colors disabled:opacity-50 whitespace-nowrap pb-1.5"
      >
        new record →
      </button>
    </form>
  );
}

export function verdictCounts(rows: LtarRecord[]) {
  const verified = rows.filter(r => r.verdict !== null);
  const count = (v: Verdict) => verified.filter(r => r.verdict === v).length;
  const fulfilled = count("fulfilled");
  return {
    verified: verified.length,
    fulfilled,
    partial: count("partial"),
    failed: count("failed"),
    rate: verified.length
      ? Math.round((fulfilled / verified.length) * 100)
      : null,
  };
}

/** List page: filter by market, keyword search, summary, newest day first. */
export function ListPage({ heroRate }: { heroRate: boolean }) {
  const { records } = useLtar();
  const { href } = useLtarNav();
  const [market, setMarket] = useState("all");
  const [query, setQuery] = useState("");
  const markets = [...new Set(records.map(r => r.market))].sort();
  const q = query.trim().toLowerCase();
  const rows = records
    .filter(r => market === "all" || r.market === market)
    .filter(
      r =>
        !q ||
        [r.intentComment, r.performanceComment, r.expectation]
          .map(plainText)
          .join(" ")
          .toLowerCase()
          .includes(q)
    )
    .sort((a, b) =>
      a.tradingDay === b.tradingDay
        ? a.market.localeCompare(b.market)
        : a.tradingDay < b.tradingDay
          ? 1
          : -1
    );
  const c = verdictCounts(rows);

  return (
    <div className="space-y-10 max-w-5xl">
      <header className="flex flex-wrap items-end justify-between gap-8">
        <div className="space-y-2">
          <h1 className="text-title">ltar</h1>
          <p className="text-label">
            long-term activity record · one market, one trading day
          </p>
        </div>
        {heroRate && (
          <div className="text-right">
            <p className="text-display tabular-nums">
              {c.rate === null ? "—" : `${c.rate}%`}
            </p>
            <p className="text-label tabular-nums">
              fulfilled · {c.fulfilled} of {c.verified} verified
            </p>
          </div>
        )}
      </header>

      <CreateRow />

      <div className="flex flex-wrap items-end gap-6 border-b border-border pb-3">
        <div className="flex gap-4 text-sm" role="group" aria-label="market">
          {["all", ...markets].map(m => (
            <button
              key={m}
              type="button"
              aria-pressed={market === m}
              onClick={() => setMarket(m)}
              className={cn(
                "underline-offset-4 hover:underline",
                market === m
                  ? "text-foreground underline"
                  : "text-muted-foreground"
              )}
            >
              {m.toLowerCase()}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="search comments and expectations"
          aria-label="keyword search"
          className={cn(INPUT_CLASS, "w-72 ml-auto placeholder:normal-case")}
        />
      </div>

      {!heroRate && (
        <p className="text-sm tabular-nums">
          verified {c.verified} · 已兑现 {c.fulfilled} · 部分兑现 {c.partial} ·
          失效 {c.failed}
          <span className="text-muted-foreground">
            {" "}
            · fulfilment rate {c.rate === null ? "—" : `${c.rate}%`}
          </span>
        </p>
      )}

      {rows.length === 0 ? (
        <p className="text-sm py-4">
          {records.length === 0
            ? "no records yet. pick a market and a trading day above to write the first one."
            : "nothing matches this filter."}
        </p>
      ) : (
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr className="text-left">
              {[
                "trading day",
                "market",
                "overall intent",
                "va position",
                "verdict",
              ].map(h => (
                <th key={h} className="text-label font-normal pb-2">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr
                key={r.id}
                className="border-t border-border hover:bg-muted/40"
              >
                <td className="py-3">
                  <Link
                    href={href(`/ltar/${r.id}`)}
                    className="hover:underline underline-offset-4"
                  >
                    {r.tradingDay}
                  </Link>
                </td>
                <td className="font-medium">{r.market.toLowerCase()}</td>
                <td lang="zh">
                  {r.overallIntent ? INTENT_LABEL[r.overallIntent] : "—"}
                </td>
                <td lang="zh">
                  {r.vaPosition ? VA_POSITION_LABEL[r.vaPosition] : "—"}
                </td>
                <td
                  lang="zh"
                  className={cn(!r.verdict && "text-muted-foreground")}
                >
                  {r.verdict ? VERDICT_LABEL[r.verdict] : "未验证"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ---------- record helpers ----------

/** Save a patch; conflicts toast and leave the record untouched. */
export function useRecordSave(id: number) {
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const save = useCallback(
    (patch: Partial<LtarRecord>) => {
      const error = actions.update(id, patch);
      if (error) {
        toast.error(error);
        return false;
      }
      setSavedAt(Date.now());
      return true;
    },
    [id]
  );
  return { save, savedAt };
}

export function SavedMark({ at }: { at: number | null }) {
  if (at === null) return null;
  const d = new Date(at);
  return (
    <span className="text-label tabular-nums">
      saved {String(d.getHours()).padStart(2, "0")}:
      {String(d.getMinutes()).padStart(2, "0")}
    </span>
  );
}

/**
 * Segmented control. Clicking the selected segment clears it to null —
 * the toggle-off rule shared by every LTAR enum.
 */
export function Seg<T extends string>({
  value,
  options,
  labels,
  onChange,
  ariaLabel,
  size = "sm",
}: {
  value: T | null;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (next: T | null) => void;
  ariaLabel: string;
  size?: "sm" | "lg";
}) {
  return (
    <div role="group" aria-label={ariaLabel} lang="zh" className="flex">
      {options.map((option, i) => {
        const selected = value === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(selected ? null : option)}
            className={cn(
              "border border-foreground/70 transition-colors whitespace-nowrap focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-foreground",
              i > 0 && "-ml-px",
              size === "sm" ? "px-2.5 py-1 text-xs" : "px-5 py-2 text-base",
              selected
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            {labels[option]}
          </button>
        );
      })}
    </div>
  );
}

/** Numeric input saving on blur; empty clears to null. */
export function NumField({
  value,
  onSave,
  ariaLabel,
  placeholder,
  className,
  integer = false,
}: {
  value: number | null;
  onSave: (next: number | null) => boolean;
  ariaLabel: string;
  placeholder?: string;
  className?: string;
  integer?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? (value === null ? "" : String(value));
  return (
    <input
      inputMode={integer ? "numeric" : "decimal"}
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={shown}
      onChange={event => setDraft(event.target.value)}
      onBlur={() => {
        if (draft === null) return;
        const trimmed = draft.trim();
        const parsed = trimmed === "" ? null : Number(trimmed);
        if (
          parsed !== null &&
          (!Number.isFinite(parsed) || (integer && !Number.isInteger(parsed)))
        ) {
          toast.error(`${ariaLabel}: not a ${integer ? "whole " : ""}number`);
          setDraft(null);
          return;
        }
        onSave(parsed);
        setDraft(null);
      }}
      className={cn(
        INPUT_CLASS,
        "tabular-nums w-24 placeholder:normal-case",
        className
      )}
    />
  );
}

/** VAL ≤ POC ≤ VAH when all three are set. */
export function vaOrderError(r: Pick<LtarRecord, "vah" | "poc" | "val">) {
  if (r.vah === null || r.poc === null || r.val === null) return null;
  return r.val <= r.poc && r.poc <= r.vah ? null : "需满足 VAL ≤ POC ≤ VAH";
}

export function DeleteRecord({ rec }: { rec: LtarRecord }) {
  const { go } = useLtarNav();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button
          type="button"
          className="text-label hover:text-foreground transition-colors"
        >
          delete record
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>delete this record?</AlertDialogTitle>
          <AlertDialogDescription lang="zh">
            删除 {rec.market} {rec.tradingDay} 的记录及其截图，无法恢复。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              actions.remove(rec.id);
              go("/ltar");
            }}
          >
            delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Record header line shared by variants: back link, market, day, saved. */
export function RecordTopBar({
  rec,
  savedAt,
  save,
}: {
  rec: LtarRecord;
  savedAt: number | null;
  save: (patch: Partial<LtarRecord>) => boolean;
}) {
  const { href } = useLtarNav();
  const [market, setMarket] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
      <Link
        href={href("/ltar")}
        className="text-label hover:text-foreground w-full"
      >
        ← ltar
      </Link>
      <label className="space-y-1">
        <span className="text-label block">market</span>
        <input
          value={market ?? rec.market}
          onChange={event => setMarket(event.target.value.toUpperCase())}
          onBlur={() => {
            if (market !== null && market.trim() && market !== rec.market) {
              save({ market });
            }
            setMarket(null);
          }}
          className={cn(INPUT_CLASS, "text-heading w-56 py-0")}
        />
      </label>
      <label className="space-y-1">
        <span className="text-label block">trading day</span>
        <input
          type="date"
          value={rec.tradingDay}
          onChange={event =>
            event.target.value && save({ tradingDay: event.target.value })
          }
          className={cn(INPUT_CLASS, "tabular-nums w-40")}
        />
      </label>
      <span className="ml-auto pb-1.5">
        <SavedMark at={savedAt} />
      </span>
    </div>
  );
}

// ---------- rich text ----------

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const AUTOSAVE_MS = 1000;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function insertImages(editor: Editor, files: File[], pos: number) {
  for (const file of files) {
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(`${file.name} is over 10 mb`);
      continue;
    }
    readAsDataUrl(file).then(src =>
      editor
        .chain()
        .insertContentAt(pos, { type: "image", attrs: { src, alt: file.name } })
        .focus()
        .run()
    );
  }
}

/** Prototype rich text: PlanEditor extensions, base64 images, ~1 s autosave. */
export function RichField({
  value,
  onSave,
  placeholder,
  allowImages = false,
  className,
}: {
  value: RichTextDoc | null;
  onSave: (doc: RichTextDoc | null) => void;
  placeholder?: string;
  allowImages?: boolean;
  className?: string;
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSaveRef = useRef(onSave);
  onSaveRef.current = onSave;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        codeBlock: false,
        code: false,
        italic: false,
        strike: false,
        underline: false,
        horizontalRule: false,
        link: { openOnClick: false, autolink: true, linkOnPaste: true },
      }),
      ...(allowImages
        ? [
            Image.configure({ allowBase64: true }),
            FileHandler.configure({
              allowedMimeTypes: IMAGE_TYPES,
              consumePasteEvent: true,
              onPaste: (ed: Editor, files: File[]) =>
                insertImages(ed, files, ed.state.selection.anchor),
              onDrop: (ed: Editor, files: File[], pos: number) =>
                insertImages(ed, files, pos),
            }),
          ]
        : []),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
    ],
    content: value ?? undefined,
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: { class: cn("plan-editor", className), lang: "zh" },
    },
    onUpdate: ({ editor: ed }) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        const json = ed.getJSON() as RichTextDoc;
        onSaveRef.current(isEmptyDoc(json) ? null : json);
      }, AUTOSAVE_MS);
    },
  });

  return <EditorContent editor={editor} />;
}

// ---------- screenshot slot ----------

/** Paste (Cmd/Ctrl+V while focused), drop or click to choose; remove each. */
export function ShotSlot({
  shots,
  onChange,
  className,
  thumbClassName,
}: {
  shots: Shot[];
  onChange: (next: Shot[]) => void;
  className?: string;
  thumbClassName?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [zoom, setZoom] = useState<string | null>(null);
  const shotsRef = useRef(shots);
  shotsRef.current = shots;

  const addFiles = (files: File[]) => {
    for (const file of files) {
      if (!IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name} is not an image`);
        continue;
      }
      readAsDataUrl(file).then(src =>
        onChange([...shotsRef.current, { id: Date.now() + Math.random(), src }])
      );
    }
  };

  return (
    <div
      className={cn("space-y-3", className)}
      onDragOver={event => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={event => {
        event.preventDefault();
        setOver(false);
        addFiles([...event.dataTransfer.files]);
      }}
    >
      {shots.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {shots.map(shot => (
            <li key={shot.id} className="relative group">
              <button
                type="button"
                onClick={() => setZoom(shot.src)}
                aria-label="view screenshot"
              >
                <img
                  src={shot.src}
                  alt=""
                  className={cn(
                    "h-28 w-auto border border-border object-cover",
                    thumbClassName
                  )}
                />
              </button>
              <button
                type="button"
                onClick={() => onChange(shots.filter(s => s.id !== shot.id))}
                aria-label="remove screenshot"
                className="absolute top-1 right-1 bg-background border border-border p-0.5 opacity-0 group-hover:opacity-100 focus:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onPaste={event => {
          const files = [...event.clipboardData.files];
          if (files.length > 0) {
            event.preventDefault();
            addFiles(files);
          }
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "w-full border border-dashed border-border px-4 py-3 text-left text-label hover:text-foreground focus:outline-none focus-visible:border-foreground focus-visible:text-foreground transition-colors",
          over && "border-foreground text-foreground"
        )}
      >
        chart · focus and paste, drop, or click to choose
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_TYPES.join(",")}
        multiple
        hidden
        onChange={event => {
          addFiles([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
      {zoom && (
        <button
          type="button"
          onClick={() => setZoom(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-8"
          aria-label="close screenshot"
        >
          <img
            src={zoom}
            alt=""
            className="max-h-full max-w-full border border-border"
          />
        </button>
      )}
    </div>
  );
}
