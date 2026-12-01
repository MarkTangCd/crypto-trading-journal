import { INPUT_CLASS } from "@/lib/ledger";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { toast } from "sonner";

export type NumKind = "integer" | "nonnegative" | "positive";

const KIND_ERROR: Record<NumKind, string> = {
  integer: "not a whole number",
  nonnegative: "not a number ≥ 0",
  positive: "not a number > 0",
};

/** Parses a draft: null for empty, undefined when it breaks the kind. */
export function parseNum(
  raw: string,
  kind: NumKind
): number | null | undefined {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return undefined;
  if (kind === "integer" && !Number.isInteger(n)) return undefined;
  if (kind === "nonnegative" && n < 0) return undefined;
  if (kind === "positive" && n <= 0) return undefined;
  return n;
}

/**
 * Numeric input saving on blur (or Enter); empty clears to null. An invalid
 * entry toasts and reverts; an unchanged one sends nothing.
 */
export function NumField({
  value,
  kind,
  onSave,
  ariaLabel,
  placeholder,
  className,
}: {
  value: number | null;
  kind: NumKind;
  /** Resolves once the stored value is fresh; the draft is kept till then. */
  onSave: (next: number | null) => Promise<unknown>;
  ariaLabel: string;
  placeholder?: string;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft === null) return;
    const parsed = parseNum(draft, kind);
    if (parsed === undefined) {
      toast.error(`${ariaLabel}: ${KIND_ERROR[kind]}`);
      return setDraft(null);
    }
    if (parsed === value) return setDraft(null);
    // Failures are toasted by the caller's mutation; either way, revert to
    // the stored value.
    const clear = () => setDraft(null);
    onSave(parsed).then(clear, clear);
  };

  return (
    <input
      // Integers may be negative, which numeric keypads cannot type.
      inputMode={kind === "integer" ? undefined : "decimal"}
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={draft ?? (value === null ? "" : String(value))}
      onChange={event => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={event => {
        if (event.key === "Enter") event.currentTarget.blur();
      }}
      className={cn(
        INPUT_CLASS,
        "tabular-nums w-24 placeholder:normal-case",
        className
      )}
    />
  );
}
