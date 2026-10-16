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
  blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400",
  emerald:
    "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400",
  amber:
    "bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400",
  violet:
    "bg-violet-100 text-violet-600 dark:bg-violet-900/50 dark:text-violet-400",
  cyan: "bg-cyan-100 text-cyan-600 dark:bg-cyan-900/50 dark:text-cyan-400",
  rose: "bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-400",
  slate:
    "bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-300",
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
 * Dashboard stat card: a rounded icon tile on the left, label + big value
 * on the right. Matches the reference dashboard's quick-stats grid.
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
        "flex items-center gap-3 rounded-xl border border-border bg-surface p-5 shadow-sm",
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
