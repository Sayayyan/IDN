import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional accent treatment. `accent` highlights the border/bg subtly. */
  variant?: "default" | "accent";
  /** Render as a different element — e.g. an `<a>` when the whole card is a link. */
  as?: "div" | "section" | "article";
}

/**
 * Surface card. White (light) / slate-800 (dark) background with a subtle
 * border and rounded corners. Matches the reference dashboard aesthetic.
 */
export function Card({
  className,
  variant = "default",
  as: Tag = "div",
  ...props
}: CardProps) {
  return (
    <Tag
      className={cn(
        "rounded-xl border bg-surface p-5 shadow-sm",
        variant === "default" ? "border-border" : "border-primary/30 bg-primary/5",
        className
      )}
      {...props}
    />
  );
}

export interface CardHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Right-aligned slot, usually a "view all" link. */
  action?: ReactNode;
  className?: string;
}

/** Card header with title + optional description + optional right-aligned action. */
export function CardHeader({ title, description, action, className }: CardHeaderProps) {
  return (
    <div className={cn("mb-4 flex items-center justify-between gap-3", className)}>
      <div className="min-w-0">
        <h3 className="font-heading text-base font-semibold text-fg">{title}</h3>
        {description && (
          <p className="mt-0.5 text-xs text-text-muted">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
