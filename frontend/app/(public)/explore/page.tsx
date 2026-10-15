import Link from "next/link";
import { Badge } from "@/components/ui/badge";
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
        <h1 className="font-heading text-3xl font-semibold text-fg sm:text-4xl">
          Explore Cultures
        </h1>
        <p className="mt-3 max-w-xl text-text-muted">
          Each culture opens a doorway. Start with one, and discover how language,
          context, and everyday interaction shape the way people connect.
        </p>
      </header>

      {errored ? (
        <div className="rounded-md border border-border p-6 text-sm text-text-muted">
          We couldn&apos;t load cultures right now. Please try again later.
        </div>
      ) : countries.length === 0 ? (
        <CountryGridSkeleton />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((country) => (
            <li key={country.id}>
              <Link
                href={`/explore/${country.slug}`}
                className="group flex h-full flex-col gap-4 rounded-md border border-border bg-surface p-6 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <div className="flex items-center gap-3">
                  <span className="text-4xl" aria-hidden="true">
                    {country.flagEmoji}
                  </span>
                  <div>
                    <h2 className="font-heading text-lg font-semibold text-fg group-hover:text-primary">
                      {country.name}
                    </h2>
                    <p className="text-xs text-text-subtle">
                      {country.journeyCount ?? 0} journeys available
                    </p>
                  </div>
                </div>
                <p className="line-clamp-3 text-sm text-text-muted">
                  {country.introduction}
                </p>
                <div className="mt-auto flex flex-wrap gap-2">
                  {(country.keyTopics ?? []).slice(0, 3).map((topic) => (
                    <Badge key={topic} variant="outline">
                      {topic}
                    </Badge>
                  ))}
                </div>
              </Link>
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
