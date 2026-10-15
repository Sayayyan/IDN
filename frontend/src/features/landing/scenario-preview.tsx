import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SectionHeading } from "@/components/section-heading";
import { cn } from "@/lib/utils";

const choices = [
  {
    label: "Introduce yourself with a small bow and \"Hajimemashite.\"",
    preview: "Great approach",
    variant: "success" as const,
  },
  {
    label: "Smile and say \"Hi! I'm [name].\"",
    preview: "Good approach",
    variant: "primary" as const,
  },
  {
    label: "Ignore him and look at your phone.",
    preview: "Could be better",
    variant: "warning" as const,
  },
];

export function ScenarioPreviewSection() {
  return (
    <section
      aria-labelledby="scenario-title"
      id="scenario-preview"
      className="border-b border-border bg-surface"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <SectionHeading
          align="center"
          eyebrow="Interactive Cultural Scenario"
          title="This is not a quiz. It&apos;s a story you live."
          description="Step into real situations. Your choices shape what happens next — and teach you more about the culture than any flashcard could."
          className="mx-auto mb-12"
        />

        {/* Scenario preview card — cards are appropriate here (functional purpose) */}
        <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-border bg-bg shadow-sm">
          {/* Header band */}
          <div className="flex items-center justify-between gap-3 border-b border-border bg-primary/5 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden="true">🇯🇵</span>
              <div>
                <p className="text-xs font-medium text-text-subtle">Japan — Meeting New People</p>
                <p className="text-sm font-semibold text-fg">First Day at School</p>
              </div>
            </div>
            <Badge variant="outline">Situation 2 of 5</Badge>
          </div>

          <div className="p-5 sm:p-6">
            {/* Progress */}
            <div className="mb-5">
              <Progress value={2} max={5} label="Situation 2 of 5" />
            </div>

            {/* Character */}
            <div className="mb-4 flex items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-heading text-sm font-semibold text-primary"
              >
                H
              </div>
              <div>
                <p className="text-xs text-text-subtle">Character</p>
                <p className="font-medium text-fg">Haruto</p>
              </div>
            </div>

            {/* Dialogue */}
            <blockquote className="border-l-2 border-primary/30 pl-4 py-1">
              <p className="text-base leading-relaxed text-fg">
                &ldquo;Hi! You must be the new exchange student.&rdquo;
              </p>
            </blockquote>

            {/* Question */}
            <p className="mt-6 mb-3 text-sm font-semibold text-fg">
              What would you do?
            </p>

            {/* Choices — preview only, not interactive on landing */}
            <ul className="flex flex-col gap-2">
              {choices.map((choice, i) => {
                const letter = String.fromCharCode(65 + i);
                return (
                  <li
                    key={choice.label}
                    className={cn(
                      "flex items-start gap-3 rounded-md border p-4",
                      i === 0
                        ? "border-success/30 bg-success/5"
                        : "border-border bg-bg"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium text-text-muted"
                    >
                      {letter}
                    </span>
                    <span className="flex-1 text-sm text-fg">{choice.label}</span>
                    {i === 0 && (
                      <Badge variant={choice.variant}>{choice.preview}</Badge>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* Culture insight hint — subtle, not card-in-card */}
            <p className="mt-5 border-l-2 border-accent/40 pl-3 text-xs italic text-text-muted">
              <span className="font-semibold text-fg">Culture Insight: </span>
              A small bow signals respect and awareness of social setting — but context matters.
              These notes describe common patterns, not absolute rules.
            </p>

            <p className="mt-4 text-center text-xs text-text-subtle">
              ↑ Preview only. Real scenarios are interactive and adapt to your choices.
            </p>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Link href="/scenarios/1">
            <Button size="lg">Try the demo scenario</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
