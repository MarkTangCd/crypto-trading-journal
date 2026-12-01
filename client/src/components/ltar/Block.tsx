import type { ReactNode } from "react";

/** A record section headed '<中文> <en>' over a 1px ink rule. */
export function Block({
  title,
  en,
  children,
}: {
  title: string;
  en: string;
  children: ReactNode;
}) {
  return (
    <section>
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
