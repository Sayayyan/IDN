import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/section-heading";

const expressions = [
  { jp: "Hajimemashite", en: "Nice to meet you", note: "First-meeting formal greeting" },
  { jp: "Watashi wa [name] desu", en: "I am [name]", note: "Standard self-introduction" },
  { jp: "Yoroshiku onegaishimasu", en: "Please treat me well", note: "Has no English equivalent — opens relationships" },
];

const stages = [
  "Language",
  "Practice",
  "Culture Insight",
  "Scenario",
  "Final Challenge",
];

export function FeaturedJourneySection() {
  return (
    <section aria-labelledby="featured-journey-title" className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <SectionHeading
          eyebrow="Featured journey"
          title="A real journey, not a vocabulary list"
          description="See how a Culture Journey moves from language to culture to interactive practice."
          className="mb-10"
        />

        <div className="grid gap-6 lg:grid-cols-5">
          {/* LEFT — journey meta + stages */}
          <div className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 lg:col-span-2">
            <div className="flex items-center gap-3">
              <span className="text-3xl" aria-hidden="true">🇯🇵</span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
                  Japan
                </p>
                <h3 className="font-heading text-xl font-semibold text-fg">
                  Meeting New People
                </h3>
              </div>
            </div>

            <Badge variant="outline" className="w-fit">Beginner</Badge>

            <p className="text-sm leading-relaxed text-text-muted">
              Your first day at a Japanese school. A classmate approaches you. How do you
              introduce yourself?
            </p>

            {/* Stage progression — open list, not cards-in-cards */}
            <div className="mt-2">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-subtle">
                Journey Progress
              </p>
              <ol className="flex flex-col gap-0">
                {stages.map((stage, i) => (
                  <li key={stage} className="flex items-center gap-3 py-2">
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium text-text-muted"
                    >
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium text-fg">{stage}</span>
                    {i < stages.length - 1 && (
                      <span aria-hidden="true" className="ml-auto text-text-subtle">→</span>
                    )}
                  </li>
                ))}
              </ol>
            </div>

            <Link href="/journeys/meeting-new-people-japan" className="mt-2">
              <Button className="w-full sm:w-auto">Explore Journey</Button>
            </Link>
          </div>

          {/* RIGHT — expressions preview */}
          <div className="flex flex-col gap-4 lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
              Expressions you&apos;ll learn
            </p>
            <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
              {expressions.map((exp, i) => (
                <li key={exp.jp} className="flex flex-col gap-1 p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-heading text-lg font-semibold text-fg">{exp.jp}</p>
                    <span className="text-xs font-medium text-text-subtle">#{i + 1}</span>
                  </div>
                  <p className="text-sm font-medium text-primary">{exp.en}</p>
                  <p className="text-xs text-text-muted">{exp.note}</p>
                </li>
              ))}
            </ul>

            <p className="text-xs text-text-subtle">
              Each expression includes audio, transliteration, formality, and usage notes.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
