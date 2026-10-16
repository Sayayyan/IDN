import type { ReactNode } from "react";

export interface DashboardHeaderProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/**
 * Dashboard page header: small eyebrow, compact title, subtitle, and an
 * optional right-aligned actions slot. Kept deliberately flat so the
 * numbers below stay the focus.
 */
export function DashboardHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: DashboardHeaderProps) {
  return (
    <header className={"mb-6 " + (className ?? "")}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 pl-14 lg:pl-0">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-subtle">
              {eyebrow}
            </p>
          )}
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
