import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { serverFetch, getAuthToken } from "@/services/server";
import { contentApi } from "@/services/content";
import { getLocale } from "@/services/locale";
import { labelDifficulty } from "@/lib/labels";
import { tx } from "@/lib/content-id";
import { journeyPercent } from "@/features/dashboard/journey-stages";
import type { Journey, LearnerProgress, User } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Perjalanan Saya" };

export default async function MyLearningPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");

  const progress = await serverFetch<{ data: LearnerProgress }>(`/me/progress`).catch(
    () => null
  );
  if (!progress) {
    const me = await serverFetch<{ data: User }>(`/auth/me`).catch(() => null);
    if (!me) redirect("/login");
    return (
      <div className="w-full">
        <DashboardHeader
          title={isId ? "Perjalanan Saya" : "My Learning"}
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
            <Link href="/my-learning">
              <Button size="sm">{isId ? "Muat ulang" : "Reload"}</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  let catalog: Journey[] = [];
  try {
    catalog = await contentApi.journeys();
  } catch {
    catalog = [];
  }

  const journeyProgress = progress.data.journeys;
  const inProgress = journeyProgress.filter((p) => p.status === "in_progress");
  const completed = journeyProgress.filter((p) => p.status === "completed");

  const rows = (list: typeof journeyProgress) =>
    list
      .map((p) => ({ p, journey: catalog.find((j) => j.id === p.journeyId) }))
      .filter((r): r is { p: typeof journeyProgress[number]; journey: Journey } => !!r.journey);

  const inProgressRows = rows(inProgress);
  const completedRows = rows(completed);

  return (
    <div className="flex w-full flex-1 flex-col">
      <DashboardHeader
        title={isId ? "Perjalanan Saya" : "My Learning"}
        subtitle={
          isId
            ? "Semua perjalanan yang sedang dan sudah kamu ikuti."
            : "Journeys you are currently taking and have completed."
        }
      />

      {/* In progress. */}
      <section aria-labelledby="in-progress-title" className="mb-10 flex flex-1 flex-col">
        <h2 id="in-progress-title" className="mb-4 font-heading text-lg font-semibold text-fg">
          {isId ? "Sedang Dipelajari" : "In progress"}
          <span className="ml-2 text-sm font-normal text-text-muted">
            ({inProgressRows.length})
          </span>
        </h2>
        {inProgressRows.length === 0 ? (
          <EmptyState
            className="flex-1 rounded-xl border border-border bg-surface"
            title={isId ? "Belum ada perjalanan aktif" : "No active journeys"}
            description={
              isId
                ? "Mulai salah satu perjalanan untuk melihat progresnya di sini."
                : "Start a journey and its progress will appear here."
            }
            action={
              <Link href="/explore">
                <Button size="sm">{isId ? "Jelajahi budaya" : "Explore cultures"}</Button>
              </Link>
            }
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {inProgressRows.map(({ p, journey }) => (
              <li
                key={p.journeyId}
                className="flex flex-col rounded-xl border border-border bg-surface p-5"
              >
                {journey.country && (
                  <p className="text-xs text-text-subtle">
                    {journey.country.flagEmoji} {tx(journey.country.name, locale)}
                  </p>
                )}
                <Link
                  href={`/journeys/${journey.slug}`}
                  className="mt-1 font-heading text-base font-semibold text-fg hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {tx(journey.title, locale)}
                </Link>
                <div className="mt-3">
                  <Progress
                    value={journeyPercent(p)}
                    max={100}
                    label={
                      isId
                        ? `${journeyPercent(p)}% pelajaran selesai · ${labelDifficulty(journey.difficulty, locale)}`
                        : `${journeyPercent(p)}% lessons complete · ${labelDifficulty(journey.difficulty, locale)}`
                    }
                  />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <Badge variant="primary">
                    {isId ? "Sedang berjalan" : "In progress"}
                  </Badge>
                  <Link
                    href={`/journeys/${journey.slug}`}
                    className="text-sm font-medium text-primary hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {isId ? "Lanjutkan" : "Continue"}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Completed. */}
      <section aria-labelledby="completed-title" className="flex flex-1 flex-col">
        <h2 id="completed-title" className="mb-4 font-heading text-lg font-semibold text-fg">
          {isId ? "Selesai" : "Completed"}
          <span className="ml-2 text-sm font-normal text-text-muted">
            ({completedRows.length})
          </span>
        </h2>
        {completedRows.length === 0 ? (
          <EmptyState
            className="flex-1 rounded-xl border border-border bg-surface"
            title={isId ? "Belum ada perjalanan selesai" : "Nothing completed yet"}
            description={
              isId
                ? "Perjalanan yang kamu selesaikan akan muncul di sini."
                : "Journeys you finish will appear here."
            }
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {completedRows.map(({ journey }) => (
              <li
                key={journey.id}
                className="flex flex-col rounded-xl border border-lime/40 bg-surface p-5"
              >
                {journey.country && (
                  <p className="text-xs text-text-subtle">
                    {journey.country.flagEmoji} {tx(journey.country.name, locale)}
                  </p>
                )}
                <Link
                  href={`/journeys/${journey.slug}`}
                  className="mt-1 font-heading text-base font-semibold text-fg hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {tx(journey.title, locale)}
                </Link>
                <div className="mt-4 flex items-center justify-between">
                  <Badge variant="success">{isId ? "Selesai" : "Completed"}</Badge>
                  <Link
                    href={`/journeys/${journey.slug}`}
                    className="text-sm font-medium text-text-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {isId ? "Ulangi" : "Review"}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
