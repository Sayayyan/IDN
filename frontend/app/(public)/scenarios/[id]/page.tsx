import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/services/api";
import { Badge } from "@/components/ui/badge";
import { ScenarioClient } from "@/features/journey/scenario-client";
import { GuestScenarioPlayer } from "@/features/journey/guest-scenario-player";
import { serverFetch, getAuthToken } from "@/services/server";
import type { Scenario } from "@/types";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

const DEMO_SCENARIO_ID = 1; // Japan "First Day at School"

/** Stored attempts of this mission, used to reach the saved Decision Map. */
interface MissionAttemptSummary {
  attemptId: number;
  isCompleted: boolean;
  startedAt: string | null;
  completedAt: string | null;
  decisionCount: number;
}

export default async function ScenarioPage({ params }: PageProps) {
  const { id } = await params;
  const locale = await getLocale();
  const isId = locale === "id";
  const scenarioId = Number(id);
  const token = await getAuthToken();
  const isLoggedIn = !!token;

  // Guest hanya boleh mainkan demo scenario (ID 1)
  if (!isLoggedIn && scenarioId !== DEMO_SCENARIO_ID) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <Badge variant="warning" className="mb-4">{isId ? "Harus masuk" : "Login required"}</Badge>
        <h1 className="font-heading text-2xl font-semibold text-fg">
          {isId ? "Simulasi Budaya ini khusus untuk pelajar terdaftar" : "This Culture Simulation is for registered learners"}
        </h1>
        <p className="mt-3 text-text-muted">
          {isId ? "Kamu bisa mencoba simulasi demo secara gratis atau membuat akun untuk membuka semua simulasi budaya." : "You can try the demo simulation for free, or create an account to unlock all culture simulations."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/scenarios/${DEMO_SCENARIO_ID}`} className="inline-block">
            <Badge variant="primary">{isId ? "Coba Demo Gratis" : "Try the Free Demo"}</Badge>
          </Link>
          <Link href="/register" className="inline-block">
            <Badge variant="outline">{isId ? "Buat akun gratis" : "Create free account"}</Badge>
          </Link>
        </div>
      </div>
    );
  }

  let scenario: Scenario | null = null;
  try {
    const demoParam = !isLoggedIn ? "?demo=1" : "";
    const res = await serverFetch<{ data: Scenario }>(`/scenarios/${id}${demoParam}`);
    scenario = res?.data ?? null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  if (!scenario) notFound();

  const pastAttempts = isLoggedIn
    ? (
        await serverFetch<{ data: MissionAttemptSummary[] }>(
          `/me/mission-attempts?scenario_id=${scenarioId}`,
        ).catch(() => null)
      )?.data ?? []
    : [];

  const isDemo = scenarioId === DEMO_SCENARIO_ID;
  const backHref = scenario.journeySlug
    ? `/journeys/${scenario.journeySlug}`
    : "/explore";

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 lg:py-10">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mb-6 text-sm text-text-muted">
        <Link
          href={backHref}
          className="hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          {isId ? "Kembali ke perjalanan" : "Back to journey"}
        </Link>
      </nav>

      <header className="mb-8">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Badge variant="outline">{isId ? "Simulasi Budaya" : "Culture Simulation"}</Badge>
          {isDemo && !isLoggedIn && <Badge variant="success">{isId ? "Demo gratis" : "Free demo"}</Badge>}
        </div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          {tx(scenario.title, locale)}
        </h1>
        {scenario.description && (
          <p className="mt-3 text-text-muted">{tx(scenario.description, locale)}</p>
        )}
      </header>

      {isLoggedIn ? (
        <ScenarioClient scenario={scenario} />
      ) : (
        <GuestScenarioPlayer scenario={scenario} isDemo />
      )}
      {pastAttempts.length > 0 && (
        <section aria-labelledby="past-mission-attempts" className="mt-8 surface-paper rounded-lg p-5">
          <h2 id="past-mission-attempts" className="font-heading font-semibold text-fg">
            {isId ? "Kunjungi kembali keputusanmu" : "Revisit your decisions"}
          </h2>
          <p className="mt-2 text-sm text-text-muted">
            {isId ? "Lima percobaan terbaru dengan keputusan yang tersimpan." : "Your five most recent attempts with saved decisions."}
          </p>
          <ol className="mt-3 divide-y divide-border">
            {pastAttempts.map(attempt => (
              <li key={attempt.attemptId}>
                <Link href={`/scenarios/${scenarioId}/attempts/${attempt.attemptId}`} className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-sm py-3 text-sm text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <span>{isId ? "Jalur Keputusan" : "Decision Path"} · {attempt.decisionCount} {isId ? "keputusan" : "decisions"}</span>
                  <span className="text-xs text-text-muted">
                    {attempt.isCompleted ? (isId ? "Selesai" : "Completed") : (isId ? "Belum selesai" : "In progress")}
                    {attempt.startedAt && ` · ${new Date(attempt.startedAt).toLocaleDateString(isId ? "id-ID" : "en-GB", { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" })}`}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
