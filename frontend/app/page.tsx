import Link from "next/link";
import { LandingHero } from "@/features/landing/hero";
import { HowItWorksSection } from "@/features/landing/how-it-works";
import { FeaturedJourneySection } from "@/features/landing/featured-journey";
import { ScenarioPreviewSection } from "@/features/landing/scenario-preview";
import { PassportPreviewSection } from "@/features/landing/passport-preview";
import { WhyCultureBridgeSection } from "@/features/landing/why-culturebridge";
import { FinalCtaSection } from "@/features/landing/final-cta";
import { CountryCard, type CountryCardData } from "@/components/country-card";
import { CountryCardSkeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/components/section-heading";
import { contentApi } from "@/services/content";
import type { Country } from "@/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let countries: Country[] = [];
  let errored = false;

  try {
    countries = await contentApi.countries(false);
  } catch {
    errored = true;
  }

  return (
    <>
      {/* 1. Hero */}
      <LandingHero />

      {/* 2. Explore Cultures (from DB, live data) */}
      <section aria-labelledby="explore-title" id="explore" className="border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Where to begin"
              title={
                <span id="explore-title">Where do you want to explore?</span>
              }
              description="Start with one culture. Expand your understanding from there."
            />
            <Link
              href="#how-it-works"
              className="hidden text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-sm sm:block"
            >
              How it works →
            </Link>
          </div>

          {errored ? (
            <div className="mt-10 rounded-2xl border border-border bg-surface p-6 text-sm text-text-muted">
              We couldn&apos;t load cultures right now. Please try again later.
            </div>
          ) : countries.length === 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <CountryCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {countries.map((country) => (
                <li key={country.id}>
                  <CountryCard
                    country={
                      {
                        id: country.id,
                        name: country.name,
                        slug: country.slug,
                        flagEmoji: country.flagEmoji,
                        introduction: country.introduction,
                        journeyCount: country.journeyCount ?? 0,
                      } satisfies CountryCardData
                    }
                  />
                </li>
              ))}
            </ul>
          )}

          <p className="mt-6 text-sm text-text-subtle">
            No account needed to preview cultures and journeys. Sign up when you&apos;re ready to
            start learning.
          </p>
        </div>
      </section>

      {/* 3. How CultureBridge Works */}
      <HowItWorksSection />

      {/* 4. Featured Culture Journey */}
      <FeaturedJourneySection />

      {/* 5. Interactive Cultural Scenario Preview */}
      <ScenarioPreviewSection />

      {/* 6. Culture Passport */}
      <PassportPreviewSection />

      {/* 7. Why CultureBridge */}
      <WhyCultureBridgeSection />

      {/* 8. Final CTA */}
      <FinalCtaSection />
    </>
  );
}
