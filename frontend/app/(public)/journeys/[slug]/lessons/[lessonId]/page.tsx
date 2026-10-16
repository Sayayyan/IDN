import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExpressionList } from "@/features/journey/expression-list";
import { CultureInsightList } from "@/features/journey/culture-insight-list";
import { WordBuilder } from "@/features/journey/word-builder";
import { CompleteLessonButton } from "@/features/journey/complete-lesson-button";
import { contentApi } from "@/services/content";
import { getAuthToken, serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import type { LearnerProgress } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string; lessonId: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug, lessonId } = await params;
  const locale = await getLocale();
  try {
    const lesson = await contentApi.lesson(slug, Number(lessonId));
    return { title: tx(lesson.title, locale) };
  } catch {
    return { title: locale === "id" ? "Pelajaran tidak ditemukan" : "Lesson not found" };
  }
}

export default async function LessonPage({ params }: PageProps) {
  const { slug, lessonId } = await params;
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) {
    redirect(`/login?redirect=${encodeURIComponent(`/journeys/${slug}/lessons/${lessonId}`)}`);
  }

  let lesson;
  try {
    lesson = await contentApi.lesson(slug, Number(lessonId));
  } catch {
    notFound();
  }

  // Server-authoritative progress + sibling lessons for navigation.
  const [progress, lessons, quiz] = await Promise.all([
    serverFetch<{ data: LearnerProgress }>(`/me/progress`).catch(() => null),
    contentApi.journeyLessons(slug).catch(() => []),
    contentApi.journeyQuiz(slug).catch(() => null),
  ]);

  const completedLessonIds = progress?.data.completedLessonIds ?? [];
  const isCompleted = completedLessonIds.includes(lesson.id);

  const orderedIds = lessons.map((l) => l.id);
  const currentIndex = orderedIds.indexOf(lesson.id);
  const nextLessonId =
    currentIndex >= 0 && currentIndex < orderedIds.length - 1
      ? orderedIds[currentIndex + 1]
      : null;

  // Word Builder practice derived from this lesson's own expressions:
  // arrange the translation of the first multi-word expression.
  // Deterministic shuffle so SSR and client agree.
  const wordPractice = (() => {
    const source = (lesson.expressions ?? []).find(
      (e) => e.translation.trim().split(/\s+/).length >= 3
    );
    if (!source) return null;
    const words = source.translation.trim().split(/\s+/).slice(0, 6);
    const hash = (s: string) =>
      [...s].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const shuffled = words
      .map((w, i) => ({ w, i }))
      .sort((a, b) => hash(a.w) + a.i * 7 - (hash(b.w) + b.i * 7))
      .map((x) => x.i);
    return {
      prompt: isId
        ? `Susun terjemahan dari "${source.originalText}"`
        : `Arrange the translation of "${source.originalText}"`,
      tokens: shuffled.map((i) => words[i]),
      correctOrder: words.map((_, i) => shuffled.indexOf(i)),
      hint: source.usageExplanation || undefined,
    };
  })();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mb-6 text-sm text-text-muted">
        <Link
          href={`/journeys/${slug}`}
          className="hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          ← {isId ? "Kembali ke perjalanan" : "Back to journey"}
        </Link>
      </nav>

      <header className="mb-8">
        <Badge variant="outline">{isId ? "Pelajaran" : "Lesson"} {lesson.order}</Badge>
        <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          {tx(lesson.title, locale)}
        </h1>
        {lesson.content && (
          <p className="mt-3 text-text-muted">{tx(lesson.content, locale)}</p>
        )}
      </header>

      {lesson.expressions && lesson.expressions.length > 0 && (
        <section aria-labelledby="expressions-title" className="mb-10">
          <h2 id="expressions-title" className="mb-4 font-heading text-lg font-semibold text-fg">
            {isId ? "Ekspresi" : "Expressions"}
          </h2>
          <ExpressionList expressions={lesson.expressions} />
        </section>
      )}

      {lesson.cultureInsights && lesson.cultureInsights.length > 0 && (
        <CultureInsightList insights={lesson.cultureInsights} locale={locale} />
      )}

      {wordPractice && (
        <section aria-labelledby="practice-title" className="mt-10 border-t border-border pt-8">
          <h2 id="practice-title" className="mb-4 font-heading text-lg font-semibold text-fg">
            {isId ? "Latihan: Penyusun Kata" : "Practice: Word Builder"}
          </h2>
          <WordBuilder
            prompt={wordPractice.prompt}
            tokens={wordPractice.tokens}
            correctOrder={wordPractice.correctOrder}
            hint={wordPractice.hint}
          />
        </section>
      )}

      <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-start sm:justify-between">
        <Link href={`/journeys/${slug}`}>
          <Button variant="ghost">← {isId ? "Kembali ke perjalanan" : "Back to journey"}</Button>
        </Link>
        <CompleteLessonButton
          lessonId={lesson.id}
          journeySlug={slug}
          initiallyCompleted={isCompleted}
          nextLessonId={nextLessonId}
          hasQuiz={!!quiz}
        />
      </div>
    </div>
  );
}
