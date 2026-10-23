import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** `accent` marks the card as the focal surface of a section. */
  variant?: "default" | "accent";
  /** Render as a different element — e.g. an `<a>` when the whole card is a link. */
  as?: "div" | "section" | "article";
}

/**
 * Paper surface. Three layers do the work flat cards usually skip: a warm
 * tint, a hairline top highlight and a tinted shadow from the same light
 * direction as every other surface in the app.
 */
export function Card({ className, variant = "default", as: Tag = "div", ...props }: CardProps) {
  return (
    <Tag
      className={cn(
        "surface-paper rounded-lg p-5",
        variant === "accent" && "border-primary/45 bg-primary/[0.045]",
        className
      )}
      {...props}
    />
  );
}

export interface CardHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Optional eyebrow above the title — set in mono small caps. */
  kicker?: ReactNode;
  /** Right-aligned slot, usually a "view all" link. */
  action?: ReactNode;
  className?: string;
}

/** Card header: kicker, serif title, optional description and right action. */
export function CardHeader({ title, description, kicker, action, className }: CardHeaderProps) {
  return (
    <div className={cn("mb-4 flex items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        {kicker && <p className="kicker mb-1">{kicker}</p>}
        <h3 className="font-heading text-lg font-semibold leading-tight text-fg">{title}</h3>
        {description && <p className="mt-1 text-xs leading-relaxed text-text-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0 pt-0.5">{action}</div>}
    </div>
  );
}
