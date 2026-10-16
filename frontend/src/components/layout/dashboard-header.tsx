import type { ReactNode } from "react";

export interface DashboardHeaderProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/**
 * Dashboard page header: optional eyebrow, big title, subtitle, and an
 * optional right-aligned actions slot. Mirrors the reference dashboard
 * header layout (title + subtitle + actions on one row on desktop).
 */
export function DashboardHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: DashboardHeaderProps) {
  return (
    <header className={"mb-6 sm:mb-8 " + (className ?? "")}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 pl-14 lg:pl-0">
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-1 font-heading text-2xl font-bold text-fg sm:text-3xl">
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
