import type { ReactNode } from "react";

export interface DashboardHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/**
 * Dashboard page header: compact title, subtitle, and an
 * optional right-aligned actions slot. Kept deliberately flat so the
 * numbers below stay the focus.
 */
export function DashboardHeader({
  title,
  subtitle,
  actions,
  className,
}: DashboardHeaderProps) {
  return (
    <header className={"mb-6 " + (className ?? "")}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 pl-14 lg:pl-0">
          <h1 className="mt-1 font-heading text-xl font-bold text-fg sm:text-2xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
              {subtitle}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </div>
    </header>
  );
}
