import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExpressionList } from "@/features/journey/expression-list";
import { CultureInsightList } from "@/features/journey/culture-insight-list";
import { WordBuilder } from "@/features/journey/word-builder";
import { contentApi } from "@/services/content";
import { getAuthToken } from "@/services/server";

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
  const token = await getAuthToken();
  if (!token) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-text-muted">Please log in to access lessons.</p>
        <Link href="/login" className="mt-4 inline-block">
          <Button>Login</Button>
        </Link>
      </div>
    );
  }

  let lesson;
  try {
    lesson = await contentApi.lesson(slug, Number(lessonId));
  } catch {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-text-muted">
        <Link href={`/journeys/${slug}`} className="hover:text-fg">← Back to journey</Link>
      </nav>

      <header className="mb-8">
        <Badge variant="outline">Lesson {lesson.order}</Badge>
        <h1 className="mt-2 font-heading text-2xl font-semibold text-fg sm:text-3xl">
          {lesson.title}
        </h1>
        {lesson.content && (
          <p className="mt-3 text-text-muted">{lesson.content}</p>
        )}
      </header>

      {lesson.expressions && lesson.expressions.length > 0 && (
        <section aria-labelledby="expressions-title" className="mb-10">
          <h2 id="expressions-title" className="mb-4 font-heading text-lg font-semibold text-fg">
            Expressions
          </h2>
          <ExpressionList expressions={lesson.expressions} />
        </section>
      )}

      {lesson.cultureInsights && lesson.cultureInsights.length > 0 && (
        <CultureInsightList insights={lesson.cultureInsights} />
      )}

      {/* Word Builder demo — in production this would be data-driven from backend */}
      <section aria-labelledby="practice-title" className="mt-10 border-t border-border pt-8">
        <h2 id="practice-title" className="mb-4 font-heading text-lg font-semibold text-fg">
          Practice: Word Builder
        </h2>
        <p className="mb-4 text-sm text-text-muted">
          Arrange the words to form a correct self-introduction in Japanese.
          Use keyboard controls if you prefer — select a word, then use the Add button.
        </p>
        <WordBuilder
          prompt="Arrange: Watashi wa [name] desu (I am [name])"
          tokens={["desu", "Sofian", "watashi", "wa"]}
          correctOrder={[2, 3, 1, 0]}
          hint="Subject → topic marker → name → copula (am/is)"
        />
      </section>

      <div className="mt-10 flex justify-between border-t border-border pt-6">
        <Link href={`/journeys/${slug}`}>
          <Button variant="ghost">← Back to journey</Button>
        </Link>
        <Button disabled>Mark complete (Phase 3)</Button>
      </div>
    </div>
  );
}
