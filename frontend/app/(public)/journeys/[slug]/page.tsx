import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Flag } from "@/components/ui/flag";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { contentApi } from "@/services/content";
import { StopJourneyButton } from "@/features/journey/stop-journey-button";
import { getAuthToken } from "@/services/server";
import { serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";
import { labelDifficulty } from "@/lib/labels";
import { tx } from "@/lib/content-id";
import type { LearnerProgress } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  try {
    const journey = await contentApi.journey(slug);
    return { title: tx(journey.title, locale), description: tx(journey.description, locale) };
  } catch {
    return { title: locale === "id" ? "Perjalanan tidak ditemukan" : "Journey not found" };
  }
}

export default async function JourneyDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  const isLoggedIn = !!token;

  const [journeyResult, lessonsResult] = await Promise.all([
    contentApi.journey(slug).catch(() => null),
    contentApi
      .journeyLessons(slug)
      .catch(() => [] as Awaited<ReturnType<typeof contentApi.journeyLessons>>),
  ]);
  if (!journeyResult) notFound();
  const journey = journeyResult;
  const lessons = lessonsResult;

  // Server-authoritative progress, quiz availability and stage detail are
  // independent of each other, so they share one round trip.
  const [progress, quiz, stageDetail] = await Promise.all([
    isLoggedIn
      ? serverFetch<{ data: LearnerProgress }>(`/me/progress`).catch(() => null)
      : Promise.resolve(null),
    contentApi.journeyQuiz(slug).catch(() => null),
    isLoggedIn
      ? serverFetch<{
          data: {
            stages?: { current: string; stages: Record<string, { status: string; detail: string | null }> };
          };
        }>(`/me/progress/journeys/${journey.id}`).catch(() => null)
      : Promise.resolve(null),
  ]);

  const completedLessonIds = progress?.data.completedLessonIds ?? [];
  const completedSet = new Set(completedLessonIds);
  const completedCount = lessons.filter((l) => completedSet.has(l.id)).length;
  const journeyProgress = progress?.data.journeys.find(
    (p) => p.journeyId === journey.id
  );
  const journeyStatus = journeyProgress?.status ?? "not_started";

  // Authoritative stage states from the progression engine (fallback:
  // derive from legacy signals when the endpoint has no stage data yet).
  const stageState = stageDetail?.data.stages ?? null;

  const stageStatus = (key: string, fallbackDone: boolean, fallbackUnlocked: boolean) =>
    stageState
      ? (stageState.stages[key]?.status ?? "locked")
      : fallbackDone
        ? "done"
        : fallbackUnlocked
          ? "current"
          : "locked";

  const sMaterials = stageStatus(
    "materials",
    lessons.length > 0 && completedCount >= lessons.length,
    true
  );
  const practiceDone = journeyProgress?.practiceCompleted ?? false;
  const scenarioDone = journeyProgress?.scenarioCompleted ?? false;
  const quizDone = journeyProgress?.quizPassed ?? false;
  const sPractice = stageStatus("practice", practiceDone, sMaterials === "done");
  const sScenario = stageStatus("scenario", scenarioDone, practiceDone);
  const sQuiz = stageStatus("quiz", quizDone, scenarioDone);

  // Scenarios belonging to this journey (published). Guests may open the
  // demo scenario; signed-in learners get the journey's first scenario.
  const journeyScenarios = journey.scenarios ?? [];
  const demoScenario =
    journeyScenarios.find((s) => !isLoggedIn && s.id === 1) ??
    (isLoggedIn ? journeyScenarios[0] ?? null : null);
  const nextMaterial = lessons.find((l) => !completedSet.has(l.id)) ?? null;

  const quizCount = quiz?.questions?.length ?? quiz?.questionCount ?? 0;

  type NodeState = "done" | "current" | "todo" | "locked" | "soon";
  const nodeDot = (state: NodeState) =>
    state === "done"
      ? "border-success bg-success/10 text-success"
      : state === "current"
        ? "border-primary bg-primary/10 text-primary"
        : "border-border bg-surface text-text-subtle";
  const nodeDotSafe = (state: string) => nodeDot(state as NodeState);
  // The live stage gets a tinted band so the path reads as a state machine,
  // not four identical rows.
  const pathRow = (state: string) =>
    state === "current"
      ? "flex items-center gap-4 bg-primary/[0.05] p-4 shadow-[inset_3px_0_0_var(--primary)]"
      : state === "locked"
        ? "flex items-center gap-4 p-4 opacity-70"
        : "flex items-center gap-4 p-4";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8 sm:px-6 lg:py-10">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mb-4 text-sm text-text-muted">
        <Link href={isLoggedIn ? "/explore" : "/#cultures"} className="hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
          {isId ? "Jelajah" : "Explore"}
        </Link>
        <span className="mx-2" aria-hidden="true">/</span>
        <span className="text-fg">{tx(journey.title, locale)}</span>
      </nav>

      {/* Compact header: identity + progress + primary action in one place. */}
      <header className="mb-6">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {journey.country && (
            <span className="inline-flex items-center gap-2 rounded-xs border border-border-strong px-2 py-1 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-fg">
              <Flag slug={journey.country.slug} emoji={journey.country.flagEmoji} size={20} />
              {tx(journey.country.name, locale)}
            </span>
          )}
          <Badge variant="outline">{labelDifficulty(journey.difficulty, locale)}</Badge>
          <Badge variant="gold">{journey.xpReward} XP</Badge>
          {isLoggedIn && journeyStatus === "completed" && (
            <Badge variant="success">{isId ? "Selesai" : "Completed"}</Badge>
          )}
          {isLoggedIn && journeyStatus === "in_progress" && (
            <Badge variant="primary">{isId ? "Sedang berjalan" : "In progress"}</Badge>
          )}
          {isLoggedIn && journeyStatus === "paused" && (
            <Badge variant="outline">{isId ? "Dihentikan" : "Stopped"}</Badge>
          )}
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 flex-1 basis-64">
            <h1 className="display-lg mt-1 text-[1.9rem] text-fg sm:text-[2.15rem]">
              {tx(journey.title, locale)}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
              {tx(journey.description, locale)}
            </p>
          </div>
          {isLoggedIn && nextMaterial && (
            <Link
              href={`/journeys/${journey.slug}/materials/${nextMaterial.slug ?? nextMaterial.id}`}
              className="shrink-0"
            >
              <Button>
                {journeyStatus === "in_progress" || journeyStatus === "paused"
                  ? (isId ? "Lanjutkan perjalanan" : "Continue journey")
                  : (isId ? "Mulai perjalanan" : "Begin journey")}
              </Button>
            </Link>
          )}
        </div>
        {isLoggedIn && lessons.length > 0 && (
          <div className="mt-4 max-w-xl">
            <Progress
              value={completedCount}
              max={lessons.length}
              label={
                isId
                  ? `${completedCount} dari ${lessons.length} pelajaran selesai`
                  : `${completedCount} of ${lessons.length} lessons complete`
              }
            />
          </div>
        )}
        {isLoggedIn && journeyStatus === "in_progress" && (
          <div className="mt-3">
            <StopJourneyButton
              isId={isId}
              journeyId={journey.id}
              journeyTitle={tx(journey.title, locale)}
            />
          </div>
        )}
      </header>

      {/* Single learning-path timeline: Bahan Belajar, Latihan, Simulasi Budaya, Kuis Akhir. */}
      <section aria-labelledby="path-title" className="mb-6">
        <h2 id="path-title" className="mb-3 font-heading text-lg font-semibold text-fg">
          {isId ? "Alur belajar" : "Learning path"}
        </h2>
        <ol className="flex flex-col overflow-hidden surface-paper rounded-lg">
          {/* Stage 1: Bahan Belajar. */}
          <li className={pathRow(sMaterials)}>
            <span aria-hidden="true" className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${nodeDotSafe(sMaterials)}`}>
              {sMaterials === "done" ? "✓" : "01"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-fg">{isId ? "Bahan Belajar" : "Learning Materials"}</p>
              <p className="text-xs text-text-subtle">
                {lessons.length === 0
                  ? (isId ? "Segera hadir" : "Coming soon")
                  : isLoggedIn
                    ? `${completedCount}/${lessons.length} ${isId ? "bahan belajar selesai" : "learning materials complete"}`
                    : `${lessons.length} ${isId ? "bahan belajar" : "learning materials"}`}
              </p>
            </div>
            <Link
              href={isLoggedIn ? `/journeys/${journey.slug}/materials` : "/register"}
              className="shrink-0 text-sm font-medium text-primary hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
            >
              {isLoggedIn
                ? (completedCount > 0 ? (isId ? "Lanjutkan Belajar" : "Continue Learning") : (isId ? "Mulai Belajar" : "Start Learning"))
                : (isId ? "Daftar untuk Belajar" : "Sign up to Learn")}
            </Link>
          </li>

          {/* Stage 2: Latihan (Word Builder). */}
          <li className={"border-t border-border " + pathRow(sPractice)}>
            <span aria-hidden="true" className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${nodeDotSafe(sPractice)}`}>
              {sPractice === "done" ? "✓" : "02"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-fg">{isId ? "Latihan" : "Practice"}</p>
              <p className="text-xs text-text-subtle">
                {sPractice === "locked"
                  ? (isId ? "Selesaikan bahan belajar wajib untuk membuka" : "Complete required materials to unlock")
                  : sPractice === "done"
                    ? (isId ? "Latihan selesai" : "Practice complete")
                    : (isId ? "Latihan singkat dari ekspresi" : "Short practice from expressions")}
              </p>
            </div>
            {sPractice === "locked" && isLoggedIn ? (
              <Link
                href={`/journeys/${journey.slug}/materials`}
                className="shrink-0 text-sm font-medium text-text-subtle hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
              >
                {isId ? "Lanjutkan Bahan Belajar" : "Continue Materials"}
              </Link>
            ) : (
              <Link
                href={`/journeys/${journey.slug}/practice`}
                className="shrink-0 text-sm font-medium text-primary hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
              >
                {sPractice === "done"
                  ? (isId ? "Ulangi Latihan" : "Replay Practice")
                  : (isId ? "Mulai Latihan" : "Start Practice")}
              </Link>
            )}
          </li>

          {/* Stage 3: Simulasi Budaya (scenario). */}
          <li className={"border-t border-border " + pathRow(sScenario)}>
            <span aria-hidden="true" className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${nodeDotSafe(sScenario)}`}>
              {sScenario === "done" ? "✓" : "03"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-fg">{isId ? "Simulasi Budaya" : "Culture Simulation"}</p>
              <p className="truncate text-xs text-text-subtle">
                {sScenario === "locked"
                  ? (isId ? "Selesaikan Latihan untuk membuka" : "Complete Practice to unlock")
                  : !demoScenario
                    ? (isId ? "Segera hadir" : "Coming soon")
                    : sScenario === "done"
                      ? (isId ? "Simulasi selesai" : "Simulation complete")
                      : tx(demoScenario.title, locale)}
              </p>
            </div>
            {demoScenario && sScenario !== "locked" ? (
              <Link
                href={`/scenarios/${demoScenario.id}`}
                className="shrink-0 text-sm font-medium text-primary hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
              >
                {sScenario === "done"
                  ? (isId ? "Ulangi Simulasi" : "Replay Simulation")
                  : !isLoggedIn
                    ? (isId ? "Coba Demo" : "Try Demo")
                    : (isId ? "Mulai Simulasi" : "Start Simulation")}
              </Link>
            ) : (
              <Badge variant="outline">
                {sScenario === "locked"
                  ? (isId ? "Belum Terbuka" : "Locked")
                  : (isId ? "Segera hadir" : "Coming soon")}
              </Badge>
            )}
          </li>

          {/* Stage 4: Kuis. */}
          <li className={"border-t border-border " + pathRow(sQuiz)}>
            <span aria-hidden="true" className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${nodeDotSafe(sQuiz)}`}>
              {sQuiz === "done" ? "✓" : "04"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-fg">{isId ? "Kuis Akhir" : "Final Quiz"}</p>
              <p className="text-xs text-text-subtle">
                {sQuiz === "locked"
                  ? (isId ? "Selesaikan Simulasi Budaya terlebih dahulu" : "Complete the Culture Simulation first")
                  : !quiz
                    ? (isId ? "Segera hadir" : "Coming soon")
                    : quizDone
                      ? (isId ? "Kuis Akhir lulus" : "Final Quiz passed")
                      : `${quizCount} ${isId ? "pertanyaan" : "questions"} · ${isId ? "lulus" : "pass"} ${quiz.passThreshold}% · +${quiz.xpReward} XP`}
              </p>
            </div>
            {quiz && sQuiz !== "locked" && isLoggedIn ? (
              <Link
                href={`/journeys/${slug}/quiz`}
                className="shrink-0 text-sm font-medium text-primary hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
              >
                {quizDone ? (isId ? "Ulangi Kuis" : "Retake Quiz") : (isId ? "Mulai Kuis" : "Start Quiz")}
              </Link>
            ) : quiz && !isLoggedIn ? (
              <Badge variant="outline">{isId ? "Masuk untuk membuka" : "Login to unlock"}</Badge>
            ) : (
              <Badge variant="outline">
                {sQuiz === "locked"
                  ? (isId ? "Belum Terbuka" : "Locked")
                  : (isId ? "Segera hadir" : "Coming soon")}
              </Badge>
            )}
          </li>
        </ol>
      </section>

      {/* Canonical reading list. */}
      <section aria-labelledby="lessons-title" className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="lessons-title" className="font-heading text-lg font-semibold text-fg">
            {isId ? "Bahan Belajar" : "Learning Materials"}
          </h2>
          <Badge variant="outline">
            {isLoggedIn
              ? `${completedCount}/${lessons.length} ${isId ? "selesai" : "complete"}`
              : `${lessons.length} ${isId ? "bahan belajar" : "learning materials"}`}
          </Badge>
        </div>

        {lessons.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-text-muted">
            {isId ? "Bahan belajar untuk perjalanan ini segera hadir." : "Learning materials for this journey are coming soon."}
          </p>
        ) : (
          <ol className="flex flex-col divide-y divide-border overflow-hidden surface-paper rounded-lg">
            {lessons.map((lesson, i) => {
              const isDone = completedSet.has(lesson.id);
              return (
                <li key={lesson.id} className="flex items-center gap-3 p-3.5">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium ${
                      isDone
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-text-muted"
                    }`}
                  >
                    {isDone ? "✓" : i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    {isLoggedIn ? (
                      <Link
                        href={`/journeys/${journey.slug}/materials/${lesson.slug ?? lesson.id}`}
                        className="block truncate font-medium text-fg hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                      >
                        {tx(lesson.title, locale)}
                      </Link>
                    ) : (
                      <p className="truncate font-medium text-fg">{tx(lesson.title, locale)}</p>
                    )}
                  </div>
                  {isLoggedIn ? (
                    <Badge variant={isDone ? "success" : "outline"}>
                      {isDone
                        ? isId
                          ? "Selesai"
                          : "Complete"
                        : isId
                          ? "Belum dimulai"
                          : "Not started"}
                    </Badge>
                  ) : (
                    <span className="shrink-0 text-xs text-text-subtle">{isId ? "Masuk untuk mengakses" : "Login to access"}</span>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Slim footer CTA. */}
      {!isLoggedIn && (
        <div className="flex flex-col gap-3 rounded-lg border border-dashed border-border p-5 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p className="text-sm text-text-muted">
            {isId ? "Buat akun gratis untuk mencatat progres dan mendapatkan XP." : "Create a free account to track progress and earn XP."}
          </p>
          <div className="flex shrink-0 justify-center gap-2">
            <Link href="/register">
              <Button size="sm">{isId ? "Daftar gratis" : "Sign up free"}</Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm">{isId ? "Masuk" : "Login"}</Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
