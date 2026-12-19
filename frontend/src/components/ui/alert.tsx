import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "info" | "success" | "warning" | "danger";

/** Notices are margin notes: a coloured rule on the left, tinted paper behind. */
const variantClasses: Record<Variant, string> = {
  info: "border-l-primary bg-primary/[0.05] text-fg",
  success: "border-l-success bg-success/[0.06] text-fg",
  warning: "border-l-warning bg-warning/[0.07] text-fg",
  danger: "border-l-danger bg-danger/[0.06] text-fg",
};

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: Variant;
  title?: ReactNode;
}

export function Alert({ className, variant = "info", title, children, ...props }: AlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col gap-1 rounded-r-sm border border-border border-l-[3px] px-4 py-3 text-sm",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {title && <p className="font-heading text-sm font-semibold">{title}</p>}
      <div className="text-[0.8125rem] leading-relaxed text-text-muted">{children}</div>
    </div>
  );
}
