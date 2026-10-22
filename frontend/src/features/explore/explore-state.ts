import type { Country } from "@/types";

export type CountryState = "completed" | "in_progress" | "not_started";

export interface CountryCardState {
  country: Country;
  total: number;
  completed: number;
  percent: number;
  state: CountryState;
}

/**
 * Human-readable completion text for one country.
 *
 * A single-journey country should not read like a global "1/1"; the Explore
 * page shows the catalog-wide ratio separately. Only multi-journey countries
 * need a fraction here.
 */
export function journeyCompletionLabel(
  completed: number,
  total: number,
  isId: boolean
): string {
  if (completed <= 0) return "";
  if (total <= 1) {
    return isId ? "Perjalanan budaya selesai" : "Culture journey complete";
  }
  if (completed >= total) {
    return isId ? `Semua ${total} perjalanan selesai` : `All ${total} journeys done`;
  }
  return isId
    ? `${completed} dari ${total} perjalanan selesai`
    : `${completed} of ${total} journeys done`;
}

/**
 * Shared state presentation for the Explore catalog and the explorer map.
 * `cls` is the text badge, `swatch` the legend dot, and `dot` the marker fill
 * used by the explorer map. Color is decorative only: the state is always also
 * written out as text (WCAG 1.4.1).
 */
export const STATE_BADGE: Record<
  CountryState,
  { id: string; en: string; cls: string; swatch: string; dot: string }
> = {
  completed: {
    id: "Selesai",
    en: "Completed",
    cls: "bg-success/10 text-success border border-success/25",
    swatch: "bg-success",
    dot: "bg-success",
  },
  in_progress: {
    id: "Sedang berjalan",
    en: "In progress",
    cls: "bg-accent/15 text-accent border border-accent/30",
    swatch: "bg-accent",
    dot: "bg-accent",
  },
  not_started: {
    id: "Baru",
    en: "New",
    cls: "bg-surface-elevated text-text-muted border border-border",
    swatch: "bg-border-strong",
    dot: "bg-border-strong",
  },
};
