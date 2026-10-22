import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PlayCircleIcon } from "@/components/ui/icons";
import { CountryShape } from "@/features/explore/country-shape";
import { CancelCultureButton } from "@/features/culture/cancel-culture-button";
import { cn } from "@/lib/utils";
import type { Journey, JourneyProgress } from "@/types";
import { JOURNEY_STAGES, completedStageCount, journeyStagePercent } from "./journey-stages";
import { tx } from "@/lib/content-id";

interface ContinueJourneyProps {
  journey: Journey;
  progress: JourneyProgress;
  isId: boolean;
  /** Active culture, when it matches this journey's country. */
  activeCulture?: {
    slug: string;
    name: string;
    completed: boolean;
  } | null;
}

/** Stage accent colors — fixed brand shares per learning stage. */
const stageAccents: Record<string, string> = {
  materials: "bg-primary",
  practice: "bg-lavender",
  scenario: "bg-sky",
  quiz: "bg-accent",
};
const TODO_DOT = "bg-border-strong";

/**
 * The dashboard's primary feature: shows where the user stopped and the
 * stage progression. Data comes from /me/progress (backend-authoritative);
 * the stage derivation is display-only (see journey-stages.ts).
 */
export function ContinueJourney({
  journey,
  progress,
  isId,
  activeCulture = null,
}: ContinueJourneyProps) {
  const locale = isId ? "id" : "en";
  const stagesDone = completedStageCount(progress);
  const canCancelCulture =
    activeCulture !== null &&
    !activeCulture.completed &&
    journey.country?.slug === activeCulture.slug;
  // The bar and the "n of 4 stages" label share one source: finished stages.
  const percent = journeyStagePercent(progress);

  // Resume *this* journey (the one named on the card), never the journey of
  // another active culture. Mirrors the backend's next-action mapping.
  const continueHref =
    progress.status === "completed" || stagesDone >= JOURNEY_STAGES.length
      ? `/journeys/${journey.slug}`
      : stagesDone === 0
        ? `/journeys/${journey.slug}/materials`
        : stagesDone === 1
          ? `/journeys/${journey.slug}/practice`
          : stagesDone === 2
            ? `/journeys/${journey.slug}`
            : `/journeys/${journey.slug}/quiz`;

  return (
    <section
      aria-labelledby="continue-learning-title"
      className="rounded-lg border border-border bg-surface p-6 shadow-sm"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-stretch xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="flex min-w-0 flex-col">
          <div className="min-w-0">
            <h2 id="continue-learning-title" className="font-heading text-xl font-semibold text-fg">
              {journey.country && (
                <span aria-hidden="true" className="mr-2">{journey.country.flagEmoji}</span>
              )}
              {journey.country && (
                <span className="text-text-muted">{tx(journey.country.name, locale)} · </span>
              )}
              {tx(journey.title, locale)}
            </h2>

            {/* Stage progression. */}
            <ol
              className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"
              aria-label={isId ? "Tahap perjalanan" : "Journey stages"}
            >
              {JOURNEY_STAGES.map((stage, i) => {
                const dot = stageAccents[stage.key];
                const isDone = i < stagesDone;
                const isCurrent = i === stagesDone && progress.status === "in_progress";
                return (
                  <li key={stage.key} className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={cn("h-2 w-2 rounded-full", isDone || isCurrent ? dot : TODO_DOT)}
                    />
                    <span
                      className={cn(
                        "text-xs font-medium",
                        isCurrent ? "text-fg" : isDone ? "text-text-muted" : "text-text-subtle"
                      )}
                    >
                      {isId ? stage.id : stage.en}
                    </span>
                    {isCurrent && (
                      <Badge variant="primary">{isId ? "Sekarang" : "Now"}</Badge>
                    )}
                    {isDone && <span className="sr-only">✓</span>}
                  </li>
                );
              })}
            </ol>

            <div className="mt-4 max-w-sm">
              <Progress
                value={percent}
                max={100}
                label={
                  isId
                    ? `${stagesDone} dari ${JOURNEY_STAGES.length} tahap selesai`
                    : `${stagesDone} of ${JOURNEY_STAGES.length} stages done`
                }
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 lg:mt-auto lg:pt-6">
            <Link
              href={continueHref}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              <PlayCircleIcon className="h-4 w-4" />
              {isId ? "Lanjutkan Perjalanan" : "Continue Journey"}
            </Link>
            {canCancelCulture && (
              <CancelCultureButton
                isId={isId}
                countryName={tx(activeCulture.name, locale)}
              />
            )}
          </div>
        </div>

        {journey.country && (
          <aside
            aria-label={isId ? "Peta negara" : "Country map"}
            className="flex flex-col rounded-md border border-border bg-surface-elevated/60 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-text-subtle">
                {isId ? "Peta negara" : "Country map"}
              </p>
              <span aria-hidden="true" className="text-base">{journey.country.flagEmoji}</span>
            </div>
            <CountryShape
              slug={journey.country.slug}
              label={
                isId
                  ? `Bentuk negara ${tx(journey.country.name, locale)}`
                  : `Outline of ${journey.country.name}`
              }
              className="mx-auto my-auto h-28 w-full max-w-[15rem] text-primary/75"
            />
            <p className="mt-2 text-xs font-medium text-text-muted">
              {tx(journey.country.name, locale)}
            </p>
          </aside>
        )}
      </div>
    </section>
  );
}
