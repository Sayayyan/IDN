import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { contentApi } from "@/services/content";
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

  let journey;
  try {
    journey = await contentApi.journey(slug);
  } catch {
    notFound();
  }

  let lessons: Awaited<ReturnType<typeof contentApi.journeyLessons>> = [];
  try {
    lessons = await contentApi.journeyLessons(slug);
  } catch {
    lessons = [];
  }

  // Server-authoritative progress + quiz availability.
  const [progress, quiz] = await Promise.all([
    isLoggedIn
      ? serverFetch<{ data: LearnerProgress }>(`/me/progress`).catch(() => null)
      : Promise.resolve(null),
    contentApi.journeyQuiz(slug).catch(() => null),
  ]);

  const completedLessonIds = progress?.data.completedLessonIds ?? [];
  const completedSet = new Set(completedLessonIds);
  const completedCount = lessons.filter((l) => completedSet.has(l.id)).length;
  const journeyProgress = progress?.data.journeys.find(
    (p) => p.journeyId === journey.id
  );
  const journeyStatus = journeyProgress?.status ?? "not_started";

  // Scenarios belonging to this journey (published). Guests may open the
  // demo scenario; signed-in learners get the journey's first scenario.
  const journeyScenarios = journey.scenarios ?? [];
  const demoScenario =
    journeyScenarios.find((s) => !isLoggedIn && s.id === 1) ??
    (isLoggedIn ? journeyScenarios[0] ?? null : null);
  const nextLesson = lessons.find((l) => !completedSet.has(l.id)) ?? null;

  const lessonsDone = lessons.length > 0 && completedCount >= lessons.length;
  const scenarioDone = journeyProgress?.scenarioCompleted ?? false;
  const quizDone = journeyProgress?.quizPassed ?? false;
  const quizCount = quiz?.questions?.length ?? quiz?.questionCount ?? 0;

  type NodeState = "done" | "current" | "todo" | "locked" | "soon";
  const nodeDot = (state: NodeState) =>
    state === "done"
      ? "border-success bg-success/10 text-success"
      : state === "current"
        ? "border-primary bg-primary/10 text-primary"
        : "border-border bg-surface text-text-subtle";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-10">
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
            <span className="text-sm text-text-muted">
              {journey.country.flagEmoji} {tx(journey.country.name, locale)}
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
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 flex-1 basis-64">
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
              {tx(journey.title, locale)}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
              {tx(journey.description, locale)}
            </p>
          </div>
          {isLoggedIn && nextLesson && (
            <Link
              href={`/journeys/${journey.slug}/lessons/${nextLesson.id}`}
              className="shrink-0"
            >
              <Button>
                {journeyStatus === "in_progress"
                  ? (isId ? "Lanjutkan perjalanan" : "Continue journey")
                  : (isId ? "Mulai perjalanan" : "Begin journey")}
              </Button>
            </Link>
          )}
        </div>
        {isLoggedIn && lessons.length > 0 && (
          <div className="mt-4 max-w-md">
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
      </header>

      {/* Single learning-path timeline: lessons → scenario → challenge. */}
      <section aria-labelledby="path-title" className="mb-6">
        <h2 id="path-title" className="mb-3 font-heading text-lg font-semibold text-fg">
          {isId ? "Alur belajar" : "Learning path"}
        </h2>
        <ol className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          {/* Lessons node. */}
          <li className="flex items-center gap-4 p-4">
            <span aria-hidden="true" className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${nodeDot(lessonsDone ? "done" : completedCount > 0 ? "current" : "todo")}`}>
              {lessonsDone ? "✓" : "1"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-fg">{isId ? "Bahasa, Latihan & Wawasan Budaya" : "Language, Practice & Culture Insight"}</p>
              <p className="text-xs text-text-subtle">
                {lessons.length === 0
                  ? (isId ? "Segera hadir" : "Coming soon")
                  : isLoggedIn
                    ? `${completedCount}/${lessons.length} ${isId ? "pelajaran selesai" : "lessons done"}`
                    : `${lessons.length} ${isId ? "pelajaran" : "lessons"}`}
              </p>
            </div>
            {nextLesson ? (
              <Link
                href={isLoggedIn ? `/journeys/${journey.slug}/lessons/${nextLesson.id}` : "/register"}
                className="shrink-0 text-sm font-medium text-primary hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
              >
                {isLoggedIn
                  ? (completedCount > 0 ? (isId ? "Lanjut →" : "Continue →") : (isId ? "Mulai →" : "Start →"))
                  : (isId ? "Daftar →" : "Sign up →")}
              </Link>
            ) : (
              lessons.length > 0 && (
                <Badge variant="success">{isId ? "Selesai" : "Done"}</Badge>
              )
            )}
          </li>

          {/* Scenario node. */}
          <li className="flex items-center gap-4 border-t border-border p-4">
            <span aria-hidden="true" className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${nodeDot(!demoScenario ? "soon" : scenarioDone ? "done" : "current")}`}>
              {scenarioDone ? "✓" : "2"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-fg">{isId ? "Skenario Interaktif" : "Interactive Scenario"}</p>
              <p className="truncate text-xs text-text-subtle">
                {!demoScenario
                  ? (isId ? "Segera hadir" : "Coming soon")
                  : scenarioDone
                    ? (isId ? "Skenario selesai" : "Scenario complete")
                    : tx(demoScenario.title, locale)}
              </p>
            </div>
            {demoScenario ? (
              <Link
                href={`/scenarios/${demoScenario.id}`}
                className="shrink-0 text-sm font-medium text-primary hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
              >
                {scenarioDone
                  ? (isId ? "Ulangi →" : "Replay →")
                  : !isLoggedIn
                    ? (isId ? "Coba demo →" : "Try demo →")
                    : (isId ? "Mainkan →" : "Play →")}
              </Link>
            ) : (
              <Badge variant="outline">{isId ? "Segera hadir" : "Coming soon"}</Badge>
            )}
          </li>

          {/* Final challenge node. */}
          <li className="flex items-center gap-4 border-t border-border p-4">
            <span aria-hidden="true" className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${nodeDot(!quiz ? "soon" : quizDone ? "done" : "current")}`}>
              {quizDone ? "✓" : "3"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-fg">{isId ? "Tantangan Akhir" : "Final Challenge"}</p>
              <p className="text-xs text-text-subtle">
                {!quiz
                  ? (isId ? "Segera hadir" : "Coming soon")
                  : quizDone
                    ? (isId ? "Kuis lulus" : "Quiz passed")
                    : `${quizCount} ${isId ? "pertanyaan" : "questions"} · ${isId ? "lulus" : "pass"} ${quiz.passThreshold}% · +${quiz.xpReward} XP`}
              </p>
            </div>
            {quiz && isLoggedIn ? (
              <Link
                href={`/journeys/${slug}/quiz`}
                className="shrink-0 text-sm font-medium text-primary hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
              >
                {quizDone ? (isId ? "Ulangi →" : "Retake →") : (isId ? "Kerjakan →" : "Take →")}
              </Link>
            ) : quiz && !isLoggedIn ? (
              <Badge variant="outline">{isId ? "Masuk untuk membuka" : "Login to unlock"}</Badge>
            ) : (
              <Badge variant="outline">{isId ? "Segera hadir" : "Coming soon"}</Badge>
            )}
          </li>
        </ol>
      </section>

      {/* Lessons list. */}
      <section aria-labelledby="lessons-title" className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="lessons-title" className="font-heading text-lg font-semibold text-fg">
            {isId ? "Pelajaran" : "Lessons"}
          </h2>
          <Badge variant="outline">
            {isLoggedIn
              ? `${completedCount}/${lessons.length} ${isId ? "selesai" : "complete"}`
              : `${lessons.length} ${isId ? "pelajaran" : "lessons"}`}
          </Badge>
        </div>

        {lessons.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-text-muted">
            {isId ? "Pelajaran untuk perjalanan ini segera hadir." : "Lessons for this journey are coming soon."}
          </p>
        ) : (
          <ol className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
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
                        href={`/journeys/${journey.slug}/lessons/${lesson.id}`}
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
        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-border p-5 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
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
