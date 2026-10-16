import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "./icons";

export interface SectionCardProps {
  title: ReactNode;
  description?: ReactNode;
  /** When set, renders a "view all →" link to this href at the top right. */
  viewAllHref?: string;
  viewAllLabel?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * A surface card with a consistent header (title + optional description +
 * optional "view all →" link or custom action) and a body slot. Used for the
 * two-column content grids on the dashboards.
 */
export function SectionCard({
  title,
  description,
  viewAllHref,
  viewAllLabel = "View all",
  action,
  children,
  className,
  bodyClassName,
}: SectionCardProps) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-lg border border-border bg-surface p-5 shadow-sm",
        className
      )}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-heading text-base font-semibold text-fg">{title}</h3>
          {description && (
            <p className="mt-0.5 text-xs text-text-muted">{description}</p>
          )}
        </div>
        {action ? (
          <div className="shrink-0">{action}</div>
        ) : viewAllHref ? (
          <Link
            href={viewAllHref}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary-dark"
          >
            {viewAllLabel}
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        ) : null}
      </div>
      <div className={cn("flex-1", bodyClassName)}>{children}</div>
    </section>
  );
}
