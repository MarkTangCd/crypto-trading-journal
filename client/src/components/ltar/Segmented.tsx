import { cn } from "@/lib/utils";

/**
 * Segmented control for LTAR enums. Clicking the selected segment clears it
 * to null (the toggle-off rule).
 */
export function Segmented<T extends string>({
  value,
  options,
  labels,
  onChange,
  ariaLabel,
  disabled = false,
}: {
  value: T | null;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (next: T | null) => void;
  ariaLabel: string;
  disabled?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} lang="zh" className="flex">
      {options.map((option, i) => {
        const selected = value === option;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(selected ? null : option)}
            className={cn(
              "border border-foreground px-2.5 py-1 text-xs whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-50",
              i > 0 && "-ml-px",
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
