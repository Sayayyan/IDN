import { redirect } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { serverFetch, getAuthToken } from "@/services/server";
import { contentApi } from "@/services/content";
import { getLocale } from "@/services/locale";
import type { LearnerProgress, Journey } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Cultural Progress" };

export default async function CulturalProgressPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");

  const progress = await serverFetch<{ data: LearnerProgress }>(`/me/progress`).catch(
    () => null
  );

  if (!progress) redirect("/login");

  const { summary, levelProgress, journeys } = progress.data;

  let catalog: Journey[] = [];
  try {
    catalog = await contentApi.journeys();
  } catch {
    catalog = [];
  }

  const hasActivity = journeys.length > 0;
  const statusLabels: Record<string, { id: string; en: string }> = {
    not_started: { id: "Belum dimulai", en: "Not started" },
    in_progress: { id: "Sedang berjalan", en: "In progress" },
    completed: { id: "Selesai", en: "Completed" },
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] w-full flex-col">
      <header className="mb-8 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">
          {isId ? "Jejak Budaya" : "Cultural Progress"}
        </p>
        <h1 className="mt-1 font-heading text-3xl font-semibold text-fg">
          {isId ? "Perjalanan Budaya Anda" : "Your Cultural Journey"}
        </h1>
        <p className="mt-2 text-sm text-text-muted">
          {isId
            ? "Lihat budaya yang telah Anda jelajahi, perjalanan yang diselesaikan, dan awareness yang berkembang."
            : "See the cultures you have explored, journeys completed, and awareness you have developed."}
        </p>
      </header>

      <section className="mb-10 grid gap-4 sm:grid-cols-4">
        <div className="border-l-2 border-primary/40 pl-4">
          <p className="text-xs uppercase text-text-subtle">{isId ? "Budaya" : "Cultures"}</p>
          <p className="font-heading text-2xl font-semibold text-fg">{summary.culturesExplored}</p>
        </div>
        <div className="border-l-2 border-primary/40 pl-4">
          <p className="text-xs uppercase text-text-subtle">{isId ? "Perjalanan" : "Journeys"}</p>
          <p className="font-heading text-2xl font-semibold text-fg">{summary.journeysCompleted}</p>
        </div>
        <div className="border-l-2 border-primary/40 pl-4">
          <p className="text-xs uppercase text-text-subtle">{isId ? "Pelajaran" : "Lessons"}</p>
          <p className="font-heading text-2xl font-semibold text-fg">{summary.lessonsCompleted}</p>
        </div>
        <div className="border-l-2 border-accent pl-4">
          <p className="text-xs uppercase text-text-subtle">Total XP</p>
          <p className="font-heading text-2xl font-semibold text-fg">{summary.totalXp}</p>
        </div>
      </section>

      <section aria-labelledby="level-title" className="mb-10">
        <h2 id="level-title" className="mb-3 font-heading text-lg font-semibold text-fg">
          {isId ? `Level ${levelProgress.level}` : `Level ${levelProgress.level}`}
        </h2>
        <Progress
          value={levelProgress.current}
          max={levelProgress.required}
          label={
            isId
              ? `${levelProgress.current} / ${levelProgress.required} XP menuju level berikutnya`
              : `${levelProgress.current} / ${levelProgress.required} XP to next level`
          }
        />
      </section>

      {!hasActivity ? (
        <EmptyState
          className="flex-1 rounded-md border border-border bg-surface"
          title={isId ? "Belum ada pencapaian budaya" : "No cultural milestones yet"}
          description={
            isId
              ? "Selesaikan perjalanan budaya untuk mencatat pencapaian pertama Anda."
              : "Complete a cultural journey to record your first milestone."
          }
          action={
            <Link href="/explore">
              <Button size="sm">{isId ? "Mulai menjelajah" : "Start exploring"}</Button>
            </Link>
          }
        />
      ) : (
        <section aria-labelledby="journey-list-title" className="flex-1">
          <h2 id="journey-list-title" className="mb-4 font-heading text-lg font-semibold text-fg">
            {isId ? "Perjalanan Anda" : "Your journeys"}
          </h2>
          <ol className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {journeys.map((p) => {
              const journey = catalog.find((j) => j.id === p.journeyId);
              const label = statusLabels[p.status] ?? statusLabels.not_started;
              return (
                <li key={p.journeyId} className="flex items-center gap-4 p-4">
                  <div className="flex-1">
                    {journey ? (
                      <Link
                        href={`/journeys/${journey.slug}`}
                        className="rounded-sm font-medium text-fg hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        {journey.title}
                      </Link>
                    ) : (
                      <span className="font-medium text-fg">
                        {isId ? "Perjalanan" : "Journey"} #{p.journeyId}
                      </span>
                    )}
                    {journey?.country && (
                      <p className="text-xs text-text-subtle">
                        {journey.country.flagEmoji} {journey.country.name}
                      </p>
                    )}
                  </div>
                  <Badge variant={p.status === "completed" ? "success" : "primary"}>
                    {label[locale]}
                  </Badge>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}
