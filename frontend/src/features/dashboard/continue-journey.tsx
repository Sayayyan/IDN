import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PlayCircleIcon, ArrowRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import type { Journey, JourneyProgress } from "@/types";
import { JOURNEY_STAGES, currentStageIndex, journeyPercent } from "./journey-stages";
import { tx } from "@/lib/content-id";

interface ContinueJourneyProps {
  journey: Journey;
  progress: JourneyProgress;
  isId: boolean;
  /** Semantic continue target from /me/progress `nextAction`, when available. */
  nextActionHref?: string | null;
}

/** Stage accent colors — fixed brand shares per learning stage. */
const stageAccents: Record<string, string> = {
  language: "bg-primary",
  practice: "bg-lavender",
  culture: "bg-coral",
  scenario: "bg-sky",
  challenge: "bg-accent",
};
const TODO_DOT = "bg-border-strong";

/**
 * The dashboard's primary feature: shows where the user stopped and the
 * stage progression. Data comes from /me/progress (backend-authoritative);
 * the stage derivation is display-only (see journey-stages.ts).
 */
export function ContinueJourney({ journey, progress, isId, nextActionHref }: ContinueJourneyProps) {
  const locale = isId ? "id" : "en";
  const percent = journeyPercent(progress);
  const currentStage = currentStageIndex(progress);
  const stagesDone = progress.status === "completed" ? JOURNEY_STAGES.length : currentStage;
  const continueHref = nextActionHref ?? `/journeys/${journey.slug}`;

  return (
    <section
      aria-labelledby="continue-learning-title"
      className="rounded-lg border border-border bg-surface p-6 shadow-sm"
    >
      <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center">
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
                  ? `${percent}% · ${stagesDone} dari ${JOURNEY_STAGES.length} tahap selesai`
                  : `${percent}% · ${stagesDone} of ${JOURNEY_STAGES.length} stages done`
              }
            />
          </div>
        </div>

        <div className="shrink-0">
          <Link
            href={continueHref}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <PlayCircleIcon className="h-4 w-4" />
            {isId ? "Lanjutkan Perjalanan" : "Continue Journey"}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
