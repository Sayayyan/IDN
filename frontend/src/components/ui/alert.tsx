import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "info" | "success" | "warning" | "danger";

const variantClasses: Record<Variant, string> = {
  info: "bg-primary/10 text-primary border-primary/20",
  success: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/10 text-warning border-warning/20",
  danger: "bg-danger/10 text-danger border-danger/20",
};

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: Variant;
  title?: string;
}

export function Alert({ className, variant = "info", title, children, ...props }: AlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col gap-1 rounded-md border p-4 text-sm",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {title && <p className="font-semibold">{title}</p>}
      <div className="text-current/90">{children}</div>
    </div>
  );
}
