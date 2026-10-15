import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export default function HomePage() {
  return (
    <>
      <section aria-labelledby="hero-title" className="border-b border-border">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div className="flex flex-col gap-6">
            <p className="text-sm font-medium text-primary">
              {siteConfig.tagline}
            </p>
            <h1
              id="hero-title"
              className="font-heading text-4xl font-semibold leading-tight tracking-tight text-fg sm:text-5xl lg:text-6xl"
            >
              Learn the language.
              <br />
              Understand the culture.
              <br />
              <span className="text-primary">Connect with the world.</span>
            </h1>
            <p className="max-w-lg text-lg text-text-muted">
              CultureBridge is an interactive cross-cultural learning platform. Go beyond vocabulary —
              learn when to use an expression, who it&apos;s appropriate with, and the cultural context
              that surrounds it.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/explore">
                <Button size="lg">
                  Start Exploring
                </Button>
              </Link>
              <Link href="/how-it-works">
                <Button variant="outline" size="lg">
                  How It Works
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 rounded-lg bg-surface-elevated/40"
            />
            <svg
              width="100%"
              height="420"
              viewBox="0 0 480 420"
              fill="none"
              className="max-w-md"
              role="img"
              aria-label="Illustration of a globe connecting people across cultures"
            >
              <circle cx="240" cy="210" r="160" fill="var(--color-primary)" fillOpacity="0.08" />
              <circle cx="240" cy="210" r="120" fill="none" stroke="var(--color-primary)" strokeWidth="1.5" strokeOpacity="0.3" />
              <circle cx="240" cy="210" r="80" fill="none" stroke="var(--color-primary)" strokeWidth="1.5" strokeOpacity="0.5" />
              <path d="M80 210h320M240 50v320" stroke="var(--color-primary)" strokeWidth="1.5" strokeOpacity="0.3" />
              <path d="M120 110c40 30 200 30 240 0M120 310c40-30 200-30 240 0" stroke="var(--color-primary)" strokeWidth="1.5" strokeOpacity="0.3" />
              <circle cx="240" cy="210" r="6" fill="var(--color-accent)" />
              <circle cx="160" cy="160" r="4" fill="var(--color-secondary)" />
              <circle cx="320" cy="170" r="4" fill="var(--color-secondary)" />
              <circle cx="180" cy="280" r="4" fill="var(--color-secondary)" />
              <circle cx="310" cy="270" r="4" fill="var(--color-secondary)" />
            </svg>
          </div>
        </div>
      </section>

      <section aria-labelledby="philosophy-title" className="border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <h2 id="philosophy-title" className="font-heading text-2xl font-semibold text-fg sm:text-3xl">
            Knowing a language is not the same as understanding how to communicate.
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-text-muted">
            CultureBridge doesn&apos;t just teach you what to say. It teaches you what an expression
            means, how to pronounce it, when to use it, who it&apos;s appropriate with, and the
            cultural context surrounding it.
          </p>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: "Explore", desc: "Browse cultures and discover journeys that match your goals." },
              { step: "Learn", desc: "Pick up context-aware expressions with audio and usage notes." },
              { step: "Practice", desc: "Step into interactive scenarios and make real decisions." },
              { step: "Understand", desc: "Earn passport stamps, XP, and a deeper cultural awareness." },
            ].map((item, i) => (
              <li key={item.step} className="flex flex-col gap-2 border-l-2 border-primary/30 pl-4">
                <span className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
                  Step {i + 1}
                </span>
                <h3 className="font-heading text-lg font-semibold text-fg">{item.step}</h3>
                <p className="text-sm text-text-muted">{item.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="cultures-title">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="cultures-title" className="font-heading text-2xl font-semibold text-fg sm:text-3xl">
                Cultures to explore
              </h2>
              <p className="mt-2 text-text-muted">Start with one. Expand your world from there.</p>
            </div>
            <Link href="/explore" className="hidden text-sm font-medium text-primary hover:underline sm:block">
              View all →
            </Link>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: "Indonesia", flag: "🇮🇩", topic: "Hospitality & warmth" },
              { name: "Japan", flag: "🇯🇵", topic: "Formality & respect" },
              { name: "South Korea", flag: "🇰🇷", topic: "Social hierarchy" },
              { name: "United Kingdom", flag: "🇬🇧", topic: "Politeness & understatement" },
            ].map((country) => (
              <li key={country.name}>
                <Link
                  href={`/explore/${country.name.toLowerCase().replace(/\s+/g, "-")}`}
                  className="flex flex-col gap-3 rounded-md border border-border bg-surface p-5 transition-colors hover:border-primary/40 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="text-3xl" aria-hidden="true">{country.flag}</span>
                  <span className="font-heading text-base font-semibold text-fg">{country.name}</span>
                  <span className="text-xs text-text-muted">{country.topic}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="cta-title" className="border-t border-border bg-surface">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:py-20">
          <h2 id="cta-title" className="font-heading text-2xl font-semibold text-fg sm:text-3xl">
            Ready to go beyond borders?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-text-muted">
            Create a free account and start your first cultural journey today.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register">
              <Button size="lg">Get Started Free</Button>
            </Link>
            <Link href="/explore">
              <Button variant="outline" size="lg">Explore First</Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
