"use client";

import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import { tx } from "@/lib/content-id";
import {
  STATE_BADGE,
  journeyCompletionLabel,
  type CountryCardState,
} from "./explore-state";

export type { CountryCardState };

/** Rotating brand accents (fixed shares of the palette, not per-country logic). */
const ACCENTS = [
  {
    key: "indigo",
    header: "bg-primary/15",
    chip: "bg-primary/10 text-primary border-primary/25",
    ring: "hover:border-primary/50",
    bar: "bg-primary",
  },
  {
    key: "coral",
    header: "bg-coral/15",
    chip: "bg-coral/10 text-coral border-coral/25",
    ring: "hover:border-coral/50",
    bar: "bg-coral",
  },
  {
    key: "violet",
    header: "bg-lavender/15",
    chip: "bg-lavender/10 text-lavender border-lavender/25",
    ring: "hover:border-lavender/50",
    bar: "bg-lavender",
  },
  {
    key: "sky",
    header: "bg-sky/15",
    chip: "bg-sky/10 text-sky border-sky/25",
    ring: "hover:border-sky/50",
    bar: "bg-sky",
  },
] as const;

/**
 * Explore country card with a flat colored identity header (rotating brand
 * accents), state badge, and progress. Color is decorative only — state is
 * always conveyed by text as well (WCAG).
 */
export function CountryCard({
  item,
  isId,
  locale,
}: {
  item: CountryCardState;
  isId: boolean;
  locale: "id" | "en";
}) {
  const { country, total, completed, percent, state } = item;
  const accent = ACCENTS[country.id % ACCENTS.length];
  const badge = STATE_BADGE[state];
  const intro = tx(country.introduction, locale);
  const description = intro.length > 120 ? `${intro.slice(0, 120).trim()}…` : intro;
  const completionLabel = journeyCompletionLabel(completed, total, isId);

  return (
    <li
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${accent.ring}`}
    >
      {/* Flat colored identity header: solid tint + oversized flag. */}
      <div
        aria-hidden="true"
        className={`relative flex h-24 items-end justify-between ${accent.header} px-5 pb-3`}
      >
        <span className="text-5xl drop-shadow-sm transition-transform duration-200 group-hover:scale-110">
          {country.flagEmoji}
        </span>
        <span
          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${accent.chip}`}
        >
          {total} {isId ? "perjalanan" : total === 1 ? "Journey" : "Journeys"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 pt-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-heading text-lg font-semibold text-fg">
            {tx(country.name, locale)}
          </h2>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
          >
            {isId ? badge.id : badge.en}
          </span>
        </div>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-text-muted">
          {description}
        </p>

        {percent > 0 ? (
          <div className="mt-4">
            <Progress
              value={percent}
              max={100}
              label={isId ? `Progres ${percent}%` : `${percent}% complete`}
            />
          </div>
        ) : (
          <p className="mt-4 text-xs font-medium text-text-subtle">
            {state === "in_progress"
              ? (isId ? "Sudah dimulai" : "Started")
              : (isId ? "Belum dijelajahi" : "Not explored yet")}
          </p>
        )}

        {completionLabel && (
          <p className="mt-2 text-xs font-medium text-success">✓ {completionLabel}</p>
        )}

        <Link
          href={`/explore/${country.slug}`}
          className={`mt-4 inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${accent.bar} group-hover:brightness-110`}
        >
          {isId ? `Jelajahi ${tx(country.name, locale)}` : `Explore ${country.name}`}
        </Link>
      </div>
    </li>
  );
}
