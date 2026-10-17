import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { CompletePracticeButton } from "@/features/journey/complete-practice-button";
import { contentApi } from "@/services/content";
import { getAuthToken, serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Practice (Latihan) stage for a journey: Word Builder derived from the
 * journey's expressions. Reuses the existing Word Builder mechanic inside
 * the lesson pages; this page records stage completion explicitly.
 */
export default async function PracticePage({ params }: PageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) {
    redirect(`/login?redirect=${encodeURIComponent(`/journeys/${slug}/practice`)}`);
  }

  const journey = await contentApi.journey(slug).catch(() => null);
  if (!journey) notFound();

  const lessons = await contentApi.journeyLessons(slug).catch(() => []);

  // Authoritative stage state from the progression engine.
  const journeyDetail = await serverFetch<{
    data: { stages?: { current: string; stages: Record<string, { status: string }> }; practiceCompleted?: boolean };
  }>(`/me/progress/journeys/${journey.id}`).catch(() => null);

  const stages = journeyDetail?.data?.stages;
  const practiceStatus = stages?.stages?.practice?.status ?? "locked";
  const locked = practiceStatus === "locked";
  const practiceCompleted = journeyDetail?.data?.practiceCompleted ?? false;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mb-6 text-sm text-text-muted">
        <Link
          href={`/journeys/${slug}`}
          className="hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          ← {isId ? "Kembali ke perjalanan" : "Back to journey"}
        </Link>
      </nav>

      <header className="mb-8">
        <p className="text-sm font-medium uppercase tracking-wide text-primary">
          {isId ? "Latihan" : "Practice"}
        </p>
        <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          {isId ? "Penyusun Kata" : "Word Builder"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
          {isId
            ? "Latih ekspresi yang sudah kamu pelajari dengan menyusun kalimat yang tepat."
            : "Practice the expressions you learned by arranging sentences correctly."}
        </p>
      </header>

      {locked ? (
        <section className="rounded-xl border border-border bg-surface p-6 text-center shadow-sm">
          <p aria-hidden="true" className="text-2xl">🔒</p>
          <h2 className="mt-2 font-heading text-lg font-semibold text-fg">
            {isId ? "Latihan Terkunci" : "Practice Locked"}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-text-muted">
            {isId
              ? "Selesaikan semua bahan belajar wajib untuk membuka latihan."
              : "Complete all required learning materials to unlock practice."}
          </p>
          <div className="mt-4">
            <Link
              href={`/journeys/${slug}/materials`}
              className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-white hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {isId ? "Lanjutkan Bahan Belajar" : "Continue Learning Materials"}
            </Link>
          </div>
        </section>
      ) : (
        <section className="space-y-6">
          {lessons.length === 0 && (
            <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-text-muted">
              {isId ? "Belum ada konten latihan." : "No practice content yet."}
            </div>
          )}
          <ol className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
            {lessons.map((lesson, i) => (
              <li key={lesson.id} className={i > 0 ? "border-t border-border" : undefined}>
                <Link
                  href={`/journeys/${slug}/lessons/${lesson.id}`}
                  className="flex items-center gap-4 p-4 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary bg-primary/10 text-sm font-medium text-primary"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-fg">{tx(lesson.title, locale)}</p>
                    <p className="text-xs text-text-subtle">
                      {isId ? "Buka latihan penyusun kata" : "Open word builder practice"}
                    </p>
                  </div>
                  <Badge variant="outline">{isId ? "Latihan" : "Practice"}</Badge>
                </Link>
              </li>
            ))}
          </ol>

          <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-5 shadow-sm">
            <p className="text-sm text-text-muted">
              {isId
                ? "Sudah menyelesaikan latihan? Tandai untuk membuka Simulasi."
                : "Finished practicing? Mark it to unlock the Simulation."}
            </p>
            <CompletePracticeButton journeySlug={slug} locked={practiceCompleted} locale={locale} />
          </div>
        </section>
      )}
    </div>
  );
}
