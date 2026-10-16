import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { XpTrendChart } from "@/features/admin/xp-trend-chart";
import type {
  AdminAnalyticsOverview,
  AnalyticsTopJourney,
  AnalyticsXpPoint,
  ApiResponse,
} from "@/types";

export default async function AdminAnalyticsPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const [overview, xpTrend, topJourneys] = await Promise.all([
    serverFetch<ApiResponse<AdminAnalyticsOverview>>("/admin/analytics/overview").catch(
      () => null
    ),
    serverFetch<ApiResponse<AnalyticsXpPoint[]>>("/admin/analytics/xp-trend?days=14").catch(
      () => null
    ),
    serverFetch<ApiResponse<AnalyticsTopJourney[]>>(
      "/admin/analytics/top-journeys"
    ).catch(() => null),
  ]);

  if (!overview) {
    return (
      <div className="flex w-full flex-col">
        <AdminPageHeader
          eyebrow="CultureBridge CMS"
          title={isId ? "Analitik" : "Analytics"}
        />
        <EmptyState
          title={isId ? "Data analitik tidak tersedia" : "Analytics unavailable"}
          description={
            isId
              ? "Pastikan backend berjalan, lalu coba lagi."
              : "Make sure the backend is running, then try again."
          }
        />
      </div>
    );
  }

  const d = overview.data;

  const statCards: Array<{ label: string; value: string | number; accent?: boolean }> = [
    {
      label: isId ? "Total pengguna" : "Total users",
      value: d.users.total,
    },
    {
      label: isId ? "Pengguna baru (7 hari)" : "New users (7d)",
      value: d.users.newThisWeek,
      accent: true,
    },
    {
      label: isId ? "Pembelajar aktif" : "Active learners",
      value: d.users.activeLearners,
    },
    {
      label: isId ? "Total XP" : "Total XP",
      value: d.gamification.totalXp,
    },
    {
      label: isId ? "Perjalanan diselesaikan" : "Journeys completed",
      value: d.learning.journeysCompleted,
    },
    {
      label: isId ? "Pelajaran selesai" : "Lessons completed",
      value: d.learning.lessonsCompleted,
    },
    {
      label: isId ? "Skenario selesai" : "Scenarios completed",
      value: d.learning.scenariosCompleted,
    },
    {
      label: isId ? "Kuis lulus" : "Quizzes passed",
      value: d.learning.quizzesPassed,
    },
    {
      label: isId ? "Tingkat kelulusan kuis" : "Quiz pass rate",
      value: `${d.learning.quizPassRate}%`,
    },
    {
      label: isId ? "Pencapaian terbuka" : "Achievements unlocked",
      value: d.gamification.achievementsUnlocked,
    },
    {
      label: isId ? "Perjalanan dipublikasi" : "Published journeys",
      value: d.content.publishedJourneys,
    },
    {
      label: isId ? "Negara" : "Countries",
      value: d.content.countries,
    },
  ];

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={isId ? "Analitik" : "Analytics"}
        description={
          isId
            ? "Pantau penggunaan dan hasil pembelajaran di seluruh platform."
            : "Monitor usage and learning outcomes across the platform."
        }
      />

      <section
        aria-label={isId ? "Statistik utama" : "Key statistics"}
        className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {statCards.map((card) => (
          <div
            key={card.label}
            className={
              "rounded-md border bg-surface p-5 " +
              (card.accent ? "border-primary/30 bg-primary/5" : "border-border")
            }
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
              {card.label}
            </p>
            <p className="mt-2 font-heading text-3xl font-semibold text-fg">
              {card.value}
            </p>
          </div>
        ))}
      </section>

      <section
        aria-labelledby="xp-trend-title"
        className="mb-8 rounded-md border border-border bg-surface p-6"
      >
        <h2 id="xp-trend-title" className="font-heading text-lg font-semibold text-fg">
          {isId ? "Tren XP (14 hari terakhir)" : "XP trend (last 14 days)"}
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          {isId
            ? "Total XP yang diberikan kepada pembelajar setiap hari."
            : "Total XP awarded to learners each day."}
        </p>
        <div className="mt-4">
          <XpTrendChart points={xpTrend?.data ?? []} isId={isId} />
        </div>
      </section>

      <section
        aria-labelledby="top-journeys-title"
        className="rounded-md border border-border bg-surface p-6"
      >
        <h2
          id="top-journeys-title"
          className="font-heading text-lg font-semibold text-fg"
        >
          {isId ? "Perjalanan teratas" : "Top journeys"}
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          {isId
            ? "Perjalanan dengan jumlah penyelesaian terbanyak."
            : "Journeys ranked by completion count."}
        </p>
        <ul className="mt-4 divide-y divide-border">
          {(topJourneys?.data ?? []).length === 0 ? (
            <li className="py-3 text-sm text-text-muted">
              {isId ? "Belum ada penyelesaian." : "No completions yet."}
            </li>
          ) : (
            (topJourneys?.data ?? []).map((tj, i) => (
              <li
                key={tj.journeyId}
                className="flex items-center justify-between py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-elevated text-xs font-semibold text-text-muted">
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium text-fg">
                    {tj.journeyTitle ?? `#${tj.journeyId}`}
                  </span>
                </div>
                <span className="text-sm text-text-muted">
                  {tj.completions}{" "}
                  {isId ? "penyelesaian" : "completions"}
                </span>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
