import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ExploreSearch } from "@/features/explore/explore-search";
import { CountryCard } from "@/features/explore/country-card";
import { ExplorerMap } from "@/features/explore/explorer-map";
import type { CountryCardState } from "@/features/explore/explore-state";
import { LayoutGridIcon, MapIcon } from "@/components/ui/icons";
import { contentApi } from "@/services/content";
import { serverFetch, getAuthToken } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import type { Country, Journey, LearnerProgress } from "@/types";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Jelajah Budaya" : "Explore Cultures" };
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; view?: string }>;
}) {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");
  const { q = "", status = "all", view: viewParam } = await searchParams;
  const query = q.trim().toLowerCase();
  const view: "cards" | "map" = viewParam === "map" ? "map" : "cards";
  const trimmedQuery = q.trim();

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
      .filter((p) => p.status === "in_progress" || p.status === "paused")
      .map((p) => p.journeyId)
  );

  // Catalog-wide ratio shown once at the top. Country cards keep their own
  // per-country progress, so a completed single-journey country never looks
  // like the whole catalog is finished.
  const catalogCountryIds = new Set(countries.map((country) => country.id));
  const catalogJourneys = journeys.filter((journey) =>
    catalogCountryIds.has(journey.countryId)
  );
  const catalogTotal = catalogJourneys.length;
  const catalogCompleted = catalogJourneys.filter((journey) =>
    completedIds.has(journey.id)
  ).length;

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
    const state = countryState(country);
    // Finished cultures leave the default jelajah so starting a new journey
    // only shows fresh options; they stay reachable through the "Selesai" tab.
    if (status === "all" && state === "completed") return false;
    if (status !== "all" && state !== status) return false;
    return true;
  });

  const statusTabs = [
    { key: "all", id: "Tersedia", en: "Available" },
    { key: "in_progress", id: "Diproses", en: "In progress" },
    { key: "not_started", id: "Belum dimulai", en: "Not started" },
    { key: "completed", id: "Selesai", en: "Completed" },
  ];

  // The default tab intentionally hides finished cultures, so it needs its own
  // empty state instead of claiming the catalogue is empty.
  const completedCount = countries.filter((country) => countryState(country) === "completed").length;
  const hiddenByCompletion =
    !query && status === "all" && visibleCountries.length === 0 && completedCount > 0;

  const viewTabs = [
    { key: "cards" as const, id: "Kartu", en: "Cards", Icon: LayoutGridIcon },
    { key: "map" as const, id: "Peta", en: "Map", Icon: MapIcon },
  ];

  /** Keeps the live search and status filter when switching layout. */
  const viewHref = (next: "cards" | "map") =>
    `/explore?${new URLSearchParams({
      ...(trimmedQuery ? { q: trimmedQuery } : {}),
      ...(status !== "all" ? { status } : {}),
      view: next,
    }).toString()}`;

  const visibleItems: CountryCardState[] = visibleCountries.map((country) => {
    const countryJourneys = journeys.filter((j) => j.countryId === country.id);
    const total = countryJourneys.length;
    const completed = countryJourneys.filter((j) => completedIds.has(j.id)).length;

    return {
      country,
      total,
      completed,
      percent: total === 0 ? 0 : Math.round((completed / total) * 100),
      state: countryState(country),
    };
  });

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

      {!loadError && catalogTotal > 0 && (
        <p className="mb-4 text-xs font-medium text-text-muted">
          {isId
            ? `${catalogCompleted} dari ${catalogTotal} perjalanan budaya selesai`
            : `${catalogCompleted} of ${catalogTotal} culture journeys complete`}
        </p>
      )}

      {/* Live search (debounced text-changed) + status filter links. */}
      {!loadError && countries.length > 0 && (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <ExploreSearch initialQuery={q} isId={isId} />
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
                      ? "bg-primary text-primary-ink"
                      : "border border-border bg-surface text-text-muted hover:text-fg"
                  }`}
                >
                  {isId ? tab.id : tab.en}
                </Link>
              );
            })}
          </div>

          {/* Layout switch: the grid stays the default, the map is optional. */}
          <div
            className="flex flex-wrap gap-1.5 sm:ml-auto"
            role="group"
            aria-label={isId ? "Tampilan daftar budaya" : "Culture layout"}
          >
            {viewTabs.map((tab) => {
              const active = view === tab.key;
              const { Icon } = tab;
              return (
                <Link
                  key={tab.key}
                  href={viewHref(tab.key)}
                  aria-current={active ? "true" : undefined}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    active
                      ? "border border-primary/40 bg-primary/10 text-primary"
                      : "border border-border bg-surface text-text-muted hover:text-fg"
                  }`}
                >
                  <Icon aria-hidden="true" className="h-3.5 w-3.5" />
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
          className="surface-paper rounded-lg p-6 text-sm text-text-muted"
        >
          {isId
            ? "Budaya belum dapat dimuat. Pastikan layanan backend aktif, lalu muat ulang halaman ini."
            : "Cultures could not be loaded. Make sure the backend is running, then refresh."}
        </div>
      ) : visibleCountries.length === 0 ? (
        hiddenByCompletion ? (
          <EmptyState
            title={isId ? "Semua budaya sudah selesai" : "Every culture is complete"}
            description={
              isId
                ? "Budaya yang sudah kamu tuntaskan tidak ditampilkan di sini agar kamu fokus ke pilihan baru. Lihat kembali di tab Selesai."
                : "Cultures you have finished are hidden here so you can focus on new ones. Review them in the Completed tab."
            }
            action={
              <Link
                href="/explore?status=completed"
                className="text-sm font-medium text-primary hover:text-primary-dark"
              >
                {isId ? "Lihat budaya selesai" : "View completed cultures"}
              </Link>
            }
          />
        ) : query || status !== "all" ? (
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
      ) : view === "map" ? (
        <ExplorerMap items={visibleItems} isId={isId} locale={locale} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {visibleItems.map((item) => (
            <CountryCard key={item.country.id} item={item} isId={isId} locale={locale} index={visibleItems.indexOf(item)} />
          ))}
        </ul>
      )}

      <p className="mt-8 text-center text-xs text-text-subtle">
        <Link href="/passport" className="hover:text-primary">
          {isId ? "Lihat semua progres di Jejak Budaya" : "See all progress in Culture Passport"}
        </Link>
      </p>
    </div>
  );
}
