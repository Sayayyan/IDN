import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { SectionCard } from "@/components/ui/section-card";
import { Card } from "@/components/ui/card";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import {
  ZapIcon,
  GlobeIcon,
  CheckCircleIcon,
  MapIcon,
  BookOpenIcon,
  ArrowRightIcon,
  SparklesIcon,
} from "@/components/ui/icons";
import { serverFetch, getAuthToken } from "@/services/server";
import { contentApi } from "@/services/content";
import { getLocale } from "@/services/locale";
import type { User, Journey, LearnerProgress } from "@/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");

  const user = await serverFetch<{ data: User }>(`/auth/me`);
  if (!user) redirect("/login");

  if (!user.data.profile?.onboardingCompleted) redirect("/onboarding");

  let journeys: Journey[] = [];
  try {
    journeys = await contentApi.journeys();
  } catch {
    journeys = [];
  }

  const progress = await serverFetch<{ data: LearnerProgress }>(`/me/progress`).catch(
    () => null
  );
  const summary = progress?.data.summary;
  const levelProgress = progress?.data.levelProgress;
  const completedJourneyIds = new Set(
    (progress?.data.journeys ?? [])
      .filter((p) => p.status === "completed")
      .map((p) => p.journeyId)
  );
  const inProgress = (progress?.data.journeys ?? []).filter(
    (p) => p.status === "in_progress"
  );

  const recommended = journeys.slice(0, 3);
  const xpToNext = levelProgress ? levelProgress.required - levelProgress.current : 0;

  return (
    <div className="w-full">
      <DashboardHeader
        eyebrow={isId ? "Selamat datang kembali" : "Welcome back"}
        title={user.data.name}
        subtitle={
          isId
            ? `Level ${user.data.level} · ${user.data.xpTotal} XP · ${xpToNext} XP menuju level berikutnya`
            : `Level ${user.data.level} · ${user.data.xpTotal} XP · ${xpToNext} XP to next level`
        }
      />

      {/* XP / Level progress card — the headline "readiness" equivalent. */}
      {levelProgress && (
        <Card variant="accent" className="mb-6">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="mb-1 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                  <ZapIcon className="h-4 w-4 text-primary" />
                </span>
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {isId ? `Level ${levelProgress.level}` : `Level ${levelProgress.level}`}
                </p>
              </div>
              <p className="text-3xl font-bold text-fg sm:text-4xl">
                {user.data.xpTotal}
                <span className="ml-1 text-base font-medium text-text-muted">XP</span>
              </p>
              <p className="mt-1.5 text-xs text-text-muted">
                {isId
                  ? `${xpToNext} XP menuju Level ${levelProgress.level + 1}`
                  : `${xpToNext} XP to reach Level ${levelProgress.level + 1}`}
              </p>
            </div>
            <div className="hidden h-16 w-16 items-center justify-center rounded-full border-4 border-primary/30 text-primary sm:flex">
              <span className="text-sm font-bold">{levelProgress.percent}%</span>
            </div>
          </div>
          <div className="mt-4">
            <Progress
              value={levelProgress.current}
              max={levelProgress.required}
              label={isId ? "Progres level" : "Level progress"}
            />
          </div>
        </Card>
      )}

      {/* Continue CTA — when there is something in progress. */}
      {inProgress.length > 0 && (
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <BookOpenIcon className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-semibold text-fg">
                {isId ? "Lanjutkan dari progres terakhir" : "Continue where you left off"}
              </h3>
              <p className="text-sm text-text-muted">
                {isId
                  ? "Ambil kembali perjalanan yang sedang kamu kerjakan."
                  : "Pick up the journey you were working on."}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              {inProgress.slice(0, 2).map((p) => {
                const j = journeys.find((journey) => journey.id === p.journeyId);
                if (!j) return null;
                return (
                  <Link
                    key={p.journeyId}
                    href={`/journeys/${j.slug}`}
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark"
                  >
                    {j.title}
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* Quick stats grid. */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label={isId ? "Budaya dijelajahi" : "Cultures explored"}
          value={summary?.culturesExplored ?? 0}
          tone="primary"
          icon={<GlobeIcon className="h-5 w-5" />}
        />
        <StatCard
          label={isId ? "Perjalanan selesai" : "Journeys completed"}
          value={summary?.journeysCompleted ?? 0}
          tone="emerald"
          icon={<CheckCircleIcon className="h-5 w-5" />}
        />
        <StatCard
          label={isId ? "Sedang berjalan" : "In progress"}
          value={summary?.journeysInProgress ?? 0}
          tone="amber"
          icon={<MapIcon className="h-5 w-5" />}
        />
        <StatCard
          label={isId ? "Pelajaran selesai" : "Lessons completed"}
          value={summary?.lessonsCompleted ?? 0}
          tone="violet"
          icon={<BookOpenIcon className="h-5 w-5" />}
        />
      </div>

      {/* Start CTA — when nothing is in progress yet. */}
      {inProgress.length === 0 && recommended[0] && (
        <Card className="mb-6 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/50">
              <SparklesIcon className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-semibold text-fg">
                {isId ? "Mulai perjalanan pertamamu" : "Start your first journey"}
              </h3>
              <p className="text-sm text-text-muted">
                {isId
                  ? "Belum ada progres tersimpan. Mulai dari perjalanan rekomendasi di bawah."
                  : "No progress saved yet. Start with the recommended journey below."}
              </p>
            </div>
            <Link
              href={`/journeys/${recommended[0].slug}`}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-dark"
            >
              <SparklesIcon className="h-4 w-4" />
              {isId ? "Mulai" : "Start"}
            </Link>
          </div>
        </Card>
      )}

      {/* Two-column content grid: recommended journeys + recent cultures. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard
          title={isId ? "Rekomendasi untuk Anda" : "Recommended for you"}
          description={
            isId ? "Perjalanan untuk memperluas pemahaman lintas budaya." : "Journeys to broaden your cross-cultural understanding."
          }
          viewAllHref="/explore"
          viewAllLabel={isId ? "Jelajah semua" : "Explore all"}
        >
          {recommended.length === 0 ? (
            <EmptyState
              title={isId ? "Belum ada perjalanan" : "No journeys yet"}
              description={
                isId ? "Perjalanan baru sedang ditambahkan." : "New journeys are being added."
              }
            />
          ) : (
            <ul className="space-y-3">
              {recommended.map((j) => (
                <li key={j.id}>
                  <Link
                    href={`/journeys/${j.slug}`}
                    className="block rounded-lg bg-surface-elevated/60 p-3 transition-colors hover:bg-surface-elevated"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-fg">{j.title}</p>
                      <Badge variant="gold">{j.xpReward} XP</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="truncate text-xs text-text-muted">
                        {j.country ? `${j.country.flagEmoji} ${j.country.name}` : "—"}
                      </p>
                      {completedJourneyIds.has(j.id) && (
                        <Badge variant="success">
                          {isId ? "Selesai" : "Done"}
                        </Badge>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title={isId ? "Budaya tersedia" : "Available cultures"}
          description={
            isId ? "Pilih sebuah negara untuk memulai." : "Choose a country to begin."
          }
          viewAllHref="/explore"
          viewAllLabel={isId ? "Lihat semua" : "View all"}
        >
          <ul className="grid grid-cols-2 gap-3">
            {journeys
              .reduce(
                (acc, j) => (j.country && !acc.find((c) => c.id === j.country!.id) ? [...acc, j.country!] : acc),
                [] as NonNullable<Journey["country"]>[]
              )
              .slice(0, 4)
              .map((country) => (
                <li key={country.id}>
                  <Link
                    href={`/explore/${country.slug}`}
                    className="flex flex-col items-center gap-2 rounded-lg bg-surface-elevated/60 p-4 text-center transition-colors hover:bg-surface-elevated"
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {country.flagEmoji}
                    </span>
                    <span className="text-sm font-medium text-fg">{country.name}</span>
                    <span className="text-xs text-text-subtle">
                      {country.journeyCount ?? 0} {isId ? "perjalanan" : "journeys"}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </SectionCard>
      </div>

      {/* Footer actions. */}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/cultural-progress">
          <Button variant="outline">
            {isId ? "Lihat Jejak Budaya" : "View Cultural Progress"}
          </Button>
        </Link>
        <Link href="/explore">
          <Button variant="ghost">
            {isId ? "Jelajahi budaya lainnya" : "Explore more cultures"}
          </Button>
        </Link>
      </div>
    </div>
  );
}
