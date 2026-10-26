import { redirect } from "next/navigation";
import Link from "next/link";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { buttonLinkClasses } from "@/components/ui/button";
import { getAuthToken, serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";
import { contentApi } from "@/services/content";
import type { LearnerProgress } from "@/types";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Lanjutkan Perjalanan" : "Continue Journey" };
}

export default async function ContinuePage() {
  const token = await getAuthToken();
  if (!token) redirect("/login?redirect=/continue");
  const locale = await getLocale();
  const isId = locale === "id";
  const response = await serverFetch<{ data: LearnerProgress }>("/me/progress");
  if (!response) redirect("/login?redirect=/continue");

  const progress = response.data;

  // Prefer the journey with the most recent activity — the same row the
  // dashboard names on its "continue" card — so every "Continue Journey"
  // entry point opens the journey the learner last touched. `nextAction`
  // belongs to the active culture's path and may name a different journey,
  // so it is only the last resort when nothing is in progress or paused.
  const catalog = await contentApi.journeys();
  const latestJourney = (rows: typeof progress.journeys) =>
    rows
      .sort((a, b) =>
        new Date(b.lastActivityAt ?? b.startedAt ?? 0).getTime() -
        new Date(a.lastActivityAt ?? a.startedAt ?? 0).getTime()
      )
      .map((row) => catalog.find((journey) => journey.id === row.journeyId))
      .find((journey) => !!journey);
  const latest =
    latestJourney(progress.journeys.filter((row) => row.status === "in_progress")) ??
    latestJourney(progress.journeys.filter((row) => row.status === "paused"));
  if (latest) redirect(`/journeys/${latest.slug}`);

  if (progress.nextAction) redirect(progress.nextAction.url);

  return (
    <div className="flex w-full flex-1 flex-col">
      <DashboardHeader title={isId ? "Lanjutkan Perjalanan" : "Continue Journey"} />
      {/* Nothing to continue: the honest state, centred so the page reads as
          intentional instead of trailing off into empty space. */}
      <div className="flex flex-1 items-center justify-center">
        <section className="w-full max-w-lg surface-paper rounded-lg p-6 text-center sm:p-8">
          <p className="text-sm text-text-muted">
            {isId
              ? "Belum ada perjalanan yang dapat dilanjutkan. Pilih budaya untuk memulai perjalanan baru."
              : "No journey to continue yet. Choose a culture to start a new journey."}
          </p>
          <Link
            href="/explore"
            className={`mt-4 ${buttonLinkClasses.primary}`}
          >
            {isId ? "Jelajahi Budaya" : "Explore Cultures"}
          </Link>
        </section>
      </div>
    </div>
  );
}
