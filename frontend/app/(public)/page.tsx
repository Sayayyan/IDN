import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { Counter } from "@/components/ui/counter";
import { CountryCard, type CountryCardData } from "@/components/country-card";
import { CountryCardSkeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LandingBottomBar } from "@/components/layout/footer";
import { contentApi } from "@/services/content";
import type { Country } from "@/types";

export const dynamic = "force-dynamic";

const features = [
  {
    icon: "🗣️",
    title: "Learn Expressions",
    description:
      "Context-aware language lessons with audio, transliteration, formality, and usage notes — not just vocabulary.",
  },
  {
    icon: "🌍",
    title: "Understand Culture",
    description:
      "Culture Insights explain the when, why, and with-whom behind communication — never stereotypes.",
  },
  {
    icon: "🎭",
    title: "Practice Scenarios",
    description:
      "Interactive branching situations let you make real choices and see their cultural impact.",
  },
  {
    icon: "🛂",
    title: "Build Your Passport",
    description:
      "Earn stamps, track Cultural Awareness scores, and grow your cross-cultural confidence.",
  },
];

const stats = [
  { value: 4, suffix: "", label: "Cultures", icon: "🌍" },
  { value: 7, suffix: "", label: "Journeys", icon: "🗺️" },
  { value: 1, suffix: "", label: "Demo Scenario", icon: "🎭" },
  { value: 100, suffix: "%", label: "Free to Start", icon: "✨" },
];

const steps = [
  { step: 1, title: "Pick a Culture", description: "Choose where you want to begin exploring." },
  { step: 2, title: "Learn the Language", description: "Study expressions with audio and context." },
  { step: 3, title: "Step into Scenarios", description: "Make real choices in cultural situations." },
  { step: 4, title: "Earn Your Passport", description: "Track progress and build cultural awareness." },
];

const expressions = [
  { jp: "Hajimemashite", en: "Nice to meet you" },
  { jp: "Yoroshiku onegaishimasu", en: "Please treat me well" },
  { jp: "Watashi wa [name] desu", en: "I am [name]" },
];

const scenarioChoices = [
  { label: "Bow slightly and introduce yourself formally", preview: "Great Choice", variant: "success" as const },
  { label: "Smile and say a casual \"Hi!\"", preview: "Good Approach", variant: "primary" as const },
  { label: "Look at your phone and pretend not to notice", preview: "Could Be Better", variant: "warning" as const },
];

export default async function HomePage() {
  let countries: Country[] = [];
  let errored = false;
  try {
    countries = await contentApi.countries(false);
  } catch {
    errored = true;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 pointer-events-none" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8 lg:py-32">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            {/* Left */}
            <Reveal whenVisible={false} className="flex flex-col gap-6">
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                <span className="text-sm font-medium text-primary">Interactive Cross-Cultural Learning</span>
              </div>
              <h1 className="font-heading text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Learn the language.
                <br />
                <span className="text-primary">Understand the culture.</span>
              </h1>
              <p className="max-w-lg text-lg text-muted">
                CultureBridge helps you learn how people communicate across cultures — not only
                what words mean, but when, why, and how they are used.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/#explore">
                  <Button size="lg" className="w-full sm:w-auto">
                    Start Exploring
                    <span aria-hidden="true" className="ml-1">→</span>
                  </Button>
                </Link>
                <Link href="/#how-it-works">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    How It Works
                  </Button>
                </Link>
              </div>
            </Reveal>

            {/* Right — preview card */}
            <Reveal whenVisible={false} delay={120} className="mt-8 lg:mt-0">
              <div className="relative">
                <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-3xl" aria-hidden="true" />
                <div className="relative rounded-3xl border border-border bg-card p-8 shadow-lg">
                  <div className="flex flex-col gap-4">
                    {/* Header */}
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                        <span className="text-2xl" aria-hidden="true">🇯🇵</span>
                      </div>
                      <div>
                        <p className="font-bold text-foreground">Cultural Scenario</p>
                        <p className="text-xs text-muted">Try a situation before you start</p>
                      </div>
                    </div>

                    {/* Featured highlight */}
                    <div className="rounded-xl bg-primary/5 p-4">
                      <div className="mb-1 flex items-center gap-2">
                        <span aria-hidden="true">⭐</span>
                        <span className="text-sm font-semibold text-primary">Flagship Feature</span>
                      </div>
                      <p className="text-sm text-muted">
                        Step into real <strong>cultural situations</strong>, make choices, and see how
                        they shape your <strong>cultural awareness</strong>.
                      </p>
                    </div>

                    {/* Mini grid */}
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: "Expressions", icon: "🗣️" },
                        { label: "Scenarios", icon: "🎭" },
                        { label: "Passport", icon: "🛂" },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-center"
                        >
                          <div className="mb-1 text-2xl" aria-hidden="true">{item.icon}</div>
                          <div className="text-xs font-semibold text-foreground">{item.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Avatar stack + stat */}
                    <div className="flex items-center gap-2 pt-1">
                      <div className="flex -space-x-2" aria-hidden="true">
                        <div className="h-7 w-7 rounded-full border-2 border-white bg-primary" />
                        <div className="h-7 w-7 rounded-full border-2 border-white bg-primary/70" />
                        <div className="h-7 w-7 rounded-full border-2 border-white bg-primary/40" />
                      </div>
                      <span className="text-xs text-muted">
                        <strong>Free to start</strong> — no credit card required
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===== EXPLORE CULTURES (live data) ===== */}
      <section id="explore" className="border-t border-border bg-white py-12 dark:bg-background sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-12 text-center">
            <h2 className="mb-3 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              Where do you want to explore?
            </h2>
            <p className="mx-auto max-w-2xl text-muted">
              Start with one culture. Each opens a doorway to language, context, and the way people
              connect. No account needed to preview.
            </p>
          </Reveal>

          {errored ? (
            <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted">
              We couldn&apos;t load cultures right now. Please try again later.
            </div>
          ) : countries.length === 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <CountryCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {countries.map((country, index) => (
                <Reveal key={country.id} delay={index * 100}>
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
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section id="features" className="py-12 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-16 text-center">
            <h2 className="mb-3 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              What you&apos;ll experience
            </h2>
            <p className="mx-auto max-w-2xl text-muted">
              Four pillars that turn memorising words into genuine cross-cultural understanding.
            </p>
          </Reveal>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 100}>
                <div className="group h-full rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-2xl transition-transform group-hover:scale-110">
                    {feature.icon}
                  </div>
                  <h3 className="mb-2 font-heading text-lg font-semibold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">{feature.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section id="stats" className="border-t border-border bg-white py-12 dark:bg-background sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 100}>
                <div className="hover-lift rounded-2xl border border-border bg-card p-6 text-center">
                  <div className="mb-3 text-3xl" aria-hidden="true">{stat.icon}</div>
                  <div className="mb-1 font-heading text-3xl font-bold text-foreground sm:text-4xl">
                    <Counter to={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-sm text-muted">{stat.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section id="how-it-works" className="py-12 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-16 text-center">
            <h2 className="mb-3 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              How CultureBridge works
            </h2>
            <p className="mx-auto max-w-2xl text-muted">
              Four steps that turn curiosity into cultural understanding.
            </p>
          </Reveal>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <Reveal key={step.step} delay={index * 120}>
                <div className="relative text-center">
                  {index < steps.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="absolute left-[calc(50%+2.5rem)] top-10 hidden w-[calc(100%-3rem)] border-t-2 border-dashed border-primary/30 lg:block"
                    />
                  )}
                  <div className="relative z-10 mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                    <span className="font-heading text-2xl font-bold text-primary">{step.step}</span>
                  </div>
                  <h3 className="mb-2 font-heading text-lg font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED JOURNEY ===== */}
      <section id="featured-journey" className="border-t border-border bg-white py-12 dark:bg-background sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-12 text-center">
            <h2 className="mb-3 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              A real journey, not a vocabulary list
            </h2>
            <p className="mx-auto max-w-2xl text-muted">
              See how a Culture Journey moves from language to culture to interactive practice.
            </p>
          </Reveal>

          <Reveal>
            <div className="grid gap-6 lg:grid-cols-5">
              {/* Left: journey meta */}
              <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 lg:col-span-2">
                <div className="flex items-center gap-3">
                  <span className="text-3xl" aria-hidden="true">🇯🇵</span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">Japan</p>
                    <h3 className="font-heading text-xl font-semibold text-foreground">Meeting New People</h3>
                  </div>
                </div>
                <Badge variant="outline" className="w-fit">Beginner</Badge>
                <p className="text-sm leading-relaxed text-muted">
                  Your first day at a Japanese school. A classmate approaches you. How do you
                  introduce yourself?
                </p>
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
                    Journey stages
                  </p>
                  <ol className="flex flex-wrap items-center gap-2 text-sm">
                    {["Language", "Practice", "Culture Insight", "Scenario", "Final Challenge"].map((stage, i, arr) => (
                      <li key={stage} className="flex items-center gap-2">
                        <span className="font-medium text-foreground">{stage}</span>
                        {i < arr.length - 1 && <span aria-hidden="true" className="text-muted">→</span>}
                      </li>
                    ))}
                  </ol>
                </div>
                <Link href="/journeys/meeting-new-people-japan" className="mt-2">
                  <Button className="w-full sm:w-auto">Explore Journey</Button>
                </Link>
              </div>

              {/* Right: expressions */}
              <div className="flex flex-col gap-4 lg:col-span-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Expressions you&apos;ll learn
                </p>
                <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                  {expressions.map((exp, i) => (
                    <li key={exp.jp} className="flex flex-col gap-1 p-5">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-heading text-lg font-semibold text-foreground">{exp.jp}</p>
                        <span className="text-xs font-medium text-muted">#{i + 1}</span>
                      </div>
                      <p className="text-sm font-medium text-primary">{exp.en}</p>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-muted">
                  Each expression includes audio, transliteration, formality, and usage notes.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===== SCENARIO PREVIEW ===== */}
      <section id="scenario-preview" className="py-12 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-12 text-center">
            <h2 className="mb-3 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              This is not a quiz. It&apos;s a story you live.
            </h2>
            <p className="mx-auto max-w-2xl text-muted">
              Step into real situations. Your choices shape what happens next — and teach you more
              about the culture than any flashcard could.
            </p>
          </Reveal>

          <Reveal>
            <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
              <div className="flex items-center justify-between gap-3 border-b border-border bg-primary/5 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl" aria-hidden="true">🇯🇵</span>
                  <div>
                    <p className="text-xs font-medium text-muted">Japan — Meeting New People</p>
                    <p className="text-sm font-semibold text-foreground">First Day at School</p>
                  </div>
                </div>
                <Badge variant="outline">Situation 2 of 5</Badge>
              </div>
              <div className="p-5 sm:p-6">
                <div className="mb-5">
                  <div className="mb-1 flex justify-between text-xs text-muted">
                    <span>Situation 2 of 5</span>
                    <span>40%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                    <div className="h-full rounded-full bg-primary" style={{ width: "40%" }} />
                  </div>
                </div>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-heading text-sm font-semibold text-primary">
                    H
                  </div>
                  <div>
                    <p className="text-xs text-muted">Character</p>
                    <p className="font-medium text-foreground">Haruto</p>
                  </div>
                </div>
                <blockquote className="border-l-2 border-primary/30 py-1 pl-4">
                  <p className="text-base leading-relaxed text-foreground">
                    &ldquo;Hi! You must be the new exchange student.&rdquo;
                  </p>
                </blockquote>
                <p className="mt-6 mb-3 text-sm font-semibold text-foreground">What would you do?</p>
                <ul className="flex flex-col gap-2">
                  {scenarioChoices.map((choice, i) => {
                    const letter = String.fromCharCode(65 + i);
                    return (
                      <li
                        key={choice.label}
                        className={`flex items-start gap-3 rounded-md border p-4 ${
                          i === 0
                            ? "border-success/30 bg-success/5"
                            : "border-border bg-background"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium text-muted"
                        >
                          {letter}
                        </span>
                        <span className="flex-1 text-sm text-foreground">{choice.label}</span>
                        {i === 0 && <Badge variant={choice.variant}>{choice.preview}</Badge>}
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-5 border-l-2 border-accent/40 pl-3 text-xs italic text-muted">
                  <span className="font-semibold text-foreground">Culture Insight: </span>
                  A small bow signals respect — but context matters. These notes describe common
                  patterns, not absolute rules.
                </p>
                <p className="mt-4 text-center text-xs text-muted">
                  ↑ Preview only. Real scenarios are interactive and adapt to your choices.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="mt-8 flex justify-center">
            <Link href="/scenarios/1">
              <Button size="lg">Try the demo scenario</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== CULTURE PASSPORT (navy + gold) ===== */}
      <section id="passport" className="border-t border-border bg-white py-12 dark:bg-background sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <Reveal>
              <div className="flex flex-col gap-4">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
                  Culture Passport
                </p>
                <h2 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
                  Every journey earns a stamp.
                </h2>
                <p className="text-base leading-relaxed text-muted">
                  Your Culture Passport is your personal record of every culture you&apos;ve
                  explored, every journey you&apos;ve completed, and every cultural insight
                  you&apos;ve earned.
                </p>
                <ul className="flex flex-col gap-3">
                  {[
                    "Earn stamps for each culture explored",
                    "Track Cultural Awareness scores across four dimensions",
                    "Unlock achievements as your understanding deepens",
                    "Share your progress with a personal passport",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm text-foreground">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs text-accent"
                      >
                        ✓
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2">
                  <Link href="/register">
                    <Button variant="gold">Start your passport</Button>
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={150}>
              <div className="relative overflow-hidden rounded-2xl border border-amber-900/40 bg-[#0F172A] p-6 shadow-lg">
                <div aria-hidden="true" className="absolute left-3 top-3 h-8 w-8 rounded-tl-lg border-l-2 border-t-2 border-amber-500/40" />
                <div aria-hidden="true" className="absolute right-3 top-3 h-8 w-8 rounded-tr-lg border-r-2 border-t-2 border-amber-500/40" />
                <div aria-hidden="true" className="absolute bottom-3 left-3 h-8 w-8 rounded-bl-lg border-b-2 border-l-2 border-amber-500/40" />
                <div aria-hidden="true" className="absolute bottom-3 right-3 h-8 w-8 rounded-br-lg border-b-2 border-r-2 border-amber-500/40" />
                <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
                      Culture Passport
                    </p>
                    <p className="font-heading text-lg font-semibold text-white">Global Explorer</p>
                  </div>
                  <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">★</span>
                </div>
                <dl className="mt-5 grid grid-cols-3 gap-3">
                  {[
                    { label: "Countries", value: 0, max: 4 },
                    { label: "Journeys", value: 0, max: 7 },
                    { label: "Culture XP", value: 0, max: 1000 },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-lg border border-amber-500/15 bg-white/[0.03] p-3 text-center">
                      <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-400">{stat.label}</dt>
                      <dd className="mt-1 font-heading text-xl font-bold text-white">
                        {stat.value}<span className="text-xs font-normal text-slate-500">/{stat.max}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-5">
                  <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">Stamps</p>
                  <div className="flex flex-wrap gap-3">
                    {["🇯🇵", "🇰🇷", "🇮🇩", "🇬🇧"].map((stamp, i) => (
                      <span
                        key={i}
                        aria-hidden="true"
                        className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-amber-500/30 text-2xl opacity-40"
                      >
                        {stamp}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Locked — complete a journey to earn your first stamp.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===== IMPACT / WHY ===== */}
      <section id="impact" className="py-12 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <blockquote className="mb-8 font-heading text-2xl font-semibold leading-relaxed text-foreground sm:text-3xl">
              &ldquo;Knowing a language is not the same as understanding how to communicate. CultureBridge
              exists to bridge that gap — respectfully, practically, and humanely.&rdquo;
            </blockquote>
          </Reveal>
          <Reveal delay={150}>
            <p className="mx-auto max-w-2xl text-muted">
              Built for learners who want to go beyond translation — to understand when, why, and how
              people communicate across cultures. Every insight describes common patterns, never
              stereotypes, because individual experiences always vary.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="py-12 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-primary p-6 text-center sm:p-10 lg:p-12">
              <div className="absolute inset-0 opacity-10" aria-hidden="true">
                <div className="absolute left-0 top-0 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
                <div className="absolute bottom-0 right-0 h-60 w-60 translate-x-1/3 translate-y-1/3 rounded-full bg-white" />
              </div>
              <div className="relative z-10">
                <h2 className="mb-4 font-heading text-3xl font-bold text-white sm:text-4xl">
                  Ready to go beyond borders?
                </h2>
                <p className="mx-auto mb-8 max-w-lg text-white/80">
                  Create a free account and start your first cultural journey today. No pressure,
                  no payment — just learning.
                </p>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 font-semibold text-primary shadow-lg transition-colors hover:bg-gray-50 dark:hover:bg-gray-100"
                >
                  Get Started Free
                  <span aria-hidden="true">→</span>
                </Link>
                <p className="mt-6 text-sm text-white/70">
                  Already have an account?{" "}
                  <Link href="/login" className="font-medium underline">
                    Sign in
                  </Link>
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===== DARK BOTTOM BAR — landing page only ===== */}
      <LandingBottomBar />
    </div>
  );
}
