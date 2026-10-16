import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { ArrowRightIcon } from "@/components/ui/icons";
import { contentApi } from "@/services/content";
import { serverFetch, getAuthToken } from "@/services/server";
import { getLocale } from "@/services/locale";
import type { Country, Journey, LearnerProgress } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Jelajah Budaya" };

export default async function ExplorePage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");

  let countries: Country[] = [];
  let journeys: Journey[] = [];
  let loadError = false;
  try {
    [countries, journeys] = await Promise.all([
      contentApi.countries(true),
      contentApi.journeys(),
    ]);
  } catch {
    loadError = true;
  }

  const progress = await serverFetch<{ data: LearnerProgress }>(`/me/progress`).catch(
    () => null
  );
  const journeyProgress = progress?.data.journeys ?? [];
  const completedIds = new Set(
    journeyProgress.filter((p) => p.status === "completed").map((p) => p.journeyId)
  );
  const startedIds = new Set(
    journeyProgress
      .filter((p) => p.status === "in_progress")
      .map((p) => p.journeyId)
  );

  return (
    <div className="w-full">
      <DashboardHeader
        eyebrow={isId ? "Jelajah" : "Explore"}
        title={isId ? "Jelajahi Budaya" : "Explore Cultures"}
        subtitle={
          isId
            ? "Temukan budaya dan Journey yang ingin kamu pelajari."
            : "Find the cultures and journeys you want to learn."
        }
      />

      {loadError ? (
        <div
          role="alert"
          className="rounded-xl border border-border bg-surface p-6 text-sm text-text-muted"
        >
          {isId
            ? "Budaya belum dapat dimuat. Pastikan layanan backend aktif, lalu muat ulang halaman ini."
            : "Cultures could not be loaded. Make sure the backend is running, then refresh."}
        </div>
      ) : countries.length === 0 ? (
        <EmptyState
          title={isId ? "Belum ada budaya" : "No cultures yet"}
          description={
            isId
              ? "Budaya yang dipublikasikan akan muncul di sini."
              : "Published cultures will appear here."
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {countries.map((country) => {
            const countryJourneys = journeys.filter((j) => j.countryId === country.id);
            const total = countryJourneys.length;
            const completed = countryJourneys.filter((j) => completedIds.has(j.id)).length;
            const started = countryJourneys.filter((j) => startedIds.has(j.id)).length;
            const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
            const state =
              percent > 0 ? "in_progress" : started > 0 ? "in_progress" : "not_started";
            const description =
              country.introduction.length > 120
                ? `${country.introduction.slice(0, 120).trim()}…`
                : country.introduction;

            return (
              <li
                key={country.id}
                className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-primary/40"
              >
                {/* Small colored identity accent. */}
                <div
                  className="flex h-14 items-end justify-between bg-surface-alt px-5 pb-2"
                  aria-hidden="true"
                >
                  <span className="text-3xl">{country.flagEmoji}</span>
                  <span className="text-xs font-medium text-text-subtle">
                    {total} {isId ? "perjalanan" : total === 1 ? "Journey" : "Journeys"}
                    {completed > 0 && ` · ${completed} ${isId ? "selesai" : "done"}`}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-heading text-lg font-semibold text-fg">
                    {country.name}
                  </h2>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-text-muted">
                    {description}
                  </p>

                  {percent > 0 ? (
                    <div className="mt-4">
                      <Progress
                        value={percent}
                        max={100}
                        label={
                          isId
                            ? `Progress ${percent}%`
                            : `${percent}% complete`
                        }
                        indicatorClassName="bg-lavender"
                      />
                    </div>
                  ) : (
                    <p className="mt-4 text-xs text-text-subtle">
                      {state === "in_progress"
                        ? isId
                          ? "Sudah dimulai"
                          : "Started"
                        : isId
                          ? "Belum dijelajahi"
                          : "Not explored yet"}
                    </p>
                  )}

                  <Link
                    href={`/explore/${country.slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-primary transition-transform hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {isId ? `Jelajahi ${country.name}` : `Explore ${country.name}`}
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-8 text-center text-xs text-text-subtle">
        <Link href="/passport" className="hover:text-primary">
          {isId ? "Lihat semua progres di Jejak Budaya →" : "See all progress in Culture Passport →"}
        </Link>
      </p>
    </div>
  );
}
