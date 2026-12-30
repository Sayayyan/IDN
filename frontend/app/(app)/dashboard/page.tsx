import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ZapIcon,
  CheckCircleIcon,
  GlobeIcon,
  AwardIcon,
} from "@/components/ui/icons";
import { ContinueJourney } from "@/features/dashboard/continue-journey";
import { RecommendedJourneys, type LearningRecommendations } from "@/features/dashboard/recommendations";
import { LearningActivityChart } from "@/features/dashboard/learning-activity-chart";
import { CountUp } from "@/components/count-up";
import { type PassportData } from "@/features/passport/types";
import { serverFetch, getAuthToken } from "@/services/server";
import { DailyExpressionCard, type DailyExpression } from "@/features/dashboard/daily-expression-card";
import { contentApi } from "@/services/content";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import { cn } from "@/lib/utils";
import { buttonLinkClasses } from "@/components/ui/button";
import type {
  User,
  Journey,
  LearnerProgress,
  Achievement,
  AnalyticsXpPoint,
} from "@/types";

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
  const [progress, journeysRes, passportRes, activityRes, achievementsRes, recommendationsRes, dailyRes] =
    await Promise.all([
      serverFetch<{ data: LearnerProgress }>(`/me/progress`).catch(() => null),
      contentApi.journeys().catch(() => [] as Journey[]),
      serverFetch<{ data: PassportData }>("/me/passport").catch(() => null),
      serverFetch<{ data: AnalyticsXpPoint[] }>(`/me/activity?days=7`).catch(() => null),
      serverFetch<AchievementsResponse>(`/me/achievements`).catch(() => null),
      serverFetch<{ data: LearningRecommendations }>("/me/recommendations").catch(() => null),
      serverFetch<{ data: DailyExpression | null }>("/expressions/daily").catch(() => null),
    ]);

  const journeys = journeysRes;
  const passport = passportRes?.data;
  const progressData = progress?.data;
  const summary = progressData?.summary;
  const journeyProgress = progressData?.journeys ?? [];

  const hasAnyProgress = journeyProgress.length > 0;
  const pausedCount = journeyProgress.filter((p) => p.status === "paused").length;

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

  const recommendations = recommendationsRes?.data;
  const cultureProgress = (passport?.countries ?? [])
    .filter((item) => item.progress.journeysTotal > 0)
    .slice(0, 4)
    .map((item) => ({
      country: item.country,
      total: item.progress.journeysTotal,
      completed: item.progress.journeysCompleted,
      percent: item.progress.percent,
      status: item.status,
    }));
  const earnedStamps = (passport?.countries ?? []).filter((item) => item.stamp !== null);

  // --- Cross-Cultural Challenge: the backend decides eligibility, so the
  // dashboard only ever shows what the passport payload already unlocked. ---
  const crossCultural = passport?.crossCultural;
  const crossAvailable = (crossCultural?.available ?? []).slice(0, 2);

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
          className="surface-paper rounded-lg p-8 text-center"
        >
          <h2 className="font-heading text-xl font-semibold text-fg">
            {isId ? "Progres belum dapat dimuat" : "Progress couldn't be loaded"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
            {isId
              ? "Data belajarmu aman. Periksa koneksimu, lalu muat ulang halaman ini."
              : "Your learning data is safe. Check your connection, then reload this page."}
          </p>
          <div className="mt-6">
            <Link href="/dashboard" className={buttonLinkClasses.primary}>
              {isId ? "Muat ulang" : "Reload"}
            </Link>
          </div>
        </section>
      ) : !hasAnyProgress ? (
        /* ---------- Empty state: new user ---------- */
        <>
          <section className="mb-8 surface-paper rounded-lg p-8 text-center sm:p-12">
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
                ? "Jelajahi budaya pertamamu, pelajari bahasanya, pahami konteksnya, lalu terapkan dalam Simulasi Budaya."
                : "Explore your first culture, learn the language, understand the context, then apply it in a Culture Simulation."}
            </p>
            <div className="mt-6">
              <Link href="/explore" className={buttonLinkClasses.primary}>
                {isId ? "Jelajahi Budaya" : "Explore Cultures"}
              </Link>
            </div>
          </section>

          {recommendations && (
            <section aria-labelledby="starter-title">
              <h2 id="starter-title" className="mb-4 font-heading text-lg font-semibold text-fg">
                {isId ? "Perjalanan Awal yang Direkomendasikan" : "Recommended starter journeys"}
              </h2>
              <RecommendedJourneys data={recommendations} locale={locale} />
            </section>
          )}

          {/* What a journey actually contains, the same four stages the
              journey page unlocks in order. Factual, not marketing filler. */}
          <section aria-labelledby="how-it-works-title" className="mt-8">
            <h2 id="how-it-works-title" className="mb-4 font-heading text-lg font-semibold text-fg">
              {isId ? "Cara setiap perjalanan bekerja" : "How every journey works"}
            </h2>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: isId ? "Bahan Belajar" : "Learning Materials",
                  body: isId
                    ? "Baca materi bahasa dan konteks budayanya."
                    : "Read the language and its cultural context.",
                },
                {
                  title: isId ? "Latihan" : "Practice",
                  body: isId
                    ? "Susun kalimat dari ekspresi yang sudah dipelajari."
                    : "Build sentences from the expressions you learned.",
                },
                {
                  title: isId ? "Simulasi Budaya" : "Culture Simulation",
                  body: isId
                    ? "Gunakan pemahamanmu dalam situasi sehari-hari."
                    : "Use your understanding in everyday situations.",
                },
                {
                  title: isId ? "Kuis Akhir" : "Final Quiz",
                  body: isId
                    ? "Periksa pemahamanmu untuk menyelesaikan perjalanan."
                    : "Check your understanding to complete the journey.",
                },
              ].map((step, i) => (
                <li key={step.title} className="surface-paper rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-[11px] font-semibold text-primary"
                    >
                      {i + 1}
                    </span>
                    <p className="font-medium text-fg">{step.title}</p>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-text-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </section>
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
              />
            </div>
          ) : (
            <section className="mb-6 surface-paper rounded-lg p-6">
              <h2 className="font-heading text-lg font-semibold text-fg">
                {isId
                  ? "Tidak ada perjalanan yang sedang berjalan."
                  : "No journeys in progress."}
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                {isId
                  ? "Kamu bisa memulai perjalanan baru, atau melanjutkan perjalanan yang pernah dihentikan."
                  : "Start a new journey, or continue one you stopped earlier."}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-dark"
                >
                  {isId ? "Mulai yang baru" : "Start something new"}
                </Link>
                {pausedCount > 0 && (
                  <Link
                    href="/my-learning?view=paused"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-fg"
                  >
                    {isId
                      ? `Lihat perjalanan yang dihentikan (${pausedCount})`
                      : `View stopped journeys (${pausedCount})`}
                  </Link>
                )}
              </div>
            </section>
          )}

          {/* 1b. Cross-Cultural Challenge: appears only once a pair is unlocked
              on the backend, so it can never tease a locked feature. */}
          {crossAvailable.length > 0 && (
            <section aria-labelledby="cross-challenge-title" className="mb-6 surface-paper rounded-lg p-6">
              <div className="flex flex-wrap items-center gap-3">
                <h2 id="cross-challenge-title" className="font-heading text-base font-semibold text-fg">
                  {isId ? "Tantangan Lintas Budaya" : "Cross-Cultural Challenge"}
                </h2>
                <Badge variant="primary">{isId ? "Baru" : "New"}</Badge>
              </div>
              <p className="mt-1 text-xs text-text-muted">
                {isId
                  ? "Tantangan baru tersedia. Latih pilihan bahasa ketika dua konteks budaya bertemu."
                  : "A new cross-cultural challenge is available. Practise language choices where two cultural contexts meet."}
              </p>
              <ul className="mt-4 flex flex-col gap-3 lg:flex-row">
                {crossAvailable.map((pair) => (
                  <li key={pair.id} className="min-w-0 flex-1 rounded-lg border border-border bg-surface p-4 dark:bg-surface-elevated">
                    <p className="text-sm font-semibold text-fg">
                      <span aria-hidden="true">{pair.countryA?.flagEmoji}</span> {tx(pair.countryA?.name, locale)}
                      <span aria-hidden="true" className="mx-2 text-text-muted">×</span>
                      <span aria-hidden="true">{pair.countryB?.flagEmoji}</span> {tx(pair.countryB?.name, locale)}
                    </p>
                    {pair.title && <p className="mt-1 font-heading text-sm text-fg">{isId ? pair.titleId?.trim() || pair.title : pair.title}</p>}
                    <div className="mt-4 flex flex-wrap items-center gap-4">
                      <Link href={`/cross-cultural/${pair.slug}`} className={cn(buttonLinkClasses.primary, "inline-flex min-h-11 px-5")}>
                        {isId ? "Mulai Tantangan" : "Start Challenge"}
                      </Link>
                      <Link href="/cross-cultural" className="inline-flex min-h-11 items-center rounded-sm text-xs font-medium text-primary hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                        {isId ? "Lihat semua tantangan" : "See all challenges"}
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 2. Progress summary, one plate, four cells: fewer boxes, same data. */}
          <section
            aria-label={isId ? "Ringkasan progres" : "Progress summary"}
            className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4"
          >
            {[
              {
                label: "XP",
                value: <CountUp end={summary?.totalXp ?? user.xpTotal} />,
                icon: <ZapIcon className="h-4 w-4" />,
              },
              {
                label: isId ? "Perjalanan budaya selesai" : "Culture journeys completed",
                value: <CountUp end={passport?.summary.culturePathsCompleted ?? 0} />,
                icon: <CheckCircleIcon className="h-4 w-4" />,
              },
              {
                label: isId ? "Budaya dijelajahi" : "Cultures explored",
                value: (
                  <CountUp
                    end={passport?.summary.culturesExplored ?? summary?.culturesExplored ?? 0}
                  />
                ),
                icon: <GlobeIcon className="h-4 w-4" />,
              },
              {
                label: isId ? "Pencapaian" : "Achievements",
                value: <CountUp end={unlockedAchievements.length} />,
                icon: <AwardIcon className="h-4 w-4" />,
              },
            ].map((metric) => (
              <div key={metric.label} className="bg-card p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="kicker leading-none">{metric.label}</p>
                  <span aria-hidden="true" className="shrink-0 text-primary/70">
                    {metric.icon}
                  </span>
                </div>
                <p className="num mt-3 text-[1.75rem] font-semibold leading-none tracking-[-0.04em] text-fg">
                  {metric.value}
                </p>
              </div>
            ))}
          </section>

          {/* 3. Culture progress + Learning activity. */}
          <div className="mb-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <section
              aria-labelledby="culture-progress-title"
              className="surface-paper rounded-lg p-6"
            >
              <div className="flex items-center justify-between">
                <h2 id="culture-progress-title" className="font-heading text-base font-semibold text-fg">
                  {isId ? "Progres Budaya" : "Culture progress"}
                </h2>
                <Link
                  href="/passport"
                  className="text-xs font-medium text-primary hover:text-primary-dark"
                >
                  {isId ? "Jejak Budaya" : "Passport"}
                </Link>
              </div>
              <ul className="mt-4 flex flex-col gap-4">
                {cultureProgress.length === 0 ? (
                  <li className="text-sm leading-relaxed text-text-muted">
                    {isId
                      ? "Progres budaya belum dapat dimuat. Buka halaman Jejak Budaya untuk melihat catatanmu."
                      : "Culture progress could not be loaded. Open your Passport to see your record."}
                  </li>
                ) : null}
                {cultureProgress.map(({ country, completed, total, percent, status }) => (
                  <li key={country.id}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-fg">
                        {country.flagEmoji} {tx(country.name, locale)}
                      </span>
                      {status === "not_started" ? (
                        <Link
                          href={`/explore/${country.slug}`}
                          className="text-xs font-medium text-primary hover:text-primary-dark"
                        >
                          {isId ? "Belum dijelajahi · Mulai" : "Not explored · Start"}
                        </Link>
                      ) : (
                        <span className="text-xs text-text-muted tabular-nums">
                          {completed}/{total} · {percent}%
                        </span>
                      )}
                    </div>
                    <Progress value={percent} max={100} aria-label={`${tx(country.name, locale)}: ${isId ? "progres budaya" : "culture progress"}`} />
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="activity-title"
              className="surface-paper rounded-lg p-6"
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

          {dailyRes?.data && <DailyExpressionCard expression={dailyRes.data} locale={locale} />}

          {/* 4. Recommendations. */}
          {recommendations && (
            <section aria-labelledby="next-title" className="mb-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 id="next-title" className="font-heading text-lg font-semibold text-fg">
                  {isId ? "Direkomendasikan untukmu" : "Recommended for you"}
                </h2>
                <Link
                  href="/explore"
                  className="text-sm font-medium text-primary hover:text-primary-dark"
                >
                  {isId ? "Lihat semua" : "View all"}
                </Link>
              </div>
              <RecommendedJourneys data={recommendations} locale={locale} />
            </section>
          )}

          {/* 5. Recent achievement + Passport preview. */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section
              aria-labelledby="recent-achievement-title"
              className="surface-paper rounded-lg p-6"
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
                  </Link>
                </div>
              )}
            </section>

            <section
              aria-labelledby="passport-preview-title"
              className="surface-paper rounded-lg p-6"
            >
              <h2 id="passport-preview-title" className="font-heading text-base font-semibold text-fg">
                {isId ? "Stempel budayamu" : "Your culture stamps"}
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                {isId
                  ? `${passport?.summary.culturesExplored ?? summary?.culturesExplored ?? 0} budaya dijelajahi · ${passport?.summary.culturePathsCompleted ?? 0} perjalanan budaya selesai`
                  : `${passport?.summary.culturesExplored ?? summary?.culturesExplored ?? 0} cultures explored · ${passport?.summary.culturePathsCompleted ?? 0} culture journeys completed`}
              </p>
              {earnedStamps.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2" aria-label={isId ? "Budaya terbaru" : "Recent cultures"}>
                  {earnedStamps
                    .slice(0, 3)
                    .map(({ country }) => (
                      <li key={country.id}>
                        <Badge variant="default">
                          {country.flagEmoji} {tx(country.name, locale)} · ✓
                        </Badge>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="mt-4 text-xs text-text-subtle">
                  {isId
                    ? "Selesaikan seluruh Culture Path untuk mendapatkan stempel budaya pertamamu."
                    : "Complete a Culture Path to earn your first culture stamp."}
                </p>
              )}
              <Link
                href="/passport"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-dark"
              >
                {isId ? "Buka Jejak Budaya" : "Open Culture Passport"}
              </Link>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
