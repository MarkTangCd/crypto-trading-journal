import type { ReactNode } from "react";

/** One ledger row: label (Chinese + English) · controls · figure. */
export function LedgerRow({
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

/** A labelled rich-text comment closing a ledger block. */
export function CommentRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[13rem_1fr] gap-x-6 py-4 border-b border-border max-md:grid-cols-1 max-md:gap-y-2">
      <p className="text-label pt-1">{label}</p>
      <div className="min-h-[3rem]">{children}</div>
    </div>
  );
}
