import { redirect } from "next/navigation";
import { getAuthToken, serverFetch } from "@/services/server";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import { cn } from "@/lib/utils";
import type { Achievement } from "@/types";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Pencapaian" : "Achievements" };
}

interface AchievementsResponse {
  data: Achievement[];
  meta: { total: number; unlocked: number };
}

export default async function AchievementsPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");

  const res = await serverFetch<AchievementsResponse>(`/me/achievements`).catch(
    () => null
  );

  if (!res) {
    const me = await serverFetch<{ data: { id: number } }>(`/auth/me`).catch(() => null);
    if (!me) redirect("/login");
    return (
      <div className="flex min-h-[calc(100vh-8rem)] w-full flex-col">
        <header className="mb-8">
          <h1 className="font-heading text-2xl font-semibold text-fg">
            {isId ? "Pencapaian" : "Achievements"}
          </h1>
        </header>
        <div
          role="alert"
          className="rounded-md border border-border bg-surface p-8 text-center"
        >
          <p className="text-sm text-text-muted">
            {isId
              ? "Pencapaian belum dapat dimuat. Silakan muat ulang halaman ini."
              : "Achievements couldn't be loaded. Please reload this page."}
          </p>
          <div className="mt-4">
            <Link href="/achievements">
              <Button size="sm">{isId ? "Muat ulang" : "Reload"}</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const achievements = res.data ?? [];
  const unlocked = achievements.filter((a) => a.unlockedAt);

  return (
    <div className="flex min-h-[calc(100vh-8rem)] w-full flex-col">
      <header className="mb-8">
        <h1 className="font-heading text-2xl font-semibold text-fg">
          {isId ? "Pencapaian" : "Achievements"}
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          {isId
            ? "Lihat pencapaian dalam perjalanan lintas budaya Anda."
            : "Recognize milestones in your cross-cultural journey."}
        </p>
        {achievements.length > 0 && (
          <p className="mt-3 text-sm font-medium text-fg">
            {isId
              ? `${unlocked.length} dari ${achievements.length} terbuka`
              : `${unlocked.length} of ${achievements.length} unlocked`}
          </p>
        )}
      </header>

      {achievements.length === 0 ? (
        <EmptyState
          className="flex-1 rounded-md border border-border bg-surface"
          title={isId ? "Pencapaian pertama Anda menanti" : "Your first achievement is waiting"}
          description={
            isId
              ? "Selesaikan perjalanan, Culture Mission, atau Final Challenge untuk mulai mendapatkan lencana."
              : "Complete a journey, Culture Mission, or Final Challenge to start earning badges."
          }
          action={
            <Link href="/explore">
              <Button size="sm">{isId ? "Mulai perjalanan" : "Begin a journey"}</Button>
            </Link>
          }
        />
      ) : (
        <ul className="grid flex-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {achievements.map((a) => {
            const isUnlocked = !!a.unlockedAt;
            return (
              <li
                key={a.id}
                className={cn(
                  "flex flex-col gap-2 rounded-md border p-5",
                  isUnlocked
                    ? "border-accent/40 bg-accent/5"
                    : "border-border bg-surface opacity-80"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex h-10 w-10 items-center justify-center rounded-full text-lg",
                      isUnlocked
                        ? "bg-accent/15 text-accent"
                        : "bg-surface-elevated text-text-subtle"
                    )}
                  >
                    {isUnlocked ? "★" : "☆"}
                  </span>
                  <Badge variant={isUnlocked ? "gold" : "outline"}>
                    {isUnlocked
                      ? isId
                        ? "Terbuka"
                        : "Unlocked"
                      : isId
                        ? "Terkunci"
                        : "Locked"}
                  </Badge>
                </div>
                <p className="font-heading text-sm font-semibold text-fg">{tx(a.name, locale)}</p>
                <p className="text-xs text-text-muted">{tx(a.description, locale)}</p>
                <p className="mt-auto text-xs font-medium text-text-subtle">
                  +{a.xpReward} XP
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
