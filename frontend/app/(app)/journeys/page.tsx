import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { contentApi } from "@/services/content";
import type { Journey } from "@/types";

export const metadata = { title: "My Journeys" };
export const dynamic = "force-dynamic";

export default async function JourneysPage() {
  let journeys: Journey[] = [];
  let errored = false;
  try {
    journeys = await contentApi.journeys();
  } catch {
    errored = true;
  }

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-8">
        <h1 className="font-heading text-2xl font-semibold text-fg sm:text-3xl">My Journeys</h1>
        <p className="mt-1 text-sm text-text-muted">
          All published journeys across cultures.
        </p>
      </header>

      {errored ? (
        <div className="rounded-md border border-border p-6 text-sm text-text-muted">
          Could not load journeys. Please try again later.
        </div>
      ) : journeys.length === 0 ? (
        <EmptyState
          title="No journeys yet"
          description="Journeys will appear here once published."
          action={
            <Link href="/explore">
              <Button variant="outline" size="sm">Explore cultures</Button>
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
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
                    <Badge variant="outline">{journey.difficulty}</Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-text-muted">
                    {journey.description}
                  </p>
                </div>
                <span className="text-sm font-medium text-primary sm:ml-4">Start →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
