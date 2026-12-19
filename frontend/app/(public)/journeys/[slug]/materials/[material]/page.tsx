import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { CompleteMaterialButton } from "@/features/journey/complete-material-button";
import { CultureInsightList } from "@/features/journey/culture-insight-list";
import { ExpressionList } from "@/features/journey/expression-list";
import { JourneyRail } from "@/features/journey/journey-rail";
import { MaterialSections } from "@/features/journey/material-sections";
import { contentApi } from "@/services/content";
import { getAuthToken, serverFetch } from "@/services/server";
import { ApiError } from "@/services/api";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import type { JourneyMaterialsIndex } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string; material: string }>;
}

/**
 * Reading page for one learning material. The prose keeps a ~72ch measure and
 * calm typography; special blocks (culture note, tip, takeaway, example) use
 * card surfaces, plain text flows without cards. From xl the page adds the
 * journey rail (real progress, the journey's materials, the practice gate) so
 * the layout uses the full shell width without stretching the text.
 */
export default async function MaterialReadingPage({ params }: PageProps) {
  const { slug, material } = await params;
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) {
    redirect(`/login?redirect=${encodeURIComponent(`/journeys/${slug}/materials/${material}`)}`);
  }

  let data: Awaited<ReturnType<typeof contentApi.material>>;
  try {
    const response = await serverFetch<{ data: typeof data }>(
      `/journeys/${slug}/materials/${material}`
    );
    if (!response) redirect(`/login?redirect=${encodeURIComponent(`/journeys/${slug}/materials/${material}`)}`);
    data = response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const { material: lesson, status, progress } = data;
  const [journey, materialsResponse] = await Promise.all([
    contentApi.journey(slug).catch(() => null),
    serverFetch<{ data: JourneyMaterialsIndex }>(`/journeys/${slug}/materials`),
  ]);
  const materialsIndex = materialsResponse?.data;
  // Sibling navigation.
  const siblings = materialsIndex?.materials ?? [];
  const currentIndex = siblings.findIndex(
    (m) => m.slug === lesson.slug || String(m.id) === material
  );
  const nextMaterialSlug =
    currentIndex >= 0 && currentIndex < siblings.length - 1
      ? siblings[currentIndex + 1].slug ?? String(siblings[currentIndex + 1].id)
      : null;
  const nextHref = nextMaterialSlug
    ? `/journeys/${slug}/materials/${nextMaterialSlug}`
    : progress.allRequiredMaterialsCompleted
      ? `/journeys/${slug}/practice`
      : `/journeys/${slug}`;
  const nextLabel = nextMaterialSlug
    ? isId
      ? "Bahan Belajar Berikutnya"
      : "Next Learning Material"
    : progress.allRequiredMaterialsCompleted
      ? isId
        ? "Lanjutkan ke Latihan"
        : "Continue to Practice"
      : isId
        ? "Kembali ke Perjalanan"
        : "Back to Journey";

  const sections = lesson.sections ?? [];
  const hasExpressions = (lesson.expressions?.length ?? 0) > 0;
  const hasInsights = (lesson.cultureInsights?.length ?? 0) > 0;

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-4 py-8 sm:px-6 lg:py-10">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mb-6 text-sm text-text-muted">
        <Link
          href={`/journeys/${slug}/materials`}
          className="hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          {isId ? "Bahan Belajar" : "Learning Materials"}
        </Link>
      </nav>

      <div className="grid flex-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-10">
        <div className="min-w-0">
          <header className="mb-10 max-w-[72ch]">
            <p className="text-xs font-medium uppercase tracking-widest text-text-subtle">
              {journey?.country ? (
                <>
                  {journey.country.flagEmoji} {tx(journey.country.name, locale)} ·{" "}
                </>
              ) : null}
              {journey ? tx(journey.title, locale) : ""}
            </p>
            <h1 className="mt-2 font-heading text-2xl font-semibold leading-snug tracking-tight text-fg sm:text-3xl">
              {tx(lesson.title, locale)}
            </h1>
            <p className="mt-2 text-sm text-text-subtle">
              {isId ? "Estimasi membaca" : "Estimated reading"}:{" "}
              {lesson.estimatedMinutes ?? 5} {isId ? "menit" : "minutes"}
              {status === "completed" && (
                <Badge variant="success" className="ml-2">
                  {isId ? "Selesai" : "Done"}
                </Badge>
              )}
            </p>
          </header>

          <article className="max-w-[72ch] space-y-8">
            {sections.length === 0 && lesson.summary && (
              <p className="text-base leading-relaxed text-fg-muted">{tx(lesson.summary, locale)}</p>
            )}

            <MaterialSections sections={sections} locale={locale} materialId={lesson.id} />

            {hasExpressions && (
              <section aria-labelledby="material-expressions">
                <h2 id="material-expressions" className="mb-4 font-heading text-lg font-semibold text-fg">
                  {isId ? "Ekspresi" : "Expressions"}
                </h2>
                <ExpressionList expressions={lesson.expressions ?? []} />
              </section>
            )}

            {hasInsights && (
              <CultureInsightList insights={lesson.cultureInsights ?? []} locale={locale} />
            )}
          </article>

          <div className="mt-12 flex max-w-[72ch] flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-text-subtle" aria-live="polite">
              {progress.allRequiredMaterialsCompleted
                ? (isId ? "Semua bahan belajar wajib selesai — Latihan terbuka!" : "All required learning materials complete — Practice unlocked!")
                : (isId
                  ? `${progress.requiredMaterialsCompleted} dari ${progress.requiredMaterialsTotal} bahan belajar wajib selesai`
                  : `${progress.requiredMaterialsCompleted} of ${progress.requiredMaterialsTotal} required learning materials complete`)}
            </p>
            {status !== "completed" ? (
              <CompleteMaterialButton
                materialId={lesson.id}
                journeySlug={slug}
                nextMaterialSlug={nextMaterialSlug}
                locale={locale}
              />
            ) : (
              <Link
                href={nextHref}
                className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-ink transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                {nextLabel}
              </Link>
            )}
          </div>
        </div>

        {materialsIndex && (
          <JourneyRail
            journeySlug={slug}
            locale={locale}
            progress={materialsIndex.progress}
            materials={siblings}
            activeSlug={lesson.slug}
            activeId={lesson.id}
          />
        )}
      </div>
    </div>
  );
}
