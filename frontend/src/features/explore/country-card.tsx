"use client";

import Link from "next/link";
import { Flag } from "@/components/ui/flag";
import { Progress } from "@/components/ui/progress";
import { tx } from "@/lib/content-id";
import {
  STATE_BADGE,
  journeyCompletionLabel,
  type CountryCardState,
} from "./explore-state";

export type { CountryCardState };

/**
 * Explore entry. The identity band is a printed plate — flag, index number and
 * journey count on ruled paper — instead of a tinted gradient header. State is
 * carried by a stamped label and by text, never by colour alone.
 */
export function CountryCard({
  item,
  isId,
  locale,
  index = 0,
}: {
  item: CountryCardState;
  isId: boolean;
  locale: "id" | "en";
  index?: number;
}) {
  const { country, total, completed, percent, state } = item;
  const badge = STATE_BADGE[state];
  const intro = tx(country.introduction, locale);
  const description = intro.length > 132 ? `${intro.slice(0, 132).trim()}…` : intro;
  const completionLabel = journeyCompletionLabel(completed, total, isId);

  return (
    <li className="surface-paper group relative flex flex-col overflow-hidden rounded-lg transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-md)]">
      <div className="flex items-center justify-between border-b border-border bg-surface-alt px-5 py-3">
        <div className="flex items-center gap-3">
          <Flag slug={country.slug} emoji={country.flagEmoji} size={34} />
          <span className="num text-[0.625rem] uppercase tracking-[0.16em] text-text-subtle">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
        <span className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-text-muted">
          {total} {isId ? "perjalanan" : total === 1 ? "journey" : "journeys"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-heading text-xl font-semibold leading-tight text-fg">
            {tx(country.name, locale)}
          </h2>
          <span
            className={`shrink-0 rounded-xs border px-1.5 py-0.5 font-mono text-[0.5625rem] font-medium uppercase tracking-[0.1em] ${badge.cls}`}
          >
            {isId ? badge.id : badge.en}
          </span>
        </div>

        <p className="mt-2 flex-1 text-[0.8125rem] leading-[1.65] text-text-muted">{description}</p>

        {percent > 0 ? (
          <div className="mt-4">
            <Progress value={percent} max={100} label={isId ? "Progres" : "Progress"} />
          </div>
        ) : (
          <p className="mt-4 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-text-subtle">
            {state === "in_progress"
              ? isId ? "Sudah dimulai" : "Started"
              : isId ? "Belum dijelajahi" : "Not explored yet"}
          </p>
        )}

        {completionLabel && (
          <p className="mt-2 font-mono text-[0.625rem] uppercase tracking-[0.1em] text-success">
            ✓ {completionLabel}
          </p>
        )}

        <Link
          href={`/explore/${country.slug}`}
          className="mt-4 inline-flex items-center gap-2 self-start rounded-sm border border-border-strong px-3 py-1.5 text-[0.8125rem] font-semibold text-fg transition-colors hover:border-fg hover:bg-fg hover:text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          {isId ? `Jelajahi ${tx(country.name, locale)}` : `Explore ${country.name}`}
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M2 8h11M9 4l4 4-4 4" strokeLinecap="square" />
          </svg>
        </Link>
      </div>
    </li>
  );
}
