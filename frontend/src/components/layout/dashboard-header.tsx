import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DashboardHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Optional mono eyebrow above the title. */
  kicker?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/**
 * Page opening, set like a chapter head: a mono folio label, a serif title,
 * and a hairline that runs the full width under the block.
 */
export function DashboardHeader({ title, subtitle, kicker, actions, className }: DashboardHeaderProps) {
  return (
    <header className={cn("mb-7 border-b border-border pb-4", className)}>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          {kicker && <p className="kicker mb-2">{kicker}</p>}
          <h1 className="display-lg text-[1.75rem] text-fg sm:text-[2rem]">{title}</h1>
          {subtitle && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
