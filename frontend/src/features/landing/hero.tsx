import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * Hero section.
 *
 * Two-column open layout on desktop (NOT inside a card — per design spec).
 * Left column: eyebrow + headline + description + CTAs (above the fold).
 * Right column: a cultural-learning illustration built from layered SVG shapes
 *   (no abstract corporate globe, no gradient blobs).
 */
export function LandingHero() {
  return (
    <section aria-labelledby="hero-title" className="border-b border-border bg-bg">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
        {/* LEFT */}
        <div className="flex flex-col gap-5">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-primary">
            <span aria-hidden="true" className="inline-block h-px w-6 bg-primary" />
            Explore Beyond Borders
          </p>

          <h1
            id="hero-title"
            className="font-heading text-3xl font-semibold leading-[1.1] tracking-tight text-fg sm:text-4xl lg:text-[2.75rem]"
          >
            Learn the language.
            <br />
            Understand the culture.
            <br />
            <span className="text-primary">Connect with the world.</span>
          </h1>

          <p className="max-w-lg text-base leading-relaxed text-text-muted sm:text-lg">
            CultureBridge helps you learn how people communicate across cultures — not only what
            words mean, but when, why, and how they are used.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/#explore">
              <Button size="lg">Start Exploring</Button>
            </Link>
            <Link href="/#how-it-works">
              <Button variant="outline" size="lg">
                How It Works
              </Button>
            </Link>
          </div>

          {/* Social proof line — quiet, no oversized stat blocks */}
          <p className="mt-2 text-sm text-text-subtle">
            Free to start. No credit card required.
          </p>
        </div>

        {/* RIGHT — cultural-learning illustration */}
        <div className="relative">
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}

function HeroIllustration() {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-md">
      {/* Soft backing panel (solid color, not gradient) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-2xl bg-primary/5"
      />

      {/* Speech bubble: "Hajimemashite" */}
      <div className="absolute left-6 top-6 max-w-[180px] rounded-2xl rounded-bl-sm border border-border bg-surface p-3 shadow-sm">
        <p className="font-heading text-sm font-semibold text-fg">Hajimemashite</p>
        <p className="text-xs text-text-muted">Nice to meet you</p>
        <span
          aria-hidden="true"
          className="absolute -bottom-1 left-4 h-3 w-3 rotate-45 border-b border-l border-border bg-surface"
        />
      </div>

      {/* Speech bubble: "Senang bertemu denganmu" */}
      <div className="absolute bottom-20 right-6 max-w-[200px] rounded-2xl rounded-br-sm border border-border bg-surface p-3 shadow-sm">
        <p className="font-heading text-sm font-semibold text-fg">Senang bertemu denganmu</p>
        <p className="text-xs text-text-muted">Pleased to meet you</p>
        <span
          aria-hidden="true"
          className="absolute -top-1 right-4 h-3 w-3 rotate-45 border-t border-r border-border bg-surface"
        />
      </div>

      {/* Learner avatar (simple, non-stereotypical) */}
      <svg
        viewBox="0 0 240 240"
        className="absolute inset-0 m-auto h-full w-full p-6"
        role="img"
        aria-label="Two learners exchanging greetings in different languages"
      >
        {/* Learner 1 — left */}
        <circle cx="80" cy="120" r="34" fill="var(--color-primary)" fillOpacity="0.12" />
        <circle cx="80" cy="112" r="11" fill="var(--color-primary)" />
        <path
          d="M62 138c0-10 8-16 18-16s18 6 18 16"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Learner 2 — right */}
        <circle cx="160" cy="120" r="34" fill="var(--color-secondary)" fillOpacity="0.12" />
        <circle cx="160" cy="112" r="11" fill="var(--color-secondary)" />
        <path
          d="M142 138c0-10 8-16 18-16s18 6 18 16"
          fill="none"
          stroke="var(--color-secondary)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Connecting line — human connection */}
        <path
          d="M114 120h12"
          stroke="var(--color-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="3 3"
        />

        {/* Travel-learning motif: small location pins */}
        <path
          d="M40 60c-3 0-6 2-6 6 0 4 6 10 6 10s6-6 6-10c0-4-3-6-6-6Zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z"
          fill="var(--color-accent)"
          opacity="0.6"
        />
        <path
          d="M200 180c-3 0-6 2-6 6 0 4 6 10 6 10s6-6 6-10c0-4-3-6-6-6Zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z"
          fill="var(--color-secondary)"
          opacity="0.6"
        />
      </svg>

      {/* Culture chip badges */}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-muted shadow-sm">
          🇯🇵 JP
        </span>
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-muted shadow-sm">
          🇰🇷 KR
        </span>
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-muted shadow-sm">
          🇮🇩 ID
        </span>
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-muted shadow-sm">
          🇬🇧 UK
        </span>
      </div>
    </div>
  );
}
