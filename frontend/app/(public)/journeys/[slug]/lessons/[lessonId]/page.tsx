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
import type { LearnerProgress } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string; lessonId: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug, lessonId } = await params;
  try {
    const lesson = await contentApi.lesson(slug, Number(lessonId));
    return { title: lesson.title };
  } catch {
    return { title: "Lesson not found" };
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
          {lesson.title}
        </h1>
        {lesson.content && (
          <p className="mt-3 text-text-muted">{lesson.content}</p>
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
        <CultureInsightList insights={lesson.cultureInsights} isId={isId} />
      )}

      <section aria-labelledby="practice-title" className="mt-10 border-t border-border pt-8">
        <h2 id="practice-title" className="mb-4 font-heading text-lg font-semibold text-fg">
          {isId ? "Latihan: Penyusun Kata" : "Practice: Word Builder"}
        </h2>
        <p className="mb-4 text-sm text-text-muted">
          {isId ? "Susun kata untuk membentuk perkenalan diri yang tepat dalam bahasa Jepang. Gunakan kontrol keyboard jika diinginkan—pilih kata, lalu gunakan tombol Tambah." : "Arrange the words to form a correct self-introduction in Japanese. Use keyboard controls if you prefer — select a word, then use the Add button."}
        </p>
        <WordBuilder
          prompt={isId ? "Susun: Watashi wa [nama] desu (Saya [nama])" : "Arrange: Watashi wa [name] desu (I am [name])"}
          tokens={["desu", "Sofian", "watashi", "wa"]}
          correctOrder={[2, 3, 1, 0]}
          hint={isId ? "Subjek → partikel topik → nama → kopula (adalah)" : "Subject → topic marker → name → copula (am/is)"}
        />
      </section>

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
