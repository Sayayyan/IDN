import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { CompleteMaterialButton } from "@/features/journey/complete-material-button";
import { ExpressionList } from "@/features/journey/expression-list";
import { JourneyRail } from "@/features/journey/journey-rail";
import { KnowledgeCheck } from "@/features/journey/knowledge-check";
import { contentApi } from "@/services/content";
import { getAuthToken, serverFetch } from "@/services/server";
import { ApiError } from "@/services/api";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import type { JourneyMaterialsIndex, LessonSection } from "@/types";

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
  const journey = await contentApi.journey(slug).catch(() => null);
  const materialsResponse = await serverFetch<{ data: JourneyMaterialsIndex }>(
    `/journeys/${slug}/materials`
  );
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

  const sections = lesson.sections ?? [];
  const hasExpressions = (lesson.expressions?.length ?? 0) > 0;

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

            {sections.map((section: LessonSection, i: number) => {
              if (section.type === "knowledge_check") {
                const options = Array.isArray(section.metadata?.options)
                  ? section.metadata.options.filter((option): option is { id: string; text: string } =>
                    typeof option === "object" && option !== null && typeof option.id === "string" && typeof option.text === "string"
                  ).map(({ id, text }) => ({ id, text }))
                  : [];
                if (options.length < 2 || !section.content) return null;
                return <KnowledgeCheck key={section.id} materialId={lesson.id} sectionId={section.id}
                  question={section.content} options={options} locale={locale} />;
              }

              // Special blocks get card surfaces.
              if (section.type === "culture_note" || section.type === "tip" || section.type === "warning" || section.type === "key_takeaway") {
                const tone =
                  section.type === "warning"
                    ? "border-coral/40 bg-coral/5"
                    : section.type === "culture_note"
                      ? "border-sky/40 bg-sky/5"
                      : section.type === "key_takeaway"
                        ? "border-primary/40 bg-primary/5"
                        : "border-gold/40 bg-gold/5";
                return (
                  <aside key={section.id} className={`rounded-xl border p-5 ${tone}`}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-text-subtle">
                      {section.type === "culture_note"
                        ? (isId ? "Catatan Budaya" : "Culture Note")
                        : section.type === "tip"
                          ? (isId ? "Tips" : "Tip")
                          : section.type === "warning"
                            ? (isId ? "Perhatian" : "Watch out")
                            : (isId ? "Poin Utama" : "Key Takeaway")}
                    </p>
                    {section.title && (
                      <h2 className="mb-1 font-heading text-base font-semibold text-fg">
                        {tx(section.title, locale)}
                      </h2>
                    )}
                    <p className="text-[15px] leading-relaxed text-fg-muted">
                      {tx(section.content ?? "", locale)}
                    </p>
                  </aside>
                );
              }

              // Plain text / example flow as article body.
              return (
                <section key={section.id} aria-label={section.title ?? undefined}>
                  {section.title && (
                    <h2 className="mb-3 font-heading text-lg font-semibold text-fg">
                      <span className="mr-2 text-text-subtle">{String(i + 1).padStart(2, "0")}</span>
                      {tx(section.title, locale)}
                    </h2>
                  )}
                  {section.content && (
                    <p className="text-[15px] leading-relaxed text-fg-muted whitespace-pre-line">
                      {tx(section.content, locale)}
                    </p>
                  )}
                </section>
              );
            })}

            {hasExpressions && (
              <section aria-labelledby="material-expressions">
                <h2 id="material-expressions" className="mb-4 font-heading text-lg font-semibold text-fg">
                  {isId ? "Ekspresi" : "Expressions"}
                </h2>
                <ExpressionList expressions={lesson.expressions ?? []} />
              </section>
            )}
          </article>

          <div className="mt-12 flex max-w-[72ch] flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-text-subtle" aria-live="polite">
              {progress.allRequiredMaterialsCompleted
                ? (isId ? "Semua materi wajib selesai — Latihan terbuka!" : "All required materials done — Practice unlocked!")
                : (isId
                  ? `${progress.requiredMaterialsCompleted} dari ${progress.requiredMaterialsTotal} materi wajib selesai`
                  : `${progress.requiredMaterialsCompleted} of ${progress.requiredMaterialsTotal} required materials done`)}
            </p>
            {status !== "completed" && (
              <CompleteMaterialButton
                materialId={lesson.id}
                journeySlug={slug}
                nextMaterialSlug={nextMaterialSlug}
                locale={locale}
              />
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
