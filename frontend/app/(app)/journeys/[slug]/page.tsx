import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { contentApi } from "@/services/content";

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

  return (
    <div className="mx-auto max-w-3xl">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-text-muted">
        <Link href="/journeys" className="hover:text-fg">Journeys</Link>
        <span className="mx-2" aria-hidden="true">/</span>
        <span className="text-fg">{journey.title}</span>
      </nav>

      <header className="mb-8">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {journey.country && (
            <span className="text-sm text-text-muted">
              {journey.country.flagEmoji} {journey.country.name}
            </span>
          )}
          <Badge variant="outline">{journey.difficulty}</Badge>
          <Badge variant="gold">{journey.xpReward} XP</Badge>
        </div>
        <h1 className="font-heading text-3xl font-semibold text-fg">{journey.title}</h1>
        <p className="mt-3 text-text-muted">{journey.description}</p>
      </header>

      <section aria-labelledby="progress-title" className="mb-8 border-y border-border py-4">
        <h2 id="progress-title" className="sr-only">Your progress</h2>
        <Progress value={0} label="Journey progress" />
      </section>

      <section aria-labelledby="lessons-title">
        <h2 id="lessons-title" className="mb-4 font-heading text-lg font-semibold text-fg">
          Lessons in this journey
        </h2>
        {lessons.length === 0 ? (
          <p className="text-sm text-text-muted">No lessons published yet.</p>
        ) : (
          <ol className="flex flex-col divide-y divide-border rounded-md border border-border">
            {lessons.map((lesson, i) => (
              <li key={lesson.id} className="flex items-center gap-4 p-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-sm font-medium text-text-muted"
                >
                  {i + 1}
                </span>
                <div className="flex-1">
                  <Link
                    href={`/journeys/${journey.slug}/lessons/${lesson.id}`}
                    className="font-medium text-fg hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {lesson.title}
                  </Link>
                  <p className="text-xs text-text-subtle">Lesson {lesson.order}</p>
                </div>
                <Badge variant="outline">Not started</Badge>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="mt-8 flex gap-3">
        <Button disabled={lessons.length === 0}>Begin journey</Button>
        <Link href="/explore">
          <Button variant="outline">Back to explore</Button>
        </Link>
      </div>
    </div>
  );
}
