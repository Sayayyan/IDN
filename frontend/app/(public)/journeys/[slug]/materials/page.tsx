import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { contentApi } from "@/services/content";
import { getAuthToken } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import type { JourneyMaterialsIndex } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Bahan Belajar index: reading materials of a journey with the user's
 * completion state and the locked practice stage teaser.
 */
export default async function MaterialsIndexPage({ params }: PageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) {
    redirect(`/login?redirect=${encodeURIComponent(`/journeys/${slug}/materials`)}`);
  }

  let data: JourneyMaterialsIndex;
  try {
    data = await contentApi.journeyMaterials(slug);
  } catch {
    notFound();
  }

  const { journey, materials, progress } = data;
  const nextMaterial = materials.find((m) => m.status !== "completed") ?? materials[0] ?? null;
  const practiceUnlocked = progress.allRequiredMaterialsCompleted;
  const requiredCount = materials.filter((m) => m.isRequired).length;

  const statusBadge = (status: string) =>
    status === "completed" ? (
      <Badge variant="success">{isId ? "Selesai" : "Done"}</Badge>
    ) : status === "in_progress" ? (
      <Badge variant="primary">{isId ? "Lanjutkan" : "Continue"}</Badge>
    ) : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mb-6 text-sm text-text-muted">
        <Link
          href={`/journeys/${slug}`}
          className="hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          {journey.country.flagEmoji} {tx(journey.country.name, locale)} · {tx(journey.title, locale)}
        </Link>
      </nav>

      <header className="mb-8">
        <p className="text-sm font-medium uppercase tracking-wide text-primary">
          {isId ? "Bahan Belajar" : "Learning Materials"}
        </p>
        <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          {tx(journey.title, locale)}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
          {isId
            ? "Pelajari bahasa dan konteks budaya yang kamu perlukan sebelum masuk ke latihan dan simulasi."
            : "Learn the language and cultural context you need before moving on to practice and simulation."}
        </p>
        {materials.length > 0 && (
          <div className="mt-5 max-w-md">
            <Progress
              value={progress.requiredMaterialsCompleted}
              max={Math.max(1, progress.requiredMaterialsTotal)}
              label={
                isId
                  ? `${progress.requiredMaterialsCompleted} dari ${progress.requiredMaterialsTotal} materi wajib selesai`
                  : `${progress.requiredMaterialsCompleted} of ${progress.requiredMaterialsTotal} required materials complete`
              }
            />
          </div>
        )}
      </header>

      {materials.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
          <p className="text-sm text-text-muted">
            {isId ? "Belum ada bahan belajar yang tersedia." : "No learning materials available yet."}
          </p>
        </div>
      ) : (
        <ol className="mb-8 overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          {materials.map((material, i) => (
            <li
              key={material.id}
              className={i > 0 ? "border-t border-border" : undefined}
            >
              <Link
                href={`/journeys/${slug}/materials/${material.slug ?? material.id}`}
                className="flex items-center gap-4 p-4 transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
              >
                <span
                  aria-hidden="true"
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${
                    material.status === "completed"
                      ? "border-success bg-success/10 text-success"
                      : "border-primary bg-primary/10 text-primary"
                  }`}
                >
                  {material.status === "completed" ? "✓" : String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-fg">{tx(material.title, locale)}</p>
                  {material.summary && (
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-text-subtle">
                      {tx(material.summary, locale)}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-text-subtle">
                    {material.estimatedMinutes} {isId ? "menit baca" : "min read"}
                    {!material.isRequired && (isId ? " · Opsional" : " · Optional")}
                  </p>
                </div>
                {statusBadge(material.status)}
              </Link>
            </li>
          ))}
        </ol>
      )}

      {/* Next stage teaser: practice stays locked until required materials are done. */}
      <section aria-labelledby="next-stage-title" className="rounded-xl border border-border bg-surface p-5 shadow-sm">
        <h2 id="next-stage-title" className="flex items-center gap-2 font-heading text-base font-semibold text-fg">
          {practiceUnlocked ? "●" : "🔒"} {isId ? "Latihan" : "Practice"}
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          {practiceUnlocked
            ? isId
              ? "Semua bahan belajar wajib selesai. Latihan sudah terbuka!"
              : "All required materials complete. Practice is unlocked!"
            : isId
              ? `Selesaikan seluruh bahan belajar wajib (${requiredCount} materi) untuk membuka latihan.`
              : `Complete all required materials (${requiredCount}) to unlock practice.`}
        </p>
        {practiceUnlocked && nextMaterial && (
          <p className="mt-1 text-xs text-text-subtle">
            {isId ? "Materi terakhir dibuka:" : "Last opened material:"} {tx(nextMaterial.title, locale)}
          </p>
        )}
      </section>
    </div>
  );
}
