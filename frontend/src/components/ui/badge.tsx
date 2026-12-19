import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "primary" | "success" | "warning" | "danger" | "gold" | "outline";

/**
 * Labels, not pills. Square-cut, mono, letter-spaced — they behave like the
 * rubber stamps and side-notes on a printed page.
 */
const variantClasses: Record<Variant, string> = {
  default: "text-text-muted border-border",
  primary: "text-primary border-primary/45 bg-primary/[0.06]",
  success: "text-success border-success/45 bg-success/[0.06]",
  warning: "text-warning border-warning/45 bg-warning/[0.06]",
  danger: "text-danger border-danger/45 bg-danger/[0.06]",
  gold: "text-accent border-accent/45 bg-accent/[0.07]",
  outline: "text-fg border-border-strong",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-xs border px-1.5 py-0.5",
        "font-mono text-[0.625rem] font-medium uppercase leading-tight tracking-[0.1em]",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
