import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { CompletePracticeButton } from "@/features/journey/complete-practice-button";
import { PracticePlayer } from "@/features/journey/practice-player";
import { contentApi } from "@/services/content";
import { getAuthToken, serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import type { ApiResponse, JourneyPractice } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const locale = await getLocale();

  try {
    const journey = await contentApi.journey(slug);
    return {
      title: `${tx(journey.title, locale)} — ${locale === "id" ? "Latihan" : "Practice"}`,
    };
  } catch {
    return { title: locale === "id" ? "Latihan" : "Practice" };
  }
}

/**
 * Latihan (Practice) stage. The player is driven entirely by the backend:
 * exercises come from the database, grading/XP/stage completion come from
 * the server, and the correct arrangement is never sent before an answer.
 *
 * The stage uses the full content area: the exercise column plus a real side
 * rail. Short states (locked, error, empty) are centred in the same area so
 * no page leaves a large empty block.
 */
export default async function PracticePage({ params }: PageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();

  if (!token) {
    redirect(`/login?redirect=${encodeURIComponent(`/journeys/${slug}/practice`)}`);
  }

  // A missing journey is a real 404; a failed practice payload is an error
  // state the learner can retry without being logged out.
  const journey = await contentApi.journey(slug).catch(() => null);
  if (!journey) notFound();

  const response = await serverFetch<ApiResponse<JourneyPractice>>(`/journeys/${slug}/practice`).catch(() => null);
  const practice = response?.data ?? null;

  // Short states share one centred frame: the message stays readable and the
  // viewport is used deliberately instead of trailing off into dead space.
  const frame = (children: ReactNode) => (
    <div className="flex flex-1 items-center justify-center">
      <div className="w-full max-w-lg">{children}</div>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-4 py-8 sm:px-6 sm:py-10">
      {practice === null ? (
        frame(
          <section className="surface-paper rounded-lg p-6 text-center">
            <h1 className="font-heading text-lg font-semibold text-fg">
              {isId ? "Kami belum bisa memuat Latihan. Coba lagi." : "We could not load the Practice. Please try again."}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
              {isId
                ? "Koneksi ke server mungkin terganggu. Kamu masih masuk. Coba muat ulang halaman ini."
                : "The connection to the server may have been interrupted. You are still signed in — try loading this page again."}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link
                href={`/journeys/${slug}/practice`}
                className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-ink hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                {isId ? "Coba Lagi" : "Try again"}
              </Link>
              <Link
                href={`/journeys/${slug}`}
                className="inline-flex h-10 items-center rounded-md border border-border px-4 text-sm font-medium text-fg hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                {isId ? "Kembali ke Journey" : "Back to Journey"}
              </Link>
            </div>
          </section>
        )
      ) : practice.stages.stages.practice.status === "locked" ? (
        frame(
          <section className="surface-paper rounded-lg p-6 text-center">
            <p aria-hidden="true" className="text-2xl">
              🔒
            </p>
            <h1 className="mt-2 font-heading text-lg font-semibold text-fg">
              {isId ? "Latihan Belum Terbuka" : "Practice Not Open Yet"}
            </h1>
            <p className="mx-auto mt-1 max-w-md text-sm text-text-muted">
              {isId
                ? "Selesaikan semua bahan belajar wajib untuk membuka latihan."
                : "Complete all required learning materials to unlock practice."}
            </p>
            <div className="mt-4">
              <Link
                href={`/journeys/${slug}/materials`}
                className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-ink hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                {isId ? "Lanjutkan Bahan Belajar" : "Continue Learning Materials"}
              </Link>
            </div>
          </section>
        )
      ) : practice.items.length === 0 ? (
        <div className="flex flex-1 flex-col justify-center gap-4">
          <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mx-auto w-full max-w-lg text-sm text-text-muted">
            <Link
              href={`/journeys/${slug}`}
              className="rounded-sm hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {isId ? "Kembali ke perjalanan" : "Back to journey"}
            </Link>
          </nav>
          <div className="mx-auto w-full max-w-lg rounded-lg border border-dashed border-border bg-surface p-6 text-center">
            <h1 className="font-heading text-lg font-semibold text-fg">
              {isId ? "Latihan belum tersedia" : "Practice is not available yet"}
            </h1>
            <p className="mx-auto mt-1 max-w-md text-sm text-text-muted">
              {isId
                ? "Perjalanan ini belum memiliki latihan penyusun kata. Kamu tetap dapat menandai tahap ini selesai untuk melanjutkan."
                : "This journey does not have any word builder exercises yet. You can still mark this stage complete to continue."}
            </p>
          </div>
          <div className="mx-auto flex w-full max-w-lg flex-col gap-3 surface-paper rounded-lg p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-text-muted">
              {isId
                ? "Sudah selesai membaca bahan belajar? Tandai selesai untuk membuka Simulasi Budaya."
                : "Finished the learning materials? Mark them complete to unlock the Culture Simulation."}
            </p>
            <CompletePracticeButton journeyId={journey.id} locked={practice.practiceCompleted} locale={locale} />
          </div>
        </div>
      ) : (
        <PracticePlayer practice={practice} locale={locale} />
      )}
    </div>
  );
}
