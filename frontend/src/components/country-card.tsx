"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";
import { tx } from "@/lib/content-id";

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
 * Each country keeps an ink of its own (coral Japan, plum Korea, olive
 * Indonesia, slate-blue UK) but the card structure never changes.
 */
const countryAccent: Record<string, { text: string; edge: string }> = {
  japan: { text: "text-coral", edge: "group-hover:border-coral/60" },
  "south-korea": { text: "text-lavender", edge: "group-hover:border-lavender/60" },
  indonesia: { text: "text-success", edge: "group-hover:border-success/60" },
  "united-kingdom": { text: "text-sky", edge: "group-hover:border-sky/60" },
};

const defaultAccent = { text: "text-primary", edge: "group-hover:border-primary/60" };

export function CountryCard({ country, className }: { country: CountryCardData; className?: string }) {
  const { locale } = useLocale();
  const isId = locale === "id";
  const accent = countryAccent[country.slug] ?? defaultAccent;
  const blurb =
    tx(country.introduction, locale) ||
    (isId ? "Jelajahi perjalanan budaya" : "Explore cultural journeys");

  return (
    <Link
      href={`/explore/${country.slug}`}
      className={cn(
        "surface-paper group flex h-full flex-col rounded-lg p-5",
        "transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-md)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        accent.edge,
        className
      )}
    >
      {/* Flag plate — a squared stamp, not a rounded app icon. */}
      <div className="mb-4 flex items-start justify-between">
        <span
          className="flex h-11 w-11 items-center justify-center rounded-xs border border-border bg-surface-alt text-2xl leading-none transition-transform duration-300 group-hover:-rotate-3"
          aria-hidden="true"
        >
          {country.flagEmoji}
        </span>
        <span className={cn("font-mono text-[0.625rem] uppercase tracking-[0.14em]", accent.text)}>
          {isId ? "Budaya" : "Culture"}
        </span>
      </div>

      <h3 className="font-heading text-xl font-semibold leading-tight text-fg">{tx(country.name, locale)}</h3>

      <p className="mt-2 min-h-14 flex-1 text-[0.8125rem] leading-relaxed text-text-muted">{blurb}</p>

      <div className="mt-4 flex items-baseline justify-between border-t border-border pt-3">
        {typeof country.journeyCount === "number" && country.journeyCount > 0 ? (
          <span className="num text-[0.6875rem] uppercase tracking-[0.1em] text-text-subtle">
            {country.journeyCount} {isId ? "perjalanan" : country.journeyCount === 1 ? "journey" : "journeys"}
          </span>
        ) : (
          <span className="num text-[0.6875rem] uppercase tracking-[0.1em] text-text-subtle">
            {isId ? "Segera hadir" : "Coming soon"}
          </span>
        )}
        <span className={cn("inline-flex items-center gap-1 text-[0.8125rem] font-semibold transition-transform group-hover:translate-x-0.5", accent.text)}>
          {isId ? "Jelajahi" : "Explore"}
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M2 8h11M9 4l4 4-4 4" strokeLinecap="square" />
          </svg>
        </span>
      </div>

      {typeof country.progress === "number" && country.progress > 0 && (
        <div className="mt-3">
          <div className="mb-1 flex justify-between font-mono text-[0.625rem] uppercase tracking-[0.1em] text-text-subtle">
            <span>{isId ? "Progres Anda" : "Your progress"}</span>
            <span>{country.progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-xs border border-border bg-surface-alt">
            <div className="h-full bg-primary transition-all" style={{ width: `${country.progress}%` }} />
          </div>
        </div>
      )}
    </Link>
  );
}
