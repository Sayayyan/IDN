import Link from "next/link";
import { cn } from "@/lib/utils";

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
 * Subtle per-country accent tint — each culture gets its own hue band,
 * but all stay within the design system palette (no gradients, solid only).
 */
const countryAccent: Record<string, { tint: string; ring: string; chip: string }> = {
  japan: { tint: "bg-rose-50 dark:bg-rose-950/30", ring: "hover:border-rose-300 dark:hover:border-rose-800", chip: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300" },
  "south-korea": { tint: "bg-sky-50 dark:bg-sky-950/30", ring: "hover:border-sky-300 dark:hover:border-sky-800", chip: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300" },
  indonesia: { tint: "bg-amber-50 dark:bg-amber-950/30", ring: "hover:border-amber-300 dark:hover:border-amber-800", chip: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300" },
  "united-kingdom": { tint: "bg-indigo-50 dark:bg-indigo-950/30", ring: "hover:border-indigo-300 dark:hover:border-indigo-800", chip: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300" },
};

const defaultAccent = { tint: "bg-primary/5", ring: "hover:border-primary/40", chip: "bg-primary/10 text-primary" };

export function CountryCard({ country, className }: { country: CountryCardData; className?: string }) {
  const accent = countryAccent[country.slug] ?? defaultAccent;
  const blurb =
    country.introduction && country.introduction.length > 90
      ? `${country.introduction.slice(0, 90).trim()}…`
      : country.introduction ?? "Explore cultural journeys";

  return (
    <Link
      href={`/explore/${country.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300",
        "hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        accent.ring,
        className
      )}
    >
      {/* Tinted header band (solid color, no gradient) */}
      <div className={cn("flex h-20 items-center justify-between px-5", accent.tint)}>
        <span className="text-4xl leading-none" aria-hidden="true">
          {country.flagEmoji}
        </span>
        {typeof country.journeyCount === "number" && country.journeyCount > 0 && (
          <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", accent.chip)}>
            {country.journeyCount} {country.journeyCount === 1 ? "journey" : "journeys"}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-heading text-lg font-semibold text-fg">{country.name}</h3>
        <p className="text-sm leading-relaxed text-text-muted">{blurb}</p>

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-sm font-medium text-primary transition-transform group-hover:translate-x-0.5">
            Explore →
          </span>
          {typeof country.progress === "number" && country.progress > 0 && (
            <span className="text-xs font-medium text-text-subtle">
              {country.progress}% complete
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
