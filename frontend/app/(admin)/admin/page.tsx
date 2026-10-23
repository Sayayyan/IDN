import Link from "next/link";
import { getLocale } from "@/services/locale";
import { getCurrentUser, serverFetch } from "@/services/server";
import { contentApi } from "@/services/content";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { SectionCard } from "@/components/ui/section-card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  UsersIcon,
  GraduationCapIcon,
  TrendingUpIcon,
  GlobeIcon,
  BookOpenIcon,
  ZapIcon,
  AwardIcon,
} from "@/components/ui/icons";
import type {
  AdminAnalyticsOverview,
  AdminAchievementWithUnlocks,
  AdminUser,
  ApiResponse,
} from "@/types";

export const dynamic = "force-dynamic";

const adminAreas = [
  {
    href: "/admin/countries",
    label: ["Negara", "Countries"],
    description: [
      "Kelola budaya dan informasi negara.",
      "Manage cultures and country information.",
    ],
    icon: "globe" as const,
  },
  {
    href: "/admin/journeys",
    label: ["Perjalanan", "Journeys"],
    description: [
      "Susun alur pembelajaran lintas budaya.",
      "Organize cross-cultural learning paths.",
    ],
    icon: "map" as const,
  },
  {
    href: "/admin/lessons",
    label: ["Pelajaran", "Lessons"],
    description: [
      "Kelola materi, ekspresi, dan wawasan.",
      "Manage lessons, expressions, and insights.",
    ],
    icon: "book" as const,
  },
  {
    href: "/admin/scenarios",
    label: ["Skenario", "Scenarios"],
    description: [
      "Bangun percakapan dan pilihan bercabang.",
      "Build conversations and branching choices.",
    ],
    icon: "message" as const,
  },
  {
    href: "/admin/users",
    label: ["Pengguna", "Users"],
    description: [
      "Tinjau pengguna dan peran akses.",
      "Review learners and access roles.",
    ],
    icon: "users" as const,
  },
  {
    href: "/admin/analytics",
    label: ["Analitik", "Analytics"],
    description: [
      "Pantau penggunaan dan hasil pembelajaran.",
      "Monitor usage and learning outcomes.",
    ],
    icon: "chart" as const,
  },
] as const;

export default async function AdminPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const user = await getCurrentUser();

  const [countries, journeys, overview, recentUsers, achievements] =
    await Promise.all([
      contentApi.countries().catch(() => []),
      contentApi.journeys().catch(() => []),
      serverFetch<ApiResponse<AdminAnalyticsOverview>>("/admin/analytics/overview").catch(
        () => null
      ),
      serverFetch<ApiResponse<AdminUser[]>>("/admin/users?per_page=5").catch(() => null),
      serverFetch<ApiResponse<AdminAchievementWithUnlocks[]>>("/admin/achievements").catch(
        () => null
      ),
    ]);

  const lessonCount = journeys.reduce(
    (total, journey) => total + (journey.lessonCount ?? 0),
    0
  );
  const d = overview?.data;

  const stats: Array<{
    label: string;
    value: string | number;
    icon: React.ReactNode;
    tone:
      | "primary"
      | "blue"
      | "emerald"
      | "amber"
      | "violet"
      | "cyan"
      | "rose"
      | "slate";
  }> = [
    {
      label: isId ? "Total pengguna" : "Total users",
      value: d?.users.total ?? 0,
      icon: <UsersIcon className="h-5 w-5" />,
      tone: "slate",
    },
    {
      label: isId ? "Pembelajar aktif" : "Active learners",
      value: d?.users.activeLearners ?? 0,
      icon: <GraduationCapIcon className="h-5 w-5" />,
      tone: "primary",
    },
    {
      label: isId ? "Pengguna baru (7 hari)" : "New users (7d)",
      value: d?.users.newThisWeek ?? 0,
      icon: <TrendingUpIcon className="h-5 w-5" />,
      tone: "slate",
    },
    {
      label: isId ? "Total XP" : "Total XP",
      value: d?.gamification.totalXp ?? 0,
      icon: <ZapIcon className="h-5 w-5" />,
      tone: "amber",
    },
    {
      label: isId ? "Negara" : "Countries",
      value: d?.content.countries ?? countries.length,
      icon: <GlobeIcon className="h-5 w-5" />,
      tone: "slate",
    },
    {
      label: isId ? "Perjalanan" : "Journeys",
      value: d?.content.journeys ?? journeys.length,
      icon: <BookOpenIcon className="h-5 w-5" />,
      tone: "slate",
    },
  ];

  const topAchievements = (achievements?.data ?? [])
    .slice()
    .sort((a, b) => b.unlockCount - a.unlockCount)
    .slice(0, 5);
  const users = recentUsers?.data ?? [];

  return (
    <div className="w-full">
      <DashboardHeader
        title={isId ? `Selamat datang, ${user?.name ?? "Admin"}` : `Welcome, ${user?.name ?? "Admin"}`}
        subtitle={
          isId
            ? "Pantau konten, pengguna, dan performa platform dari satu ruang kerja."
            : "Manage content, users, and platform performance from one workspace."
        }
      />

      {/* Stats strip — one plate, six cells. */}
      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="kicker leading-none">{s.label}</p>
              <span aria-hidden="true" className="shrink-0 text-primary/70">
                {s.icon}
              </span>
            </div>
            <p className="num mt-3 text-[1.6rem] font-semibold leading-none tracking-[-0.04em] text-fg">
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Two-column: management areas + recent users. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard
          title={isId ? "Ruang pengelolaan" : "Management areas"}
          description={
            isId ? "Pilih bagian yang ingin Anda kelola." : "Choose the area you want to manage."
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {adminAreas.map((area, index) => (
              <Link
                key={area.href}
                href={area.href}
                className="group flex flex-col gap-2 rounded-lg border border-border bg-surface-alt/60 p-4 transition-colors hover:border-primary/40 hover:bg-surface-elevated"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {area.icon === "globe" && <GlobeIcon className="h-4 w-4" />}
                    {area.icon === "map" && <BookOpenIcon className="h-4 w-4" />}
                    {area.icon === "book" && <BookOpenIcon className="h-4 w-4" />}
                    {area.icon === "message" && <UsersIcon className="h-4 w-4" />}
                    {area.icon === "users" && <UsersIcon className="h-4 w-4" />}
                    {area.icon === "chart" && <TrendingUpIcon className="h-4 w-4" />}
                  </span>
                  <span className="text-xs font-semibold text-text-subtle">
                    0{index + 1}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-fg">
                    {area.label[isId ? 0 : 1]}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-text-muted">
                    {area.description[isId ? 0 : 1]}
                  </p>
                </div>
                <span className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-primary">
                  {isId ? "Buka" : "Open"}
                </span>
              </Link>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title={isId ? "Pengguna terbaru" : "Recent users"}
          description={
            isId ? "Pengguna yang baru bergabung." : "Most recently joined users."
          }
          viewAllHref="/admin/users"
          viewAllLabel={isId ? "Lihat semua" : "View all"}
        >
          {users.length === 0 ? (
            <EmptyState
              title={isId ? "Belum ada pengguna" : "No users yet"}
              description={
                isId ? "Pengguna akan muncul di sini." : "Users will appear here."
              }
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="py-2 px-2 text-left font-medium text-text-muted">
                        {isId ? "Nama" : "Name"}
                      </th>
                      <th className="py-2 px-2 text-left font-medium text-text-muted">
                        {isId ? "Peran" : "Role"}
                      </th>
                      <th className="py-2 px-2 text-left font-medium text-text-muted">
                        {isId ? "Level" : "Level"}
                      </th>
                      <th className="py-2 px-2 text-left font-medium text-text-muted">
                        XP
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr
                        key={u.id}
                        className="border-b border-border/50 transition-colors hover:bg-surface-elevated/40"
                      >
                        <td className="py-2.5 px-2 font-medium text-fg">
                          {u.name}
                          <p className="text-xs font-normal text-text-muted">{u.email}</p>
                        </td>
                        <td className="py-2.5 px-2">
                          <Badge variant={u.role === "admin" ? "primary" : "default"}>
                            {u.role}
                          </Badge>
                        </td>
                        <td className="py-2.5 px-2 text-text-muted">{u.level}</td>
                        <td className="py-2.5 px-2 text-text-muted">{u.xpTotal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-2 sm:hidden">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="rounded-lg bg-surface-elevated/50 p-3"
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <p className="text-sm font-medium text-fg">{u.name}</p>
                      <Badge variant={u.role === "admin" ? "primary" : "default"}>
                        {u.role}
                      </Badge>
                    </div>
                    <p className="text-xs text-text-muted">{u.email}</p>
                    <p className="mt-1 text-xs text-text-subtle">
                      {isId ? "Level" : "Level"} {u.level} · {u.xpTotal} XP
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </SectionCard>
      </div>

      {/* Top achievements + platform summary. */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard
          title={isId ? "Pencapaian terpopuler" : "Top achievements"}
          description={
            isId
              ? "Pencapaian dengan jumlah pembuka terbanyak."
              : "Achievements ranked by unlock count."
          }
          viewAllHref="/admin/achievements"
          viewAllLabel={isId ? "Lihat semua" : "View all"}
        >
          {topAchievements.length === 0 ? (
            <p className="py-6 text-center text-sm text-text-muted">
              {isId ? "Belum ada pencapaian terbuka." : "No achievements unlocked yet."}
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {topAchievements.map((a, i) => (
                <li key={a.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-elevated text-xs font-semibold text-text-muted">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-fg">{a.name}</p>
                      <p className="text-xs text-text-subtle">{a.xpReward} XP</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1.5 text-sm text-text-muted">
                    <AwardIcon className="h-4 w-4 text-accent" />
                    {a.unlockCount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title={isId ? "Ringkasan platform" : "Platform summary"}
          description={
            isId ? "Status konten dan aktivitas pembelajaran." : "Content status and learning activity."
          }
          viewAllHref="/admin/analytics"
          viewAllLabel={isId ? "Buka analitik" : "Open analytics"}
        >
          <dl className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-surface-elevated/40 p-4">
              <dt className="text-xs uppercase tracking-wide text-text-subtle">
                {isId ? "Perjalanan dipublikasi" : "Published journeys"}
              </dt>
              <dd className="mt-1 text-2xl font-bold text-fg">
                {d?.content.publishedJourneys ?? journeys.length}
              </dd>
            </div>
            <div className="rounded-lg bg-surface-elevated/40 p-4">
              <dt className="text-xs uppercase tracking-wide text-text-subtle">
                {isId ? "Pelajaran" : "Lessons"}
              </dt>
              <dd className="mt-1 text-2xl font-bold text-fg">
                {d?.content.lessons ?? lessonCount}
              </dd>
            </div>
            <div className="rounded-lg bg-surface-elevated/40 p-4">
              <dt className="text-xs uppercase tracking-wide text-text-subtle">
                {isId ? "Perjalanan selesai" : "Journeys completed"}
              </dt>
              <dd className="mt-1 text-2xl font-bold text-fg">
                {d?.learning.journeysCompleted ?? 0}
              </dd>
            </div>
            <div className="rounded-lg bg-surface-elevated/40 p-4">
              <dt className="text-xs uppercase tracking-wide text-text-subtle">
                {isId ? "Pencapaian terbuka" : "Achievements unlocked"}
              </dt>
              <dd className="mt-1 text-2xl font-bold text-fg">
                {d?.gamification.achievementsUnlocked ?? 0}
              </dd>
            </div>
          </dl>
        </SectionCard>
      </div>
    </div>
  );
}
