import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/section-heading";

const stats = [
  { label: "Countries Explored", value: "0", max: 4 },
  { label: "Journeys Completed", value: "0", max: 7 },
  { label: "Culture XP", value: "0", max: 1000 },
];

const stamps = ["🇯🇵", "🇰🇷", "🇮🇩", "🇬🇧"];

export function PassportPreviewSection() {
  return (
    <section aria-labelledby="passport-title" className="border-b border-border bg-bg">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <SectionHeading
          eyebrow="Culture Passport"
          title="Every journey earns a stamp."
          description="Track your progress across cultures in a premium passport that grows with you."
          className="mb-10"
        />

        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          {/* LEFT — copy + CTA */}
          <div className="flex flex-col gap-4">
            <p className="text-base leading-relaxed text-text-muted">
              Your Culture Passport is your personal record of every culture you&apos;ve explored,
              every journey you&apos;ve completed, and every cultural insight you&apos;ve earned.
            </p>

            <ul className="flex flex-col gap-3">
              {[
                "Earn stamps for each culture explored",
                "Track Cultural Awareness scores across four dimensions",
                "Unlock achievements as your understanding deepens",
                "Share your progress with a personal passport",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2 text-sm text-fg">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--color-accent)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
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

          {/* RIGHT — passport visual (premium navy + gold) */}
          {/* Only this component is dark — surrounding content stays light */}
          <div className="relative">
            <div className="relative overflow-hidden rounded-2xl border border-amber-900/40 bg-[#0F172A] p-6 shadow-lg">
              {/* Decorative corner accents (solid, no gradient) */}
              <div
                aria-hidden="true"
                className="absolute left-3 top-3 h-8 w-8 rounded-tl-lg border-l-2 border-t-2 border-amber-500/40"
              />
              <div
                aria-hidden="true"
                className="absolute right-3 top-3 h-8 w-8 rounded-tr-lg border-r-2 border-t-2 border-amber-500/40"
              />
              <div
                aria-hidden="true"
                className="absolute bottom-3 left-3 h-8 w-8 rounded-bl-lg border-b-2 border-l-2 border-amber-500/40"
              />
              <div
                aria-hidden="true"
                className="absolute bottom-3 right-3 h-8 w-8 rounded-br-lg border-b-2 border-r-2 border-amber-500/40"
              />

              {/* Passport header */}
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
                    Culture Passport
                  </p>
                  <p className="font-heading text-lg font-semibold text-white">
                    Global Explorer
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/15 text-amber-400"
                >
                  ★
                </span>
              </div>

              {/* Stats */}
              <dl className="mt-5 grid grid-cols-3 gap-3">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-lg border border-amber-500/15 bg-white/[0.03] p-3 text-center"
                  >
                    <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                      {stat.label}
                    </dt>
                    <dd className="mt-1 font-heading text-xl font-bold text-white">
                      {stat.value}
                      <span className="text-xs font-normal text-slate-500">/{stat.max}</span>
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Stamps */}
              <div className="mt-5">
                <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Stamps
                </p>
                <div className="flex flex-wrap gap-3">
                  {stamps.map((stamp, i) => (
                    <span
                      key={i}
                      className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-amber-500/30 text-2xl opacity-40"
                      aria-hidden="true"
                    >
                      {stamp}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Locked — complete a journey to earn your first stamp.
                </p>
              </div>

              {/* Achievements preview */}
              <div className="mt-5 border-t border-amber-500/20 pt-4">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Achievements
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-amber-500/20 px-3 py-1 text-xs text-amber-300/60">
                    First Steps
                  </span>
                  <span className="rounded-full border border-amber-500/20 px-3 py-1 text-xs text-amber-300/60">
                    Culture Curious
                  </span>
                  <span className="rounded-full border border-amber-500/20 px-3 py-1 text-xs text-amber-300/60">
                    Bridge Builder
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
