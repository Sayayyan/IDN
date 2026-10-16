import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { serverFetch, getAuthToken } from "@/services/server";
import { contentApi } from "@/services/content";
import { getLocale } from "@/services/locale";
import type { User, Journey } from "@/types";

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

  const recommended = journeys.slice(0, 3);

  return (
    <div className="flex min-h-[calc(100vh-8rem)] w-full flex-col">
      <header className="mb-8">
        <p className="text-sm text-text-muted">{isId ? "Selamat datang kembali," : "Welcome back,"}</p>
        <h1 className="font-heading text-2xl font-semibold text-fg sm:text-3xl">
          {user.data.name}
        </h1>
        <div className="mt-2 flex items-center gap-3 text-sm text-text-muted">
          <span>{isId ? "Level" : "Level"} {user.data.level}</span>
          <span aria-hidden="true">·</span>
          <span>{user.data.xpTotal} XP</span>
        </div>
      </header>

      <section aria-labelledby="continue-title" className="mb-10 border-l-2 border-primary/30 pl-4">
        <h2 id="continue-title" className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
          {isId ? "Lanjutkan dari progres terakhir" : "Continue where you left off"}
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          {isId ? "Anda belum memulai perjalanan. Pilih salah satu di bawah untuk mulai." : "You haven't started a journey yet. Pick one below to begin."}
        </p>
        {recommended[0] && (
          <Link
            href={`/journeys/${recommended[0].slug}`}
            className="mt-3 inline-flex items-center gap-2 font-medium text-primary hover:underline"
          >
            {isId ? "Mulai" : "Start"}: {recommended[0].title} →
          </Link>
        )}
      </section>

      <section aria-labelledby="recommended-title" className="mb-10 flex-1">
        <h2 id="recommended-title" className="mb-4 font-heading text-lg font-semibold text-fg">
          {isId ? "Rekomendasi untuk Anda" : "Recommended for you"}
        </h2>
        {recommended.length === 0 ? (
          <EmptyState
            title={isId ? "Belum ada perjalanan tersedia" : "No journeys available yet"}
            description={isId ? "Kunjungi kembali nanti—perjalanan baru sedang ditambahkan." : "Check back soon — new journeys are being added."}
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recommended.map((j) => (
              <li key={j.id}>
                <Link
                  href={`/journeys/${j.slug}`}
                  className="flex h-full flex-col gap-2 rounded-md border border-border bg-surface p-5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {j.country && (
                    <span className="text-xs text-text-subtle">
                      {j.country.flagEmoji} {j.country.name}
                    </span>
                  )}
                  <span className="font-heading text-sm font-semibold text-fg">{j.title}</span>
                  <span className="line-clamp-2 text-xs text-text-muted">{j.description}</span>
                  <Badge variant="gold" className="mt-auto self-start">{j.xpReward} XP</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label={isId ? "Ringkasan jejak budaya" : "Cultural progress summary"} className="mb-10 grid gap-4 sm:grid-cols-3">
        <div className="border-l-2 border-border pl-4">
          <p className="text-xs uppercase tracking-wide text-text-subtle">{isId ? "Budaya dijelajahi" : "Cultures explored"}</p>
          <p className="mt-1 font-heading text-2xl font-semibold text-fg">0</p>
        </div>
        <div className="border-l-2 border-border pl-4">
          <p className="text-xs uppercase tracking-wide text-text-subtle">{isId ? "Perjalanan selesai" : "Journeys completed"}</p>
          <p className="mt-1 font-heading text-2xl font-semibold text-fg">0</p>
        </div>
        <div className="border-l-2 border-accent pl-4">
          <p className="text-xs uppercase tracking-wide text-text-subtle">{isId ? "XP Budaya" : "Culture XP"}</p>
          <p className="mt-1 font-heading text-2xl font-semibold text-fg">{user.data.xpTotal}</p>
        </div>
      </section>

      <div className="flex gap-3">
        <Link href="/cultural-progress">
          <Button variant="outline">{isId ? "Lihat Jejak Budaya" : "View Cultural Progress"}</Button>
        </Link>
        <Link href="/explore">
          <Button variant="ghost">{isId ? "Jelajahi budaya lainnya" : "Explore more cultures"}</Button>
        </Link>
      </div>
    </div>
  );
}
