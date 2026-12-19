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
  primary: "text-primary",
  blue: "text-sky",
  emerald: "text-success",
  amber: "text-accent",
  violet: "text-lavender",
  cyan: "text-sky",
  rose: "text-coral",
  slate: "text-text-muted",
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
 * Catalogue-entry stat: a mono label, a large serif numeral and an icon set in
 * the accent ink. Reads like a figure caption in an almanac, not a KPI tile.
 */
export function StatCard({ label, value, icon, tone = "primary", helper, className }: StatCardProps) {
  return (
    <div className={cn("surface-paper group relative overflow-hidden rounded-lg p-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="kicker leading-none">{label}</p>
        {icon && (
          <span className={cn("shrink-0 opacity-80 transition-opacity group-hover:opacity-100", toneClasses[tone])} aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <p className="num mt-3 text-[2rem] font-semibold leading-none tracking-[-0.04em] text-fg">{value}</p>
      {helper && <p className="mt-2 text-[0.6875rem] leading-snug text-text-subtle">{helper}</p>}
    </div>
  );
}
