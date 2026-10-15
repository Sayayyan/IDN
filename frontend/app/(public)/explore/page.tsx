import { CountryCard } from "@/components/country-card";
import { CountryCardSkeleton } from "@/components/ui/skeleton";
import { contentApi } from "@/services/content";
import type { Country } from "@/types";

export const metadata = {
  title: "Explore Cultures",
  description: "Browse cultures available on CultureBridge and start your journey.",
};

export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  let countries: Country[] = [];
  let errored = false;

  try {
    countries = await contentApi.countries(false);
  } catch {
    errored = true;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
          Where to begin
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
          Explore Cultures
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-text-muted">
          Each culture opens a doorway. Start with one, and discover how language, context,
          and everyday interaction shape the way people connect.
        </p>
      </header>

      {errored ? (
        <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-text-muted">
          We couldn&apos;t load cultures right now. Please try again later.
        </div>
      ) : countries.length === 0 ? (
        <CountryGridSkeleton />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((country) => (
            <li key={country.id}>
              <CountryCard
                country={{
                  id: country.id,
                  name: country.name,
                  slug: country.slug,
                  flagEmoji: country.flagEmoji,
                  introduction: country.introduction,
                  journeyCount: country.journeyCount ?? 0,
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CountryGridSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <CountryCardSkeleton key={i} />
      ))}
    </div>
  );
}
