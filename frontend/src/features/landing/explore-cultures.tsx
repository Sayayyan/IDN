import Link from "next/link";
import { SectionHeading } from "@/components/section-heading";
import { CountryCard, type CountryCardData } from "@/components/country-card";

const featuredCountries: (CountryCardData & { topic: string })[] = [
  {
    id: 1,
    name: "Japan",
    slug: "japan",
    flagEmoji: "🇯🇵",
    introduction: "Formality, respect, and the unspoken rules of communication.",
    journeyCount: 3,
    topic: "Formality & respect",
  },
  {
    id: 2,
    name: "South Korea",
    slug: "south-korea",
    flagEmoji: "🇰🇷",
    introduction: "Speech levels and hierarchy shape every interaction.",
    journeyCount: 1,
    topic: "Social hierarchy",
  },
  {
    id: 3,
    name: "Indonesia",
    slug: "indonesia",
    flagEmoji: "🇮🇩",
    introduction: "Warmth, hospitality, and the rhythm of daily life.",
    journeyCount: 1,
    topic: "Hospitality & warmth",
  },
  {
    id: 4,
    name: "United Kingdom",
    slug: "united-kingdom",
    flagEmoji: "🇬🇧",
    introduction: "Politeness, understatement, and dry humor as communication.",
    journeyCount: 1,
    topic: "Politeness & understatement",
  },
];

export function ExploreCulturesSection() {
  return (
    <section aria-labelledby="explore-title" className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Where to begin"
            title="Where do you want to explore?"
            description="Start with one culture. Expand your understanding from there."
          />
          <Link
            href="/explore"
            className="text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-sm"
          >
            View all cultures →
          </Link>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredCountries.map((country) => (
            <li key={country.id}>
              <CountryCard country={country} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
