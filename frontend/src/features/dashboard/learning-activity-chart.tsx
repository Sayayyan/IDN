"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { AnalyticsXpPoint } from "@/types";

interface LearningActivityChartProps {
  points: AnalyticsXpPoint[];
  isId: boolean;
}

const dayLabelsId = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const dayLabelsEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Lightweight vertical bar chart of XP earned per day.
 * No chart library: plain divs, accessible via an off-screen summary and
 * per-bar aria-labels. Works in light/dark through design tokens.
 */
export function LearningActivityChart({ points, isId }: LearningActivityChartProps) {
  const [active, setActive] = useState<number | null>(null);

  const max = Math.max(1, ...points.map((p) => p.total));
  const weekTotal = points.reduce((sum, p) => sum + p.total, 0);
  const activeDays = points.filter((p) => p.total > 0).length;

  const dayLabel = (date: string) => {
    const d = new Date(`${date}T00:00:00`);
    return (isId ? dayLabelsId : dayLabelsEn)[d.getDay()];
  };
  const dateLabel = (date: string) => {
    const d = new Date(`${date}T00:00:00`);
    return d.toLocaleDateString(isId ? "id-ID" : "en-US", { day: "numeric", month: "short" });
  };

  return (
    <div>
      {/* Accessible summary (screen readers) — the bars are individually labelled too. */}
      <p className="sr-only">
        {isId
          ? `Total ${weekTotal} XP dalam ${points.length} hari, aktif ${activeDays} hari.`
          : `${weekTotal} XP total over ${points.length} days, active on ${activeDays} days.`}
      </p>

      <div className="flex items-stretch gap-2 sm:gap-3" style={{ height: "9rem" }}>
        {points.map((p, i) => {
          const h = Math.max(4, Math.round((p.total / max) * 100));
          const isActive = active === i;
          return (
            <div key={p.date} className="flex h-full min-w-0 flex-1 flex-col items-center gap-1.5">
              <span
                className={cn(
                  "text-[10px] font-semibold tabular-nums transition-opacity",
                  isActive ? "text-primary opacity-100" : p.total === 0 ? "opacity-0" : "text-text-subtle opacity-100"
                )}
                aria-hidden="true"
              >
                {p.total}
              </span>
              <div className="flex w-full flex-1 items-end">
                <div
                  role="img"
                  aria-label={`${dateLabel(p.date)}: ${p.total} XP`}
                  tabIndex={0}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className={cn(
                    "w-full rounded-t-[3px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    p.total === 0 ? "bg-surface-elevated" : isActive ? "bg-primary" : "bg-primary/45"
                  )}
                  style={{ height: `${p.total === 0 ? 4 : h}%` }}
                />
              </div>
              <span className="text-[10px] text-text-subtle">{dayLabel(p.date)}</span>
            </div>
          );
        })}
      </div>

      {/* Focus/hover detail line replaces a floating tooltip (simpler + a11y-safe). */}
      <p className="mt-3 h-4 text-xs text-text-muted" aria-live="polite">
        {active !== null
          ? `${dateLabel(points[active].date)}: ${points[active].total} XP`
          : isId
            ? `Total minggu ini: ${weekTotal} XP`
            : `This week: ${weekTotal} XP`}
      </p>
    </div>
  );
}
