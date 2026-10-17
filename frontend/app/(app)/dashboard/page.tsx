import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ZapIcon,
  CheckCircleIcon,
  GlobeIcon,
  AwardIcon,
  ArrowRightIcon,
  BookOpenIcon,
} from "@/components/ui/icons";
import { ContinueJourney } from "@/features/dashboard/continue-journey";
import { LearningActivityChart } from "@/features/dashboard/learning-activity-chart";
import { CountUp } from "@/components/count-up";
import { serverFetch, getAuthToken } from "@/services/server";
import { contentApi } from "@/services/content";
import { getLocale } from "@/services/locale";
import { tx, txCat } from "@/lib/content-id";
import type {
  User,
  Journey,
  LearnerProgress,
  Country,
  Achievement,
  AnalyticsXpPoint,
} from "@/types";
import type { Locale } from "@/lib/locale";

export const dynamic = "force-dynamic";

interface AchievementsResponse {
  data: Achievement[];
  meta: { total: number; unlocked: number };
}

export default async function DashboardPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");

  const me = await serverFetch<{ data: User }>(`/auth/me`);
  if (!me) redirect("/login");
  const user = me.data;
  if (!user.profile?.onboardingCompleted) redirect("/onboarding");

  // Fetch everything in parallel; each widget degrades independently on error.
  const [progress, journeysRes, countriesRes, activityRes, achievementsRes] =
    await Promise.all([
      serverFetch<{ data: LearnerProgress }>(`/me/progress`).catch(() => null),
      contentApi.journeys().catch(() => [] as Journey[]),
      contentApi.countries().catch(() => [] as Country[]),
      serverFetch<{ data: AnalyticsXpPoint[] }>(`/me/activity?days=7`).catch(() => null),
      serverFetch<AchievementsResponse>(`/me/achievements`).catch(() => null),
    ]);

  const journeys = journeysRes;
  const countries = countriesRes;
  const progressData = progress?.data;
  const summary = progressData?.summary;
  const journeyProgress = progressData?.journeys ?? [];

  const hasAnyProgress = journeyProgress.length > 0;

  // --- Continue Learning: most recently active in-progress journey. ---
  const activeRows = journeyProgress
    .filter((p) => p.status === "in_progress")
    .map((p) => ({ p, journey: journeys.find((j) => j.id === p.journeyId) }))
    .filter((r): r is { p: (typeof journeyProgress)[number]; journey: Journey } => !!r.journey)
    .sort((a, b) =>
      new Date(b.p.lastActivityAt ?? b.p.startedAt ?? 0).getTime() -
      new Date(a.p.lastActivityAt ?? a.p.startedAt ?? 0).getTime()
    );
  const primary = activeRows[0]?.journey ?? null;
  const primaryProgress = activeRows[0]?.p ?? null;

  // --- Recommendations: interested cultures first, then unfinished, deterministic. ---
  const completedIds = new Set(
    journeyProgress.filter((p) => p.status === "completed").map((p) => p.journeyId)
  );
  const inProgressIds = new Set(activeRows.map((r) => r.journey.id));
  const interestIds = new Set(user.cultureInterestIds ?? []);
  const candidateJourneys = journeys.filter(
    (j) => !completedIds.has(j.id) && !inProgressIds.has(j.id)
  );
  // Deterministic: saved culture interests first, then the rest.
  const recommendations = [
    ...candidateJourneys.filter((j) => interestIds.has(j.countryId)),
    ...candidateJourneys.filter((j) => !interestIds.has(j.countryId)),
  ].slice(0, 3);

  // --- Culture progress. ---
  const cultureProgress = countries
    .map((country) => {
      const total = journeys.filter((j) => j.countryId === country.id).length;
      const completed = journeys.filter(
        (j) => j.countryId === country.id && completedIds.has(j.id)
      ).length;
      return {
        country,
        total,
        completed,
        percent: total === 0 ? 0 : Math.round((completed / total) * 100),
      };
    })
    .filter((c) => c.total > 0)
    .slice(0, 4);

  // --- Achievements. ---
  const achievements = achievementsRes?.data ?? [];
  const unlockedAchievements = achievements.filter((a) => a.unlockedAt);
  const recentAchievement = unlockedAchievements
    .slice()
    .sort(
      (a, b) =>
        new Date(b.unlockedAt!).getTime() - new Date(a.unlockedAt!).getTime()
    )[0];

  return (
    <div className="w-full">
      <DashboardHeader
        title={user.name}
        subtitle={
          isId
            ? "Lanjutkan perjalanan budayamu."
            : "Continue your cultural journey."
        }
      />

      {!progress ? (
        /* ---------- Progress service unreachable (user session is valid) ---------- */
        <section
          role="alert"
          className="rounded-lg border border-border bg-surface p-8 text-center shadow-sm"
        >
          <h2 className="font-heading text-xl font-semibold text-fg">
            {isId ? "Progres belum dapat dimuat" : "Progress couldn't be loaded"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
            {isId
              ? "Data belajarmu aman. Periksa koneksi backend, lalu muat ulang halaman ini."
              : "Your learning data is safe. Check the backend connection, then reload this page."}
          </p>
          <div className="mt-6">
            <Link href="/dashboard">
              <Button size="md">
                {isId ? "Muat ulang" : "Reload"}
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      ) : !hasAnyProgress ? (
        /* ---------- Empty state: new user ---------- */
        <>
          <section className="mb-8 rounded-lg border border-border bg-surface p-8 text-center shadow-sm sm:p-12">
            <span
              aria-hidden="true"
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary"
            >
              <GlobeIcon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-heading text-xl font-semibold text-fg sm:text-2xl">
              {isId ? "Perjalananmu dimulai di sini." : "Your journey starts here."}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
              {isId
                ? "Jelajahi budaya pertamamu dan mulai perjalanan budaya, pelajari bahasanya, pahami konteksnya, hadapi skenarionya."
                : "Explore your first culture and start a Culture Journey, learn the language, understand the context, face the scenario."}
            </p>
            <div className="mt-6">
              <Link href="/explore">
                <Button size="md">
                  {isId ? "Jelajahi Budaya" : "Explore Cultures"}
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </section>

          {recommendations.length > 0 && (
            <section aria-labelledby="starter-title">
              <h2 id="starter-title" className="mb-4 font-heading text-lg font-semibold text-fg">
                {isId ? "Perjalanan Awal yang Direkomendasikan" : "Recommended starter journeys"}
              </h2>
              <JourneyCards journeys={recommendations} isId={isId} locale={locale} />
            </section>
          )}
        </>
      ) : (
        /* ---------- Full dashboard ---------- */
        <>
          {/* 1. Continue Learning (primary). */}
          {primary && primaryProgress ? (
            <div className="mb-6">
              <ContinueJourney
                journey={primary}
                progress={primaryProgress}
                isId={isId}
                nextActionHref={
                  progressData?.nextAction?.journeySlug === primary.slug
                    ? progressData.nextAction.url
                    : null
                }
              />
            </div>
          ) : (
            <section className="mb-6 rounded-lg border border-border bg-surface p-6 shadow-sm">
              <h2 className="font-heading text-lg font-semibold text-fg">
                {isId
                  ? "Tidak ada perjalanan yang sedang berjalan."
                  : "No journeys in progress."}
              </h2>
              <Link
                href="/explore"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-dark"
              >
                {isId ? "Mulai yang baru" : "Start something new"}
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </section>
          )}

          {/* 2. Progress summary. */}
          <section
            aria-label={isId ? "Ringkasan progres" : "Progress summary"}
            className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4"
          >
            <StatCard
              label="XP"
              value={<CountUp end={summary?.totalXp ?? user.xpTotal} />}
              tone="amber"
              icon={<ZapIcon className="h-5 w-5" />}
            />
            <StatCard
              label={isId ? "Perjalanan Selesai" : "Journeys done"}
              value={<CountUp end={summary?.journeysCompleted ?? 0} />}
              tone="emerald"
              icon={<CheckCircleIcon className="h-5 w-5" />}
            />
            <StatCard
              label={isId ? "Budaya Dijelajahi" : "Cultures explored"}
              value={<CountUp end={summary?.culturesExplored ?? 0} />}
              tone="slate"
              icon={<GlobeIcon className="h-5 w-5" />}
            />
            <StatCard
              label={isId ? "Pencapaian" : "Achievements"}
              value={<CountUp end={unlockedAchievements.length} />}
              tone="amber"
              icon={<AwardIcon className="h-5 w-5" />}
            />
          </section>

          {/* 3. Culture progress + Learning activity. */}
          <div className="mb-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <section
              aria-labelledby="culture-progress-title"
              className="rounded-lg border border-border bg-surface p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h2 id="culture-progress-title" className="font-heading text-base font-semibold text-fg">
                  {isId ? "Progres Budaya" : "Culture progress"}
                </h2>
                <Link
                  href="/passport"
                  className="text-xs font-medium text-primary hover:text-primary-dark"
                >
                  {isId ? "Jejak Budaya" : "Passport"} →
                </Link>
              </div>
              <ul className="mt-4 flex flex-col gap-4">
                {cultureProgress.map(({ country, completed, total, percent }) => (
                  <li key={country.id}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-fg">
                        {country.flagEmoji} {tx(country.name, locale)}
                      </span>
                      {percent === 0 ? (
                        <Link
                          href={`/explore/${country.slug}`}
                          className="text-xs font-medium text-primary hover:text-primary-dark"
                        >
                          {isId ? "Belum dijelajahi · Mulai →" : "Not explored · Start →"}
                        </Link>
                      ) : (
                        <span className="text-xs text-text-muted tabular-nums">
                          {completed}/{total} · {percent}%
                        </span>
                      )}
                    </div>
                    <Progress value={percent} max={100} />
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="activity-title"
              className="rounded-lg border border-border bg-surface p-6 shadow-sm"
            >
              <h2 id="activity-title" className="font-heading text-base font-semibold text-fg">
                {isId ? "Aktivitas Belajar" : "Learning activity"}
              </h2>
              <p className="mt-0.5 text-xs text-text-muted">
                {isId ? "XP per hari · 7 hari terakhir" : "XP per day · last 7 days"}
              </p>
              <div className="mt-4">
                {activityRes ? (
                  <LearningActivityChart points={activityRes.data} isId={isId} />
                ) : (
                  <p className="py-8 text-center text-sm text-text-muted" role="alert">
                    {isId
                      ? "Aktivitas belum dapat dimuat."
                      : "Activity could not be loaded."}
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* 4. Recommendations. */}
          {recommendations.length > 0 && (
            <section aria-labelledby="next-title" className="mb-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 id="next-title" className="font-heading text-lg font-semibold text-fg">
                  {isId ? "Jelajahi Selanjutnya" : "Explore next"}
                </h2>
                <Link
                  href="/explore"
                  className="text-sm font-medium text-primary hover:text-primary-dark"
                >
                  {isId ? "Lihat semua" : "View all"}
                </Link>
              </div>
              <JourneyCards journeys={recommendations} isId={isId} locale={locale} />
            </section>
          )}

          {/* 5. Recent achievement + Passport preview. */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section
              aria-labelledby="recent-achievement-title"
              className="rounded-lg border border-border bg-surface p-6 shadow-sm"
            >
              <h2 id="recent-achievement-title" className="font-heading text-base font-semibold text-fg">
                {isId ? "Pencapaian Terbaru" : "Recent achievement"}
              </h2>
              {recentAchievement ? (
                <div className="mt-4">
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-lg text-accent"
                    >
                      ★
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-fg">{tx(recentAchievement.name, locale)}</p>
                      <p className="mt-0.5 text-xs text-text-muted">
                        {tx(recentAchievement.description, locale)}
                      </p>
                      <p className="mt-1.5 text-xs text-text-subtle">
                        {isId ? "Dibuka" : "Unlocked"}:{" "}
                        {new Date(recentAchievement.unlockedAt!).toLocaleDateString(
                          isId ? "id-ID" : "en-US",
                          { day: "numeric", month: "short", year: "numeric" }
                        )}{" "}
                        · +{recentAchievement.xpReward} XP
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/achievements"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-dark"
                  >
                    {isId ? "Lihat Semua Pencapaian" : "View all achievements"}
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="mt-4">
                  <p className="text-sm text-text-muted">
                    {isId ? "Belum ada pencapaian." : "No achievements yet."}
                  </p>
                  <p className="mt-1 text-xs text-text-subtle">
                    {isId
                      ? "Perjalanan pertamamu bisa menjadi awal."
                      : "Your first journey could be the start."}
                  </p>
                  <Link
                    href="/explore"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-dark"
                  >
                    {isId ? "Mulai Perjalanan" : "Start a journey"}
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </section>

            <section
              aria-labelledby="passport-preview-title"
              className="rounded-lg border border-border bg-surface p-6 shadow-sm"
            >
              <h2 id="passport-preview-title" className="font-heading text-base font-semibold text-fg">
                {isId ? "Stempel budayamu" : "Your culture stamps"}
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                {isId
                  ? `${summary?.culturesExplored ?? 0} budaya dijelajahi · ${summary?.journeysCompleted ?? 0} perjalanan selesai`
                  : `${summary?.culturesExplored ?? 0} cultures explored · ${summary?.journeysCompleted ?? 0} journeys completed`}
              </p>
              {cultureProgress.filter((c) => c.percent > 0).length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2" aria-label={isId ? "Budaya terbaru" : "Recent cultures"}>
                  {cultureProgress
                    .filter((c) => c.percent > 0)
                    .slice(0, 3)
                    .map(({ country, percent }) => (
                      <li key={country.id}>
                        <Badge variant="default">
                          {country.flagEmoji} {tx(country.name, locale)} · {percent}%
                        </Badge>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="mt-4 text-xs text-text-subtle">
                  {isId
                    ? "Stempel pertamamu menunggu di perjalanan pertama."
                    : "Your first stamp awaits on your first journey."}
                </p>
              )}
              <Link
                href="/passport"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-dark"
              >
                {isId ? "Buka Jejak Budaya" : "Open Culture Passport"}
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

/** Shared journey recommendation card row. */
function JourneyCards({ journeys, isId, locale }: { journeys: Journey[]; isId: boolean; locale: Locale }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {journeys.map((j) => (
        <li
          key={j.id}
          className="flex flex-col rounded-lg border border-border bg-surface p-5 shadow-sm transition-colors hover:border-primary/40"
        >
          {j.country && (
            <p className="text-xs text-text-subtle">
              {j.country.flagEmoji} {tx(j.country.name, locale)}
            </p>
          )}
          <h3 className="mt-1 font-heading text-base font-semibold text-fg">
            {tx(j.title, locale)}
          </h3>
          <p className="mt-1 text-xs text-text-subtle">
            {j.category?.name ? `${txCat(j.category.name, locale)} · ` : ""}
            {j.lessonCount ?? 0} {isId ? "pelajaran" : "lessons"}
          </p>
          <p className="mt-2 flex-1 text-sm text-text-muted">
            {tx(j.description, locale)}
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-text-subtle">
            <span className="flex items-center gap-1">
              <BookOpenIcon className="h-3 w-3" /> {isId ? "Bahasa" : "Language"}
            </span>
            <span aria-hidden="true">·</span>
            <span>{isId ? "Budaya" : "Culture"}</span>
            <span aria-hidden="true">·</span>
            <span>{isId ? "Skenario" : "Scenario"}</span>
          </div>
          <Link
            href={`/journeys/${j.slug}`}
            className="mt-4 inline-flex items-center gap-1.5 self-start rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {isId ? "Mulai Perjalanan" : "Start Journey"}
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
