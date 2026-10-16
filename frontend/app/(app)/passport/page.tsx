import { redirect } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { CountUp } from "@/components/count-up";
import { serverFetch, getAuthToken } from "@/services/server";
import { contentApi } from "@/services/content";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import type { LearnerProgress, Journey, Country, User } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Jejak Budaya" };

export default async function PassportPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");

  // Session valid? A null user here means the token was rejected.
  const me = await serverFetch<{ data: User }>(`/auth/me`);
  if (!me) redirect("/login");

  const progress = await serverFetch<{ data: LearnerProgress }>(`/me/progress`).catch(
    () => null
  );

  if (!progress) {
    return (
      <div className="w-full">
        <DashboardHeader
          title={isId ? "Perjalanan Budaya Anda" : "Your Cultural Journey"}
        />
        <div
          role="alert"
          className="rounded-lg border border-border bg-surface p-8 text-center shadow-sm"
        >
          <p className="text-sm text-text-muted">
            {isId
              ? "Progres belum dapat dimuat. Data Anda aman, silakan muat ulang halaman ini."
              : "Progress couldn't be loaded. Your data is safe, please reload this page."}
          </p>
          <div className="mt-4">
            <Link href="/passport">
              <Button size="sm">{isId ? "Muat ulang" : "Reload"}</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { summary, levelProgress, journeys } = progress.data;

  let catalog: Journey[] = [];
  let countries: Country[] = [];
  try {
    [catalog, countries] = await Promise.all([
      contentApi.journeys(),
      contentApi.countries(),
    ]);
  } catch {
    /* catalog stays empty */
  }

  const hasActivity = journeys.length > 0;
  const statusLabels: Record<string, { id: string; en: string }> = {
    not_started: { id: "Belum dimulai", en: "Not started" },
    in_progress: { id: "Sedang berjalan", en: "In progress" },
    completed: { id: "Selesai", en: "Completed" },
  };

  // Per-culture progress: completed journeys / total published journeys.
  const cultureProgress = countries
    .map((country) => {
      const countryJourneys = catalog.filter((j) => j.countryId === country.id);
      const total = countryJourneys.length;
      const completed = countryJourneys.filter(
        (j) =>
          journeys.find(
            (p) => p.journeyId === j.id && p.status === "completed"
          )
      ).length;
      const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
      return { country, total, completed, percent };
    })
    .filter((c) => c.total > 0);

  return (
    <div className="w-full">
      <DashboardHeader
        title={isId ? "Perjalanan Budaya Anda" : "Your Cultural Journey"}
        subtitle={
          isId
            ? "Lihat budaya yang telah Anda jelajahi, perjalanan yang diselesaikan, dan awareness yang berkembang."
            : "See the cultures you have explored, journeys completed, and awareness you have developed."
        }
      />

      <section aria-label={isId ? "Ringkasan" : "Summary"} className="mb-8 grid gap-4 sm:grid-cols-4">
        <div className="border-l-2 border-primary/40 pl-4">
          <p className="text-xs uppercase text-text-subtle">{isId ? "Budaya" : "Cultures"}</p>
          <p className="font-heading text-2xl font-semibold text-fg"><CountUp end={summary.culturesExplored} /></p>
        </div>
        <div className="border-l-2 border-primary/40 pl-4">
          <p className="text-xs uppercase text-text-subtle">{isId ? "Perjalanan" : "Journeys"}</p>
          <p className="font-heading text-2xl font-semibold text-fg"><CountUp end={summary.journeysCompleted} /></p>
        </div>
        <div className="border-l-2 border-primary/40 pl-4">
          <p className="text-xs uppercase text-text-subtle">{isId ? "Pelajaran" : "Lessons"}</p>
          <p className="font-heading text-2xl font-semibold text-fg"><CountUp end={summary.lessonsCompleted} /></p>
        </div>
        <div className="border-l-2 border-primary/40 pl-4">
          <p className="text-xs uppercase text-text-subtle">Total XP</p>
          <p className="font-heading text-2xl font-semibold text-fg"><CountUp end={summary.totalXp} /></p>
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

      {/* Culture progress bars. */}
      {cultureProgress.length > 0 && (
        <section aria-labelledby="culture-progress-title" className="mb-10 rounded-xl border border-border bg-surface p-6">
          <h2 id="culture-progress-title" className="font-heading text-lg font-semibold text-fg">
            {isId ? "Progres Budaya" : "Culture progress"}
          </h2>
          <ul className="mt-4 flex flex-col gap-4">
            {cultureProgress.map(({ country, completed, total, percent }) => (
              <li key={country.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-fg">
                    {country.flagEmoji} {tx(country.name, locale)}
                  </span>
                  <span className="text-xs text-text-muted">
                    {completed}/{total} {isId ? "perjalanan" : "journeys"} · {percent}%
                  </span>
                </div>
                <Progress value={percent} max={100} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {!hasActivity ? (
        <EmptyState
          className="flex-1 rounded-xl border border-border bg-surface"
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
          <ol className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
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
                        {tx(journey.title, locale)}
                      </Link>
                    ) : (
                      <span className="font-medium text-fg">
                        {isId ? "Perjalanan" : "Journey"} #{p.journeyId}
                      </span>
                    )}
                    {journey?.country && (
                      <p className="text-xs text-text-subtle">
                        {journey.country.flagEmoji} {tx(journey.country.name, locale)}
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
