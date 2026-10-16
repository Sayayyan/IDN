import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { contentApi } from "@/services/content";
import { getAuthToken } from "@/services/server";
import { serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";
import { labelDifficulty } from "@/lib/labels";
import type { LearnerProgress } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  try {
    const journey = await contentApi.journey(slug);
    return { title: journey.title, description: journey.description };
  } catch {
    return { title: "Journey not found" };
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

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mb-6 text-sm text-text-muted">
        <Link href={isLoggedIn ? "/explore" : "/#cultures"} className="hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
          {isId ? "Jelajah" : "Explore"}
        </Link>
        <span className="mx-2" aria-hidden="true">/</span>
        <span className="text-fg">{journey.title}</span>
      </nav>

      <header className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {journey.country && (
            <span className="text-sm text-text-muted">
              {journey.country.flagEmoji} {journey.country.name}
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
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
          {journey.title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-muted">
          {journey.description}
        </p>
      </header>

      {/* Journey stage overview */}
      <section className="mb-8 rounded-2xl border border-border bg-surface p-5">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-subtle">
          {isId ? "Tahapan perjalanan" : "Journey stages"}
        </p>
        <ol className="flex flex-wrap items-center gap-2 text-sm">
          {(isId
            ? ["Bahasa", "Latihan", "Wawasan Budaya", "Skenario", "Tantangan Akhir"]
            : ["Language", "Practice", "Culture Insight", "Scenario", "Final Challenge"]
          ).map((stage, i, arr) => (
            <li key={stage} className="flex items-center gap-2">
              <span className="font-medium text-fg">{stage}</span>
              {i < arr.length - 1 && (
                <span aria-hidden="true" className="text-text-subtle">→</span>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Lessons preview */}
      <section aria-labelledby="lessons-title" className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="lessons-title" className="font-heading text-lg font-semibold text-fg">
            {isId ? "Pelajaran dalam perjalanan ini" : "Lessons in this journey"}
          </h2>
          <Badge variant="outline">
            {isLoggedIn
              ? `${completedCount}/${lessons.length} ${isId ? "selesai" : "complete"}`
              : `${lessons.length} ${isId ? "pelajaran" : "lessons"}`}
          </Badge>
        </div>

        {lessons.length === 0 ? (
          <p className="text-sm text-text-muted">{isId ? "Belum ada pelajaran yang diterbitkan." : "No lessons published yet."}</p>
        ) : (
          <ol className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {lessons.map((lesson, i) => {
              const isDone = completedSet.has(lesson.id);
              return (
                <li key={lesson.id} className="flex items-center gap-4 p-4">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${
                      isDone
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-text-muted"
                    }`}
                  >
                    {isDone ? "✓" : i + 1}
                  </span>
                  <div className="flex-1">
                    {isLoggedIn ? (
                      <Link
                        href={`/journeys/${journey.slug}/lessons/${lesson.id}`}
                        className="font-medium text-fg hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                      >
                        {lesson.title}
                      </Link>
                    ) : (
                      <p className="font-medium text-fg">{lesson.title}</p>
                    )}
                    <p className="text-xs text-text-subtle">{isId ? "Pelajaran" : "Lesson"} {lesson.order}</p>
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
                    <span className="text-xs text-text-subtle">{isId ? "Masuk untuk mengakses" : "Login to access"}</span>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Final challenge — quiz */}
      {isLoggedIn && quiz && (
        <section aria-labelledby="quiz-title" className="mb-8">
          <div className="rounded-2xl border border-accent/25 bg-accent/5 p-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span aria-hidden="true" className="text-lg">🏁</span>
              <Badge variant="gold">{isId ? "Tantangan Akhir" : "Final Challenge"}</Badge>
              <Badge variant="outline">
                {quiz.questions?.length ?? quiz.questionCount ?? 0} {isId ? "pertanyaan" : "questions"}
              </Badge>
            </div>
            <h2 id="quiz-title" className="font-heading text-xl font-semibold text-fg">
              {quiz.title}
            </h2>
            {quiz.description && (
              <p className="mt-2 text-sm text-text-muted">{quiz.description}</p>
            )}
            <p className="mt-2 text-xs text-text-subtle">
              {isId
                ? `Lulus dengan ${quiz.passThreshold}% untuk mendapatkan ${quiz.xpReward} XP. XP hanya diberikan sekali.`
                : `Pass with ${quiz.passThreshold}% to earn ${quiz.xpReward} XP. XP is awarded once.`}
            </p>
            <div className="mt-4">
              <Link href={`/journeys/${slug}/quiz`}>
                <Button>{isId ? "Kerjakan kuis" : "Take the quiz"}</Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Demo scenario — guest accessible */}
      {demoScenario && (
        <section aria-labelledby="scenario-title" className="mb-8">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6">
            <div className="mb-3 flex items-center gap-2">
              <span aria-hidden="true" className="text-lg">🎮</span>
              <Badge variant="primary">{isId ? "Skenario Interaktif" : "Interactive Scenario"}</Badge>
              {!isLoggedIn && <Badge variant="success">{isId ? "Demo gratis" : "Free demo"}</Badge>}
            </div>
            <h2 id="scenario-title" className="font-heading text-xl font-semibold text-fg">
              {demoScenario.title}
            </h2>
            <p className="mt-2 text-sm text-text-muted">{demoScenario.description}</p>

            <div className="mt-4">
              <Link href={`/scenarios/${demoScenario.id}`}>
                <Button>{isLoggedIn ? (isId ? "Mainkan skenario" : "Play scenario") : (isId ? "Coba demo (tanpa login)" : "Try the demo (no login needed)")}</Button>
              </Link>
            </div>
            {!isLoggedIn && (
              <p className="mt-3 text-xs text-text-subtle">
                {isId ? "Ini adalah fitur utama CultureBridge. Coba gratis, lalu buat akun untuk mencatat progres dan membuka lebih banyak skenario." : "This is CultureBridge's flagship feature. Try it free, then create an account to track your progress and unlock more."}
              </p>
            )}
          </div>
        </section>
      )}

      {/* CTA */}
      <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {isLoggedIn ? (
            <p className="text-sm text-text-muted">
              {isId ? "Siap memulai? Mulailah dengan pelajaran pertama." : "Ready to begin? Start with the first lesson."}
            </p>
          ) : (
            <p className="text-sm text-text-muted">
              {isId ? "Buat akun gratis untuk mencatat progres, mendapatkan XP, dan meninjau Jejak Budaya Anda." : "Create a free account to track progress, earn XP, and review your cultural progress."}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {isLoggedIn ? (
            <>
              {nextLesson ? (
                <Link href={`/journeys/${journey.slug}/lessons/${nextLesson.id}`}>
                  <Button>
                    {journeyStatus === "in_progress"
                      ? (isId ? "Lanjutkan perjalanan" : "Continue journey")
                      : (isId ? "Mulai perjalanan" : "Begin journey")}
                  </Button>
                </Link>
              ) : (
                <Link href="/my-learning">
                  <Button>{isId ? "Lihat progres saya" : "View my progress"}</Button>
                </Link>
              )}
              <Link href="/my-learning">
                <Button variant="outline">{isId ? "Perjalanan Saya" : "My Learning"}</Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/register">
                <Button>{isId ? "Daftar gratis" : "Sign up free"}</Button>
              </Link>
              <Link href="/login">
                <Button variant="outline">{isId ? "Masuk" : "Login"}</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
