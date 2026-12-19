"use client";

import { useState } from "react";
import type { ComponentType, SVGProps } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SectionCard } from "@/components/ui/section-card";
import {
  BookOpenIcon,
  CheckIcon,
  ClipboardCheckIcon,
  LockIcon,
  MessageSquareIcon,
  TargetIcon,
} from "@/components/ui/icons";
import { ApiError } from "@/services/api";
import { contentApi } from "@/services/content";
import { ScriptText } from "@/components/ui/script-text";
import { tx } from "@/lib/content-id";
import { hasScript } from "@/lib/script-text";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/locale";
import type {
  JourneyPractice,
  PracticeAttemptResult,
  PracticeInteraction,
  PracticeItem,
  PracticeLearner,
  PracticeProgress,
  PracticeStages,
} from "@/types";
import {
  BuilderBoard,
  builderLabels,
  ChoiceBoard,
  choiceLabels,
  practicePromptText,
  practiceTypeLabels,
  useWordBuilder,
} from "./practice-core";

/**
 * The Latihan (Practice) player: context → think → build → check → understand
 * why → culture note → continue.
 *
 * Grading, XP and stage completion are server-authoritative. This component
 * only renders what the backend returns and never shows the solution before
 * the learner has arranged an answer.
 */
export function PracticePlayer({
  practice,
  locale,
}: {
  practice: JourneyPractice;
  locale: Locale;
}) {
  const isId = locale === "id";
  const [items, setItems] = useState(practice.items);
  const [progress, setProgress] = useState(practice.progress);
  const [stages, setStages] = useState<PracticeStages>(practice.stages);
  const [learner, setLearner] = useState(practice.learner);
  const [index, setIndex] = useState(() => {
    const firstUnsolved = practice.items.findIndex((item) => !item.completed);
    return firstUnsolved === -1 ? 0 : firstUnsolved;
  });
  const [attempt, setAttempt] = useState<PracticeAttemptResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [levelUp, setLevelUp] = useState<number | null>(null);

  const item = items[index];

  async function submit(answer: { tokens?: string[]; optionId?: number }) {
    if (!item) return;

    setBusy(true);
    setError(null);

    try {
      const result = await contentApi.submitPracticeAttempt(item.id, answer);

      setAttempt(result);
      setProgress(result.progress);
      setStages(result.stages);

      if (result.learner.level > learner.level) {
        setLevelUp(result.learner.level);
      }
      setLearner(result.learner);

      if (result.correct) {
        setItems((previous) =>
          previous.map((entry) => (entry.id === item.id ? { ...entry, completed: true } : entry))
        );
      }
    } catch (caught) {
      setError(messageFor(caught, isId));
    } finally {
      setBusy(false);
    }
  }

  function goToNext() {
    const next = items.find((entry) => !entry.completed);
    if (!next) return;

    setIndex(items.findIndex((entry) => entry.id === next.id));
    setAttempt(null);
    setLevelUp(null);
    setError(null);
  }

  if (!item) return null;

  return (
    <div className="flex flex-1 flex-col gap-5">
      <JourneyContext
        journey={practice.journey}
        stages={stages}
        progress={progress}
        locale={locale}
        index={index}
        total={items.length}
      />

      {/* Exercise (primary) + a real side rail so the stage uses the whole page
          instead of leaving a narrow column floating in empty space. */}
      <div className="grid flex-1 items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
        <PracticeExercise
          key={item.id}
          item={item}
          locale={locale}
          journeySlug={practice.journey.slug}
          attempt={attempt}
          busy={busy}
          error={error}
          levelUp={levelUp}
          levelTitle={learner.levelProgress.title ?? null}
          progress={progress}
          index={index}
          total={items.length}
          stageComplete={stages.stages.practice.status === "done" && progress.allCompleted}
          stageUnlocked={stages.stages.practice.status === "done"}
          mission={practice.mission}
          nextItem={items.find((entry) => !entry.completed)}
          onNext={goToNext}
          onClearAttempt={() => setAttempt(null)}
          onSubmit={submit}
        />

        <PracticeRail
          items={items}
          index={index}
          learner={learner}
          locale={locale}
          interaction={item.interaction}
        />
      </div>
    </div>
  );
}

function messageFor(caught: unknown, isId: boolean): string {
  if (caught instanceof ApiError) {
    if (caught.status === 403) {
      return isId
        ? "Latihan ini masih terkunci. Selesaikan semua bahan belajar wajib terlebih dahulu."
        : "This practice is still locked. Complete all required learning materials first.";
    }

    if (caught.status === 401) {
      return isId
        ? "Sesi kamu telah berakhir. Silakan masuk kembali."
        : "Your session has expired. Please log in again.";
    }

    return caught.message;
  }

  return isId ? "Latihan tidak dapat dimuat. Coba lagi." : "The practice could not be loaded. Try again.";
}

const STAGES: Array<{
  key: keyof PracticeStages["stages"];
  id: string;
  en: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}> = [
  { key: "materials", id: "Bahan Belajar", en: "Learning Materials", Icon: BookOpenIcon },
  { key: "practice", id: "Latihan", en: "Practice", Icon: TargetIcon },
  { key: "scenario", id: "Simulasi Budaya", en: "Culture Simulation", Icon: MessageSquareIcon },
  { key: "quiz", id: "Kuis Akhir", en: "Final Quiz", Icon: ClipboardCheckIcon },
];

/* ------------------------------------------------------------------ */
/* Journey context: country, journey, authoritative stage stepper       */
/* ------------------------------------------------------------------ */

function JourneyContext({
  journey,
  stages,
  progress,
  locale,
  index,
  total,
}: {
  journey: JourneyPractice["journey"];
  stages: PracticeStages;
  progress: PracticeProgress;
  locale: Locale;
  index: number;
  total: number;
}) {
  const isId = locale === "id";
  const currentIndex = STAGES.findIndex((stage) => stages.stages[stage.key].status !== "done");
  const position = currentIndex === -1 ? STAGES.length : currentIndex + 1;
  const context = [journey.country?.name ?? "", journey.category ?? ""]
    .map((value) => (value ? tx(value, locale) : ""))
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex flex-col gap-4">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="text-sm text-text-muted">
        <Link
          href={`/journeys/${journey.slug}`}
          className="rounded-sm hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {isId ? "Kembali ke perjalanan" : "Back to journey"}
        </Link>
      </nav>

      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1">
          {context && (
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">{context}</p>
          )}
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-fg">
            {tx(journey.title, locale)}
          </h1>
          <p className="text-sm text-text-muted">{isId ? "Latihan Bahasa" : "Language Practice"}</p>
        </div>

        {/* Exercise progress — deliberately distinct from journey progress. */}
        <ExerciseProgress
          progress={progress}
          index={index}
          total={total}
          locale={locale}
          className="hidden w-full max-w-[16rem] lg:block"
        />
      </header>

      <ol
        className="hidden w-full grid-cols-4 gap-3 text-xs sm:grid"
        aria-label={isId ? "Tahap perjalanan" : "Journey stages"}
      >
        {STAGES.map((stage, i) => {
          const state = stages.stages[stage.key].status;
          const Glyph = state === "done" ? CheckIcon : state === "locked" ? LockIcon : stage.Icon;

          return (
            <li key={stage.key} className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
                  state === "done"
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : state === "current"
                      ? "border-primary bg-primary text-primary-ink"
                      : "border-border bg-surface text-text-subtle"
                )}
              >
                <Glyph className="h-3.5 w-3.5" />
              </span>
              <span
                className={cn(
                  "truncate",
                  state === "current"
                    ? "font-semibold text-fg"
                    : state === "done"
                      ? "text-text-muted"
                      : "text-text-subtle"
                )}
              >
                {isId ? stage.id : stage.en}
                {state === "current" && (
                  <span className="sr-only"> ({isId ? "tahap saat ini" : "current stage"})</span>
                )}
                {state === "locked" && (
                  <span className="sr-only"> ({isId ? "terkunci" : "locked"})</span>
                )}
              </span>
              {i < STAGES.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn("h-px flex-1", state === "done" ? "bg-primary/30" : "bg-border")}
                />
              )}
            </li>
          );
        })}
      </ol>

      <div className="sm:hidden">
        <p className="text-xs text-text-muted">
          {isId ? `Tahap ${position} dari ${STAGES.length}` : `Stage ${position} of ${STAGES.length}`} ·{" "}
          {isId ? "Latihan" : "Practice"}
        </p>
        <Progress
          value={position}
          max={STAGES.length}
          className="mt-1 h-1.5"
          label={isId ? "Kemajuan perjalanan" : "Journey progress"}
        />
      </div>

      <ExerciseProgress
        progress={progress}
        index={index}
        total={total}
        locale={locale}
        className="lg:hidden"
      />
    </div>
  );
}

/**
 * Practice n / m with the backend's completion percentage. Same figure as the
 * stage gate uses, so the learner never sees two different numbers.
 */
function ExerciseProgress({
  progress,
  index,
  total,
  locale,
  className,
}: {
  progress: PracticeProgress;
  index: number;
  total: number;
  locale: Locale;
  className?: string;
}) {
  const isId = locale === "id";

  return (
    <div className={cn("surface-paper rounded-lg px-4 py-3", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          {isId ? `Latihan ${index + 1} dari ${total}` : `Practice ${index + 1} of ${total}`}
        </span>
        <span className="text-sm font-semibold text-fg tabular-nums">{progress.percent}%</span>
      </div>
      <Progress
        className="mt-2 h-1.5"
        value={progress.completed}
        max={Math.max(progress.total, 1)}
      />
      <p className="mt-1.5 text-xs text-text-muted">
        {isId
          ? `${progress.completed} dari ${progress.total} latihan wajib selesai`
          : `${progress.completed} of ${progress.total} required exercises complete`}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Side rail: exercise map, real XP/level, and how the builder works    */
/* ------------------------------------------------------------------ */

function PracticeRail({
  items,
  index,
  learner,
  locale,
  interaction,
}: {
  items: PracticeItem[];
  index: number;
  learner: PracticeLearner;
  locale: Locale;
  interaction: PracticeInteraction;
}) {
  const isId = locale === "id";
  const typeLabels = practiceTypeLabels(isId);

  return (
    <aside
      aria-label={isId ? "Progres latihan dan bantuan" : "Practice progress and help"}
      className="hidden flex-col gap-5 lg:flex"
    >
      <SectionCard
        title={isId ? "Latihan Perjalanan Ini" : "Exercises in this journey"}
        description={
          isId ? `${items.length} latihan` : `${items.length} ${items.length === 1 ? "exercise" : "exercises"}`
        }
      >
        <ol className="flex flex-col gap-1" aria-label={isId ? "Daftar latihan" : "Exercise list"}>
          {items.map((entry, i) => {
            const isCurrent = i === index;
            const statusLabel = entry.completed
              ? isId
                ? "selesai"
                : "done"
              : isCurrent
                ? isId
                  ? "sedang dikerjakan"
                  : "current"
                : `${isId ? "latihan" : "exercise"} ${i + 1}`;

            return (
              <li
                key={entry.id}
                className={cn(
                  "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs",
                  isCurrent && "bg-primary/[0.07] ring-1 ring-inset ring-primary/20"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                    entry.completed
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : isCurrent
                        ? "border-primary bg-primary text-primary-ink"
                        : "border-border text-text-subtle"
                  )}
                >
                  {entry.completed ? (
                    <CheckIcon className="h-3 w-3" />
                  ) : isCurrent ? (
                    <TargetIcon className="h-3 w-3" />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className={cn("min-w-0 flex-1 truncate", isCurrent ? "font-medium text-fg" : "text-text-muted")}>
                  {typeLabels[entry.type]}
                </span>
                {!entry.required && (
                  <span className="shrink-0 text-text-subtle">{isId ? "opsional" : "optional"}</span>
                )}
                <span className="sr-only">({statusLabel})</span>
              </li>
            );
          })}
        </ol>
      </SectionCard>

      <SectionCard
        title={isId ? "Progres Belajarmu" : "Your learning progress"}
        action={<Badge variant="gold">{`Level ${learner.level}`}</Badge>}
      >
        <p className="font-heading text-2xl font-semibold text-fg tabular-nums">{learner.xpTotal} XP</p>
        {learner.levelProgress.title && (
          <p className="mt-1 text-xs font-medium text-text-muted">
            {tx(learner.levelProgress.title, locale)}
          </p>
        )}
        <Progress
          className="mt-3 h-1.5"
          value={learner.levelProgress.current}
          max={Math.max(learner.levelProgress.required, 1)}
          label={
            isId
              ? `${learner.levelProgress.current} / ${learner.levelProgress.required} XP menuju Level ${learner.level + 1}`
              : `${learner.levelProgress.current} / ${learner.levelProgress.required} XP to Level ${learner.level + 1}`
          }
        />
        {learner.levelProgress.nextTitle && (
          <p className="mt-1.5 text-xs text-text-subtle">
            {isId
              ? `Berikutnya: Level ${learner.level + 1} · ${tx(learner.levelProgress.nextTitle, locale)}`
              : `Next: Level ${learner.level + 1} · ${tx(learner.levelProgress.nextTitle, locale)}`}
          </p>
        )}
      </SectionCard>

      <SectionCard title={isId ? "Cara Menjawab" : "How to answer"}>
        <ul className="flex flex-col gap-2 text-xs leading-relaxed text-text-muted">
          {interaction === "choose" ? (
            <>
              <li>
                {isId
                  ? "Klik atau ketuk satu pilihan jawaban."
                  : "Click or tap one answer option."}
              </li>
              <li>
                {isId
                  ? "Tekan Lihat Pilihan setelah memilih."
                  : "Press See choices once an option is picked."}
              </li>
              <li>
                {isId
                  ? "Gunakan Tab dan Enter untuk memilih dengan keyboard."
                  : "Use Tab and Enter to pick with the keyboard."}
              </li>
            </>
          ) : (
            <>
              <li>
                {isId
                  ? "Klik atau ketuk sebuah kata untuk menambahkannya ke jawaban."
                  : "Click or tap a word to add it to your answer."}
              </li>
              <li>
                {isId
                  ? "Klik kata di dalam jawaban untuk mengembalikannya ke daftar."
                  : "Click a word inside your answer to return it to the pool."}
              </li>
              <li>
                {isId
                  ? "Gunakan Tab dan Enter untuk memilih kata dengan keyboard."
                  : "Use Tab and Enter to pick words with the keyboard."}
              </li>
            </>
          )}
        </ul>
      </SectionCard>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* One exercise: situation → task → build → check → feedback            */
/* ------------------------------------------------------------------ */

function PracticeExercise({
  item,
  locale,
  journeySlug,
  attempt,
  busy,
  error,
  levelUp,
  levelTitle,
  progress,
  index,
  total,
  stageComplete,
  stageUnlocked,
  mission,
  nextItem,
  onNext,
  onClearAttempt,
  onSubmit,
}: {
  item: PracticeItem;
  locale: Locale;
  journeySlug: string;
  attempt: PracticeAttemptResult | null;
  busy: boolean;
  error: string | null;
  levelUp: number | null;
  /** Explorer title of the level reached, straight from the ledger. */
  levelTitle: string | null;
  progress: PracticeProgress;
  index: number;
  total: number;
  /** The whole required exercise set is graded and complete. */
  stageComplete: boolean;
  /** The stage is finished (the Culture Mission is reachable). */
  stageUnlocked: boolean;
  mission: JourneyPractice["mission"];
  nextItem: PracticeItem | undefined;
  onNext: () => void;
  onClearAttempt: () => void;
  onSubmit: (answer: { tokens?: string[]; optionId?: number }) => void;
}) {
  const isId = locale === "id";
  const isChoice = item.interaction === "choose";
  const builder = useWordBuilder(item.tokens);
  const labels = builderLabels(isId);
  const choice = choiceLabels(isId);
  const typeLabels = practiceTypeLabels(isId);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const solved = attempt?.correct === true;
  const taskText = item.prompt.override
    ? tx(item.prompt.override, locale)
    : practicePromptText(isId, item.type, item.prompt.meaning, item.interaction);
  const hintId = `practice-hint-${item.id}`;
  const alreadyCompleted = item.completed && attempt === null;
  const revealed = attempt !== null && !attempt.correct && attempt.revealedAnswer !== null;
  const gradedChoice = solved || revealed;
  const canCheck = (isChoice ? selectedOption !== null : builder.isComplete) && !busy;
  const correctOptionId = attempt?.correctOptionId ?? null;
  const selectedOptionId = attempt?.selectedOptionId ?? selectedOption;

  function selectOption(optionId: number) {
    setSelectedOption(optionId);

    // A new pick replaces the previous verdict instead of stacking feedback.
    if (attempt && !attempt.correct) onClearAttempt();
  }

  return (
    <section className="flex flex-col gap-6 surface-paper rounded-lg p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full border border-secondary/25 bg-secondary/10 px-2.5 py-0.5 text-xs font-medium text-secondary">
          {typeLabels[item.type]}
        </span>
        {!item.required && <Badge variant="outline">{isId ? "Tambahan" : "Optional"}</Badge>}
        {item.completed && (
          <Badge variant="success">✓ {isId ? "Sudah Selesai" : "Completed"}</Badge>
        )}
        {item.lessonTitle && <span className="text-xs text-text-subtle">{tx(item.lessonTitle, locale)}</span>}
      </div>

      {alreadyCompleted && (
        <p className="rounded-lg border border-success/40 bg-success/5 px-4 py-3 text-sm text-text-muted">
          <span className="font-semibold text-success">
            ✓ {isId ? "Latihan ini sudah selesai." : "This exercise is already complete."}
          </span>{" "}
          {isId
            ? "Kamu bisa menjawabnya lagi untuk latihan, atau lanjut ke tahap berikutnya."
            : "You can answer it again for practice, or continue to the next stage."}
        </p>
      )}

      {item.situation && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
            {isId ? "Situasi" : "Situation"}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-fg">
            <ScriptText text={tx(item.situation, locale)} locale={locale} />
          </p>
        </div>
      )}

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">{isId ? "Tugas" : "Task"}</p>
        <h2 className="mt-1 font-heading text-lg font-semibold leading-snug text-fg">
          <ScriptText text={taskText} locale={locale} />
        </h2>
        {item.sourceText && (
          <p className="mt-2 rounded-md border border-border bg-surface-alt px-3 py-2 text-sm text-fg">
            <ScriptText text={tx(item.sourceText, locale)} locale={locale} />
          </p>
        )}
      </div>

      {isChoice ? (
        <ChoiceBoard
          options={item.options}
          selectedId={selectedOptionId}
          onSelect={selectOption}
          correctId={correctOptionId}
          correct={solved}
          readOnly={gradedChoice}
          labels={choice}
        />
      ) : (
        <BuilderBoard tokens={item.tokens} builder={builder} labels={labels} readOnly={solved} fill />
      )}

      <div className="mt-auto flex flex-col gap-3">
        {!solved && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() => onSubmit(isChoice ? { optionId: selectedOption ?? undefined } : { tokens: builder.answer })}
              disabled={!canCheck}
              aria-describedby={!canCheck && !busy ? hintId : undefined}
            >
              {busy ? (isId ? "Memeriksa…" : "Checking…") : isId ? "Lihat Pilihan" : "See choices"}
            </Button>
            {!isChoice && (
              <Button
                variant="ghost"
                onClick={builder.reset}
                disabled={builder.arranged.length === 0 || busy}
              >
                {isId ? "Atur Ulang" : "Reset"}
              </Button>
            )}
          </div>
        )}

        {!canCheck && !busy && !solved && (
          <p id={hintId} className="text-xs text-text-subtle">
            {isChoice
              ? choice.lockedHint
              : isId
                ? "Gunakan semua kata yang tersedia agar jawaban dapat diperiksa."
                : "Use every available word before the answer can be checked."}
          </p>
        )}
      </div>

      <div role="status" aria-live="polite" className="flex flex-col gap-4 empty:hidden">
        {error && <p className="rounded-md border border-danger/40 bg-danger/5 px-3 py-2 text-sm text-fg">{error}</p>}

        {levelUp !== null && (
          <div className="rounded-lg border border-accent/50 bg-accent/10 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-fg">
              {isId ? "Naik Level" : "Level Up"}
            </p>
            <p className="mt-1 font-heading text-base font-semibold text-fg">
              {isId ? `Level ${levelUp}` : `Level ${levelUp}`}
              {levelTitle && ` · ${tx(levelTitle, locale)}`}
            </p>
            <p className="mt-1 text-sm text-text-muted">
              {isId
                ? "Kamu mencapai tahap baru dalam perjalananmu sebagai penjelajah budaya."
                : "You reached a new stage in your journey as a culture explorer."}
            </p>
          </div>
        )}

        {attempt?.correct && (
          <div className="flex flex-col gap-4">
            {/* 1. Question verdict: right answer, real XP, persistence. */}
            <div className="rounded-lg border border-success/40 bg-success/5 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <p className="text-sm font-semibold text-success">✓ {isId ? "TEPAT" : "CORRECT"}</p>
                {attempt.xpAwarded > 0 && (
                  <p className="flex items-center gap-2 text-xs text-text-muted">
                    <Badge variant="gold">+{attempt.xpAwarded} XP</Badge>
                    {isId ? "tersimpan di akunmu" : "saved to your account"}
                  </p>
                )}
              </div>
              {attempt.revealedAnswer && (
                <p className="mt-1 font-heading text-base text-fg">
                  <ScriptText text={tx(attempt.revealedAnswer, locale)} locale={locale} showMeaning />
                </p>
              )}
              <p className="mt-1 text-sm text-text-muted">
                {isId ? "Jawabanmu telah tersimpan." : "Your answer has been saved."}
              </p>
            </div>

            {/* 2. Stage verdict: only when the whole stage is really complete. */}
            {stageComplete && (
              <div className="rounded-lg border border-primary/30 bg-primary/[0.04] px-4 py-3">
                <p className="text-sm font-semibold text-primary">
                  ✓ {isId ? "TAHAP LATIHAN SELESAI" : "PRACTICE STAGE COMPLETE"}
                </p>
                <p className="mt-1 text-sm text-text-muted">
                  {isId
                    ? "Semua latihan wajib untuk perjalanan ini sudah diselesaikan."
                    : "Every required exercise for this journey is complete."}
                </p>
                {mission && (
                  <p className="mt-1 text-sm text-text-muted">
                    {isId ? "Simulasi Budaya sudah terbuka." : "The Culture Simulation is now unlocked."}
                  </p>
                )}
                {attempt.stageXpAwarded > 0 && (
                  <p className="mt-2 flex items-center gap-2 text-xs text-text-muted">
                    <Badge variant="gold">+{attempt.stageXpAwarded} XP</Badge>
                    {isId ? "untuk tahap latihan" : "for the practice stage"}
                  </p>
                )}
              </div>
            )}

            {attempt.explanation && <ExplanationPanel attempt={attempt} locale={locale} />}
            {attempt.cultureNote && <CultureNotePanel note={attempt.cultureNote} locale={locale} />}
          </div>
        )}

        {attempt && !attempt.correct && (
          <div className="flex flex-col gap-4">
            <div className="rounded-lg border border-warning/40 bg-warning/5 px-4 py-3">
              <p className="text-sm font-semibold text-fg">{isId ? "BELUM TEPAT" : "NOT QUITE YET"}</p>
              <p className="mt-1 text-sm leading-relaxed text-text-muted">
                {isId ? "Coba perhatikan lagi situasinya. Kamu masih bisa mencoba lagi." : "Look at the situation again. You can still try once more."}
              </p>
              {/* Authored retry copy wins; otherwise a hint that points at the
                  dimension the exercise is testing, never a misleading one. */}
              <p className="mt-1 text-sm leading-relaxed text-text-muted">
                {attempt.feedback ? (
                  <ScriptText text={tx(attempt.feedback, locale)} locale={locale} />
                ) : (
                  retryHint(item, isId)
                )}
              </p>
            </div>

            {attempt.revealedAnswer && (
              <div className="rounded-lg border border-border bg-surface-alt px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                  {isId ? "Jawaban yang tepat" : "The correct answer"}
                </p>
                <p className="mt-1 font-heading text-base text-fg">
                  <ScriptText text={tx(attempt.revealedAnswer, locale)} locale={locale} showMeaning />
                </p>
              </div>
            )}

            {attempt.explanation && <ExplanationPanel attempt={attempt} locale={locale} />}
            {attempt.cultureNote && <CultureNotePanel note={attempt.cultureNote} locale={locale} />}
          </div>
        )}
      </div>

      {(solved || alreadyCompleted) && (
        <div className="mt-auto flex flex-col gap-3 border-t border-border pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
            {/* Exercise progress, deliberately distinct from journey and XP progress. */}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                {isId ? `Latihan ${index + 1} / ${total}` : `Practice ${index + 1} / ${total}`}
                <span className="ml-2 font-normal normal-case tracking-normal text-text-subtle">
                  {isId
                    ? `${progress.completed} dari ${progress.total} latihan wajib`
                    : `${progress.completed} of ${progress.total} required`}
                </span>
              </p>
              <Progress
                className="mt-1.5 h-1.5"
                value={progress.completed}
                max={Math.max(progress.total, 1)}
                label={isId ? "Kemajuan latihan" : "Practice progress"}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {stageComplete && mission ? (
                <MissionLink mission={mission} isId={isId} />
              ) : nextItem ? (
                <>
                  <Button onClick={onNext}>
                    {nextItem.required
                      ? isId
                        ? "Latihan Berikutnya"
                        : "Next Practice"
                      : isId
                        ? "Latihan Tambahan"
                        : "Optional Practice"}
                  </Button>
                  {stageUnlocked && mission && <MissionLink mission={mission} isId={isId} variant="ghost" />}
                </>
              ) : mission ? (
                <MissionLink mission={mission} isId={isId} />
              ) : (
                <Link
                  href={`/journeys/${journeySlug}`}
                  className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-ink hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  {isId ? "Kembali ke Perjalanan" : "Back to Journey"}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/** Hint that points at what the exercise type is actually testing. */
function retryHint(item: PracticeItem, isId: boolean): string {
  if (item.interaction === "choose") {
    return isId
      ? "Perhatikan hubunganmu dengan lawan bicara dan situasi yang dijelaskan."
      : "Look again at your relationship with the person and the situation described.";
  }

  if (item.type === "formality") {
    return isId
      ? "Pertimbangkan tingkat formalitas situasi ini."
      : "Consider the level of formality in this situation.";
  }

  return isId
    ? "Urutannya belum tepat. Perhatikan kembali hubungan antar kata."
    : "The order is not right yet. Look again at how the words relate to each other.";
}

function MissionLink({
  mission,
  isId,
  variant = "primary",
}: {
  mission: { id: number; title: string; url: string };
  isId: boolean;
  variant?: "primary" | "ghost";
}) {
  const label = isId ? "Lanjutkan ke Simulasi Budaya" : "Continue to Culture Simulation";

  if (variant === "ghost") {
    return (
      <Link
        href={mission.url}
        className="inline-flex h-10 items-center rounded-md px-3 text-sm font-medium text-primary hover:bg-primary/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {label}
      </Link>
    );
  }

  return (
    <Link
      href={mission.url}
      className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-ink hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      {label}
    </Link>
  );
}

function ExplanationPanel({ attempt, locale }: { attempt: PracticeAttemptResult; locale: Locale }) {
  const isId = locale === "id";
  const explanation = attempt.explanation;
  if (!explanation) return null;

  const rows: Array<{ label: string; value: string }> = [];

  if (explanation.meaning) {
    rows.push({ label: isId ? "Arti" : "Meaning", value: tx(explanation.meaning, locale) });
  }
  if (explanation.formality) {
    rows.push({ label: isId ? "Kesopanan" : "Formality", value: tx(explanation.formality, locale) });
  }
  if (explanation.commonContext) {
    rows.push({ label: isId ? "Konteks umum" : "Common context", value: tx(explanation.commonContext, locale) });
  }

  return (
    <div className="surface-paper rounded-lg p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
        {isId ? "Mengapa ini tepat" : "Why this works"}
      </p>

      {explanation.original && (
        <div className="mt-2">
          <p className="text-xs text-text-subtle">{isId ? "Ungkapan" : "Expression"}</p>
          <p className="font-heading text-base text-fg">
            <ScriptText text={tx(explanation.original, locale)} locale={locale} />
          </p>
          {explanation.transliteration && !hasScript(explanation.original) && (
            <p className="mt-1 text-sm text-text-muted">{explanation.transliteration}</p>
          )}
        </div>
      )}

      {rows.length > 0 && (
        <dl className="mt-3 grid gap-2 sm:grid-cols-3">
          {rows.map((row) => (
            <div key={row.label}>
              <dt className="text-xs text-text-subtle">{row.label}</dt>
              <dd className="text-sm text-fg">
                <ScriptText text={row.value} locale={locale} />
              </dd>
            </div>
          ))}
        </dl>
      )}

      {explanation.why && (
        <p className="mt-3 border-t border-border pt-3 text-sm leading-relaxed text-text-muted">
          <ScriptText text={tx(explanation.why, locale)} locale={locale} />
        </p>
      )}
    </div>
  );
}

function CultureNotePanel({
  note,
  locale,
}: {
  note: { title: string | null; body: string };
  locale: Locale;
}) {
  const isId = locale === "id";

  return (
    <div className="rounded-lg border border-coral/40 bg-coral/5 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-coral">
        💡 {isId ? "Catatan Budaya" : "Culture Note"}
      </p>
      {note.title && (
        <p className="mt-2 text-sm font-medium text-fg">
          <ScriptText text={tx(note.title, locale)} locale={locale} />
        </p>
      )}
      <p className="mt-1 text-sm leading-relaxed text-text-muted">
        <ScriptText text={tx(note.body, locale)} locale={locale} />
      </p>
    </div>
  );
}
