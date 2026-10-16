import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { ArrowRightIcon } from "@/components/ui/icons";
import { contentApi } from "@/services/content";
import { serverFetch, getAuthToken } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import type { Country, Journey, LearnerProgress } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Jelajah Budaya" };

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");
  const { q = "", status = "all" } = await searchParams;
  const query = q.trim().toLowerCase();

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

  const countryState = (country: Country): "completed" | "in_progress" | "not_started" => {
    const list = journeys.filter((j) => j.countryId === country.id);
    if (list.length > 0 && list.every((j) => completedIds.has(j.id))) return "completed";
    if (list.some((j) => completedIds.has(j.id) || startedIds.has(j.id))) return "in_progress";
    return "not_started";
  };

  const visibleCountries = countries.filter((country) => {
    if (query) {
      const haystack = `${country.name} ${tx(country.name, locale)} ${country.introduction} ${tx(country.introduction, locale)}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (status !== "all" && countryState(country) !== status) return false;
    return true;
  });

  const statusTabs = [
    { key: "all", id: "Semua", en: "All" },
    { key: "in_progress", id: "Diproses", en: "In progress" },
    { key: "not_started", id: "Belum dimulai", en: "Not started" },
    { key: "completed", id: "Selesai", en: "Completed" },
  ];

  return (
    <div className="w-full">
      <DashboardHeader
        title={isId ? "Jelajahi Budaya" : "Explore Cultures"}
        subtitle={
          isId
            ? "Temukan budaya dan perjalanan yang ingin kamu pelajari."
            : "Find the cultures and journeys you want to learn."
        }
      />

      {/* Search + status filter (server-rendered via query params). */}
      {!loadError && countries.length > 0 && (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <form action="/explore" method="get" role="search" className="flex flex-1 gap-2">
            <input type="hidden" name="status" value={status} />
            <label htmlFor="explore-q" className="sr-only">
              {isId ? "Cari budaya" : "Search cultures"}
            </label>
            <input
              id="explore-q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder={isId ? "Cari budaya…" : "Search cultures…"}
              className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-fg placeholder:text-text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <button
              type="submit"
              className="h-10 shrink-0 rounded-md bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {isId ? "Cari" : "Search"}
            </button>
          </form>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={isId ? "Filter status" : "Status filter"}>
            {statusTabs.map((tab) => {
              const active = status === tab.key;
              const href = `/explore?${new URLSearchParams({
                ...(query ? { q: query } : {}),
                ...(tab.key !== "all" ? { status: tab.key } : {}),
              }).toString()}`;
              return (
                <Link
                  key={tab.key}
                  href={href}
                  aria-current={active ? "true" : undefined}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    active
                      ? "bg-primary text-white"
                      : "border border-border bg-surface text-text-muted hover:text-fg"
                  }`}
                >
                  {isId ? tab.id : tab.en}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {loadError ? (
        <div
          role="alert"
          className="rounded-xl border border-border bg-surface p-6 text-sm text-text-muted"
        >
          {isId
            ? "Budaya belum dapat dimuat. Pastikan layanan backend aktif, lalu muat ulang halaman ini."
            : "Cultures could not be loaded. Make sure the backend is running, then refresh."}
        </div>
      ) : visibleCountries.length === 0 ? (
        query || status !== "all" ? (
          <EmptyState
            title={isId ? "Tidak ada hasil" : "No results"}
            description={
              isId
                ? "Coba kata kunci atau filter status yang berbeda."
                : "Try a different keyword or status filter."
            }
            action={
              <Link href="/explore" className="text-sm font-medium text-primary hover:text-primary-dark">
                {isId ? "Atur ulang filter" : "Reset filters"}
              </Link>
            }
          />
        ) : (
          <EmptyState
            title={isId ? "Belum ada budaya" : "No cultures yet"}
            description={
              isId
                ? "Budaya yang dipublikasikan akan muncul di sini."
                : "Published cultures will appear here."
            }
          />
        )
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {visibleCountries.map((country) => {
            const countryJourneys = journeys.filter((j) => j.countryId === country.id);
            const total = countryJourneys.length;
            const completed = countryJourneys.filter((j) => completedIds.has(j.id)).length;
            const started = countryJourneys.filter((j) => startedIds.has(j.id)).length;
            const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
            const state =
              percent > 0 ? "in_progress" : started > 0 ? "in_progress" : "not_started";
            const intro = tx(country.introduction, locale);
            const description =
              intro.length > 120 ? `${intro.slice(0, 120).trim()}…` : intro;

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
                    {tx(country.name, locale)}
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
                            ? `Progres ${percent}%`
                            : `${percent}% complete`
                        }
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
                    {isId ? `Jelajahi ${tx(country.name, locale)}` : `Explore ${country.name}`}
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
