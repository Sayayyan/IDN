import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { contentApi } from "@/services/content";
import type { Journey } from "@/types";
import { getLocale } from "@/services/locale";
import { labelDifficulty } from "@/lib/labels";

export const metadata = { title: "My Journeys" };
export const dynamic = "force-dynamic";

export default async function JourneysPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  let journeys: Journey[] = [];
  let errored = false;
  try {
    journeys = await contentApi.journeys();
  } catch {
    errored = true;
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] w-full flex-col">
      <header className="mb-8">
        <h1 className="font-heading text-2xl font-semibold text-fg sm:text-3xl">{isId ? "Perjalanan Saya" : "My Journeys"}</h1>
        <p className="mt-1 text-sm text-text-muted">
          {isId ? "Semua perjalanan yang telah diterbitkan dari berbagai budaya." : "All published journeys across cultures."}
        </p>
      </header>

      {errored ? (
        <div className="flex flex-1 items-center justify-center rounded-md border border-border p-6 text-sm text-text-muted">
          {isId ? "Perjalanan tidak dapat dimuat. Silakan coba lagi nanti." : "Could not load journeys. Please try again later."}
        </div>
      ) : journeys.length === 0 ? (
        <EmptyState
          className="flex-1 rounded-md border border-border"
          title={isId ? "Belum ada perjalanan" : "No journeys yet"}
          description={isId ? "Perjalanan akan muncul di sini setelah diterbitkan." : "Journeys will appear here once published."}
          action={
            <Link href="/explore">
              <Button variant="outline" size="sm">{isId ? "Jelajahi budaya" : "Explore cultures"}</Button>
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-1 flex-col divide-y divide-border rounded-md border border-border">
          {journeys.map((journey) => (
            <li key={journey.id}>
              <Link
                href={`/journeys/${journey.slug}`}
                className="flex flex-col gap-2 p-5 transition-colors hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {journey.country && (
                      <span className="text-sm text-text-subtle">
                        {journey.country.flagEmoji} {journey.country.name}
                      </span>
                    )}
                    <h2 className="font-heading text-base font-semibold text-fg">
                      {journey.title}
                    </h2>
                    <Badge variant="outline">{labelDifficulty(journey.difficulty, locale)}</Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-text-muted">
                    {journey.description}
                  </p>
                </div>
                <span className="text-sm font-medium text-primary sm:ml-4">{isId ? "Mulai" : "Start"} →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
