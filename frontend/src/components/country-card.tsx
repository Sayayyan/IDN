"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";

export interface CountryCardData {
  id: number;
  name: string;
  slug: string;
  flagEmoji: string;
  introduction?: string | null;
  journeyCount?: number;
  progress?: number | null; // 0..100 when authenticated
}

/**
 * Subtle per-country accent — each culture gets its own hue for the
 * icon chip and hover ring, but cards stay visually consistent.
 */
const countryAccent: Record<string, { chip: string; ring: string; text: string }> = {
  japan: {
    chip: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
    ring: "hover:border-rose-300 dark:hover:border-rose-800",
    text: "text-rose-600 dark:text-rose-400",
  },
  "south-korea": {
    chip: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
    ring: "hover:border-sky-300 dark:hover:border-sky-800",
    text: "text-sky-600 dark:text-sky-400",
  },
  indonesia: {
    chip: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    ring: "hover:border-amber-300 dark:hover:border-amber-800",
    text: "text-amber-600 dark:text-amber-400",
  },
  "united-kingdom": {
    chip: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
    ring: "hover:border-indigo-300 dark:hover:border-indigo-800",
    text: "text-indigo-600 dark:text-indigo-400",
  },
};

const defaultAccent = {
  chip: "bg-primary/10 text-primary",
  ring: "hover:border-primary/40",
  text: "text-primary",
};

export function CountryCard({ country, className }: { country: CountryCardData; className?: string }) {
  const { locale } = useLocale();
  const isId = locale === "id";
  const accent = countryAccent[country.slug] ?? defaultAccent;
  const blurb =
    country.introduction && country.introduction.length > 100
      ? `${country.introduction.slice(0, 100).trim()}…`
      : country.introduction ?? (isId ? "Jelajahi perjalanan budaya" : "Explore cultural journeys");

  return (
    <Link
      href={`/explore/${country.slug}`}
      className={cn(
        "group flex h-full flex-col rounded-2xl border border-border bg-card p-6",
        "transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-primary/20",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        accent.ring,
        className
      )}
    >
      {/* Icon chip — SkillMatch-style square with flag emoji */}
      <div
        className={cn(
          "mb-4 flex h-14 w-14 items-center justify-center rounded-xl text-3xl transition-transform group-hover:scale-110",
          accent.chip
        )}
        aria-hidden="true"
      >
        {country.flagEmoji}
      </div>

      <h3 className="font-heading text-lg font-semibold text-foreground">{country.name}</h3>

      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{blurb}</p>

      {/* Footer row */}
      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        {typeof country.journeyCount === "number" && country.journeyCount > 0 ? (
          <span className="text-xs font-medium text-muted">
            {country.journeyCount} {isId ? "perjalanan" : country.journeyCount === 1 ? "journey" : "journeys"}
          </span>
        ) : (
          <span className="text-xs text-text-subtle">{isId ? "Segera hadir" : "Coming soon"}</span>
        )}
        <span className={cn("text-sm font-medium transition-transform group-hover:translate-x-0.5", accent.text)}>
          {isId ? "Jelajahi" : "Explore"} →
        </span>
      </div>

      {typeof country.progress === "number" && country.progress > 0 && (
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs text-text-subtle">
            <span>{isId ? "Progres Anda" : "Your progress"}</span>
            <span>{country.progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${country.progress}%` }}
            />
          </div>
        </div>
      )}
    </Link>
  );
}
