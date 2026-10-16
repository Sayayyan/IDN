import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone =
  | "primary"
  | "blue"
  | "emerald"
  | "amber"
  | "violet"
  | "cyan"
  | "rose"
  | "slate";

const toneClasses: Record<Tone, string> = {
  primary: "bg-primary/10 text-primary",
  blue: "bg-surface-elevated text-text-muted",
  emerald: "bg-surface-elevated text-text-muted",
  amber: "bg-surface-elevated text-text-muted",
  violet: "bg-surface-elevated text-text-muted",
  cyan: "bg-surface-elevated text-text-muted",
  rose: "bg-surface-elevated text-text-muted",
  slate: "bg-surface-elevated text-text-muted",
};

export interface StatCardProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  tone?: Tone;
  /** Optional small helper text under the value. */
  helper?: ReactNode;
  className?: string;
}

/**
 * Dashboard stat card: a neutral icon tile on the left, label + big value
 * on the right. Only the "primary" tone uses the brand accent; all other
 * tones stay neutral so numbers stay the focus.
 */
export function StatCard({
  label,
  value,
  icon,
  tone = "primary",
  helper,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border border-border bg-surface p-5 shadow-sm",
        className
      )}
    >
      {icon && (
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
            toneClasses[tone]
          )}
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-sm text-text-muted">{label}</p>
        <p className="text-2xl font-bold text-fg">{value}</p>
        {helper && <p className="mt-0.5 text-xs text-text-subtle">{helper}</p>}
      </div>
    </div>
  );
}
