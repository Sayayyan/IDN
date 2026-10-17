import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { CompleteMaterialButton } from "@/features/journey/complete-material-button";
import { ExpressionList } from "@/features/journey/expression-list";
import { contentApi } from "@/services/content";
import { getAuthToken } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import type { LessonSection } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string; material: string }>;
}

/**
 * Reading page for one learning material. Comfortable measure (~68ch),
 * calm typography; special blocks (culture note, tip, takeaway, example)
 * use card surfaces, plain text flows without cards.
 */
export default async function MaterialReadingPage({ params }: PageProps) {
  const { slug, material } = await params;
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) {
    redirect(`/login?redirect=${encodeURIComponent(`/journeys/${slug}/materials/${material}`)}`);
  }

  let data;
  try {
    data = await contentApi.material(slug, material);
  } catch {
    notFound();
  }

  const { material: lesson, status, progress } = data;
  const journey = await contentApi.journey(slug).catch(() => null);
  const materialsIndex = await contentApi
    .journeyMaterials(slug)
    .catch(() => null);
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
    <div className="mx-auto max-w-[720px] px-4 py-10 sm:px-6 lg:py-14">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mb-6 text-sm text-text-muted">
        <Link
          href={`/journeys/${slug}/materials`}
          className="hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          ← {isId ? "Bahan Belajar" : "Learning Materials"}
        </Link>
      </nav>

      <header className="mb-10">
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

      <article className="space-y-8">
        {sections.length === 0 && lesson.summary && (
          <p className="text-base leading-relaxed text-fg-muted">{tx(lesson.summary, locale)}</p>
        )}

        {sections.map((section: LessonSection, i: number) => {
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

      <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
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
  );
}
