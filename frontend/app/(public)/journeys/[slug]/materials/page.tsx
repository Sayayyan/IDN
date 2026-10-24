import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import { JourneyRail } from "@/features/journey/journey-rail";
import { MaterialList } from "@/features/journey/material-list";
import { getAuthToken, serverFetch } from "@/services/server";
import { ApiError } from "@/services/api";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import type { JourneyMaterialsIndex } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Bahan Belajar index: the journey's reading materials with the user's
 * completion state, paired with the progress/practice rail (which replaces the
 * old locked-stage teaser at the bottom of the page).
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
    const response = await serverFetch<{ data: JourneyMaterialsIndex }>(
      `/journeys/${slug}/materials`
    );
    if (!response) redirect(`/login?redirect=${encodeURIComponent(`/journeys/${slug}/materials`)}`);
    data = response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const { journey, materials, progress } = data;

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-4 py-8 sm:px-6 lg:py-10">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mb-6 text-sm text-text-muted">
        <Link
          href={`/journeys/${slug}`}
          className="hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          {journey.country.flagEmoji} {tx(journey.country.name, locale)} · {tx(journey.title, locale)}
        </Link>
      </nav>

      <div className="grid flex-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-10">
        <div className="min-w-0">
          <header className="mb-8">
            <p className="text-sm font-medium uppercase tracking-wide text-primary">
              {isId ? "Bahan Belajar" : "Learning Materials"}
            </p>
            <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
              {tx(journey.title, locale)}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
              {isId
                ? "Pelajari bahasa dan konteks budaya yang kamu perlukan sebelum masuk ke Latihan dan Simulasi Budaya."
                : "Learn the language and cultural context you need before moving on to Practice and the Culture Simulation."}
            </p>
            {materials.length > 0 && (
              <div className="mt-5 max-w-md">
                <Progress
                  value={progress.requiredMaterialsCompleted}
                  max={Math.max(1, progress.requiredMaterialsTotal)}
                  label={
                    isId
                      ? `${progress.requiredMaterialsCompleted} dari ${progress.requiredMaterialsTotal} bahan belajar wajib selesai`
                      : `${progress.requiredMaterialsCompleted} of ${progress.requiredMaterialsTotal} required learning materials complete`
                  }
                />
              </div>
            )}
          </header>

          {materials.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-surface p-8 text-center">
              <p className="text-sm text-text-muted">
                {isId ? "Belum ada bahan belajar yang tersedia." : "No learning materials available yet."}
              </p>
            </div>
          ) : (
            <MaterialList journeySlug={slug} materials={materials} locale={locale} />
          )}
        </div>

        <JourneyRail
          journeySlug={slug}
          locale={locale}
          progress={progress}
          showProgress={false}
          journey={journey}
        />
      </div>
    </div>
  );
}
