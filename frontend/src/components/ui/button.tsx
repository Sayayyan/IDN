import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "gold" | "subtle";
type Size = "sm" | "md" | "lg" | "icon";

/**
 * Buttons are cut like print blocks: near-square corners, a hairline edge and a
 * hard inset highlight on top so the fill reads as ink on paper rather than a
 * flat rectangle.
 */
const variantClasses: Record<Variant, string> = {
  primary:
    "bg-primary text-primary-ink border border-primary-dark/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),var(--shadow-xs)] hover:bg-primary-dark hover:-translate-y-px active:translate-y-0",
  secondary:
    "bg-fg text-bg border border-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] hover:opacity-92 hover:-translate-y-px active:translate-y-0",
  outline:
    "border border-border-strong bg-transparent text-fg hover:border-fg hover:bg-surface-alt active:translate-y-px",
  ghost:
    "border border-transparent bg-transparent text-fg hover:bg-surface-alt active:translate-y-px",
  danger:
    "bg-danger-fill text-danger-ink border border-danger/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:brightness-92 hover:-translate-y-px active:translate-y-0",
  gold: "bg-accent text-primary-ink border border-accent/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] hover:brightness-95 hover:-translate-y-px active:translate-y-0",
  subtle:
    "bg-surface-alt text-fg border border-border hover:border-primary/50 hover:text-primary active:translate-y-px",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-8 px-3 text-[0.8125rem] gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-[0.9375rem] gap-2.5",
  icon: "h-9 w-9",
};

/**
 * A link that looks like a button. Kept next to `Button` so a change to the
 * primary ink/background is never applied to one and forgotten in the other.
 * Uses `min-h-11` so the target stays 44px tall even with short labels.
 */
export const buttonLinkClasses = {
  primary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
  outline:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border-strong px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
} as const;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        className={cn(
          "inline-flex items-center justify-center rounded-sm font-semibold tracking-[-0.01em]",
          "transition-[transform,background-color,border-color,color,box-shadow] duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
          "disabled:pointer-events-none disabled:opacity-45",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {isLoading && (
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
