import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { QuizPlayer } from "@/features/journey/quiz-player";
import { contentApi } from "@/services/content";
import { getAuthToken } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  try {
    const journey = await contentApi.journey(slug);
    return { title: `${tx(journey.title, locale)} · ${locale === "id" ? "Kuis Akhir" : "Final Quiz"}` };
  } catch {
    return { title: locale === "id" ? "Kuis Akhir tidak ditemukan" : "Final Quiz not found" };
  }
}

export default async function JourneyQuizPage({ params }: PageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  const isId = locale === "id";

  const token = await getAuthToken();
  if (!token) {
    redirect(`/login?redirect=${encodeURIComponent(`/journeys/${slug}/quiz`)}`);
  }

  let journey;
  try {
    journey = await contentApi.journey(slug);
  } catch {
    notFound();
  }

  const quiz = await contentApi.journeyQuiz(slug).catch(() => null);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 lg:py-10">
      <nav
        aria-label={isId ? "Navigasi remah" : "Breadcrumb"}
        className="mb-6 text-sm text-text-muted"
      >
        <Link
          href={`/journeys/${slug}`}
          className="rounded-sm hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {isId ? "Kembali ke perjalanan" : "Back to journey"}
        </Link>
      </nav>

      <header className="mb-8">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {journey.country && (
            <span className="text-sm text-text-muted">
              {journey.country.flagEmoji} {tx(journey.country.name, locale)}
            </span>
          )}
        </div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          {quiz ? tx(quiz.title, locale) : ("Kuis Akhir")}
        </h1>
        {quiz?.description && (
          <p className="mt-3 text-text-muted">{tx(quiz.description, locale)}</p>
        )}
      </header>

      {quiz ? (
        <QuizPlayer quiz={quiz} journeySlug={slug} journeyTitle={journey.title} />
      ) : (
        <div className="surface-paper rounded-lg p-6">
          <Badge variant="outline" className="mb-3">
            {isId ? "Belum tersedia" : "Not available yet"}
          </Badge>
          <p className="text-sm text-text-muted">
            {isId
              ? "Kuis Akhir untuk perjalanan ini belum diterbitkan. Kamu tetap dapat meninjau bahan belajar dan latihan yang tersedia."
              : "The Final Quiz for this journey has not been published yet. You can still review the available learning materials and practice."}
          </p>
        </div>
      )}
    </div>
  );
}
