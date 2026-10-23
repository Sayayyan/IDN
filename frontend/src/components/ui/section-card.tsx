import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface SectionCardProps {
  title: ReactNode;
  description?: ReactNode;
  /** Small mono eyebrow above the title. */
  kicker?: ReactNode;
  /** When set, renders a "view all" link to this href at the top right. */
  viewAllHref?: string;
  viewAllLabel?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * A paper section with a ruled header. The header rule is what separates this
 * from a generic bordered card — it mimics a chapter opening on a page.
 */
export function SectionCard({
  title,
  description,
  kicker,
  viewAllHref,
  viewAllLabel = "View all",
  action,
  children,
  className,
  bodyClassName,
}: SectionCardProps) {
  return (
    <section className={cn("surface-paper flex flex-col rounded-lg p-5", className)}>
      <div className="mb-4 flex items-start justify-between gap-3 border-b border-border pb-3">
        <div className="min-w-0">
          {kicker && <p className="kicker mb-1">{kicker}</p>}
          <h3 className="font-heading text-lg font-semibold leading-tight text-fg">{title}</h3>
          {description && <p className="mt-1 text-xs leading-relaxed text-text-muted">{description}</p>}
        </div>
        {action ? (
          <div className="shrink-0 pt-0.5">{action}</div>
        ) : viewAllHref ? (
          <Link
            href={viewAllHref}
            className="inline-flex shrink-0 items-center gap-1 border-b border-transparent pb-px text-[0.8125rem] font-semibold text-primary transition-colors hover:border-primary"
          >
            {viewAllLabel}
          </Link>
        ) : null}
      </div>
      <div className={cn("flex-1", bodyClassName)}>{children}</div>
    </section>
  );
}
