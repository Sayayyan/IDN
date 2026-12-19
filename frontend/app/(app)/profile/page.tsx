import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Badge } from "@/components/ui/badge";
import { getAuthToken, serverFetch } from "@/services/server";
import { contentApi } from "@/services/content";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import { LearningPreferences } from "@/features/preferences/learning-preferences";
import type { User, Country } from "@/types";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Profil" : "Profile" };
}

const goalLabels: Record<string, { id: string; en: string }> = {
  study: { id: "Studi", en: "Study" },
  travel: { id: "Perjalanan", en: "Travel" },
  friends: { id: "Mencari Teman", en: "Making Friends" },
  cultural_exploration: { id: "Eksplorasi Budaya", en: "Cultural Exploration" },
};

export default async function ProfilePage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");

  const res = await serverFetch<{ data: User }>(`/me/profile`).catch(() => null);
  if (!res) {
    const me = await serverFetch<{ data: User }>(`/auth/me`).catch(() => null);
    if (!me) redirect("/login");
    return (
      <div className="w-full">
        <DashboardHeader
          title={isId ? "Profil" : "Profile"}
        />
        <div
          role="alert"
          className="surface-paper rounded-lg p-8 text-center"
        >
          <p className="text-sm text-text-muted">
            {isId
              ? "Profil belum dapat dimuat. Silakan muat ulang halaman ini."
              : "Profile couldn't be loaded. Please reload this page."}
          </p>
        </div>
      </div>
    );
  }
  const user = res.data;
  const profile = user.profile;

  let originCountry: Country | null = null;
  if (profile?.originCountryId) {
    const countries = await contentApi.countries().catch(() => [] as Country[]);
    originCountry = countries.find((c) => c.id === profile.originCountryId) ?? null;
  }

  const goal = profile?.learningGoal ? goalLabels[profile.learningGoal] : null;

  return (
    <div className="w-full">
      <DashboardHeader
        title={isId ? "Profil" : "Profile"}
        subtitle={
          isId
            ? "Informasi akun dan preferensi belajarmu."
            : "Your account information and learning preferences."
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Account section. */}
        <section
          aria-labelledby="account-title"
          className="surface-paper rounded-lg p-6"
        >
          <h2 id="account-title" className="font-heading text-base font-semibold text-fg">
            {isId ? "Akun" : "Account"}
          </h2>
          <dl className="mt-4 flex flex-col divide-y divide-border">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 [&>dd]:min-w-0 [&>dd]:break-all">
              <dt className="text-sm text-text-muted">{isId ? "Nama" : "Name"}</dt>
              <dd className="text-sm font-medium text-fg">{user.name}</dd>
            </div>
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 [&>dd]:min-w-0 [&>dd]:break-all">
              <dt className="text-sm text-text-muted">Email</dt>
              <dd className="text-sm font-medium text-fg">{user.email}</dd>
            </div>
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 [&>dd]:min-w-0 [&>dd]:break-all">
              <dt className="text-sm text-text-muted">{isId ? "Peran" : "Role"}</dt>
              <dd>
                <Badge variant={user.role === "admin" ? "primary" : "default"}>
                  {user.role === "admin" ? "Admin" : isId ? "Pengguna" : "User"}
                </Badge>
              </dd>
            </div>
          </dl>
        </section>

        {/* Learning preferences. */}
        <section
          aria-labelledby="prefs-title"
          className="surface-paper rounded-lg p-6"
        >
          <h2 id="prefs-title" className="font-heading text-base font-semibold text-fg">
            {isId ? "Preferensi Belajar" : "Learning preferences"}
          </h2>
          <dl className="mt-4 flex flex-col divide-y divide-border">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 [&>dd]:min-w-0 [&>dd]:break-all">
              <dt className="text-sm text-text-muted">
                {isId ? "Negara asal" : "Origin country"}
              </dt>
              <dd className="text-sm font-medium text-fg">
                {originCountry
                  ? `${originCountry.flagEmoji} ${tx(originCountry.name, locale)}`
                  : isId
                    ? "Belum diatur"
                    : "Not set"}
              </dd>
            </div>
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 [&>dd]:min-w-0 [&>dd]:break-all">
              <dt className="text-sm text-text-muted">
                {isId ? "Tujuan belajar" : "Learning goal"}
              </dt>
              <dd className="text-sm font-medium text-fg">
                {goal ? goal[locale] : isId ? "Belum diatur" : "Not set"}
              </dd>
            </div>
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 [&>dd]:min-w-0 [&>dd]:break-all">
              <dt className="text-sm text-text-muted">{isId ? "Level" : "Level"}</dt>
              <dd className="text-sm font-medium text-fg">
                {user.level} · {user.xpTotal} XP
              </dd>
            </div>
          </dl>
        </section>
      </div>
      <LearningPreferences />
    </div>
  );
}
