import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { ScenarioClient } from "@/features/journey/scenario-client";
import { GuestScenarioPlayer } from "@/features/journey/guest-scenario-player";
import { serverFetch, getAuthToken } from "@/services/server";
import type { Scenario } from "@/types";
import { getLocale } from "@/services/locale";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

const DEMO_SCENARIO_ID = 1; // Japan "First Day at School"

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
          {isId ? "Skenario ini khusus untuk pelajar terdaftar" : "This scenario is for registered learners"}
        </h1>
        <p className="mt-3 text-text-muted">
          {isId ? "Anda dapat mencoba skenario demo secara gratis atau membuat akun untuk membuka seluruh skenario budaya." : "You can try our demo scenario for free, or create an account to unlock all cultural scenarios."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/scenarios/${DEMO_SCENARIO_ID}`} className="inline-block">
            <Badge variant="primary">{isId ? "Coba demo gratis" : "Try the free demo"} →</Badge>
          </Link>
          <Link href="/register" className="inline-block">
            <Badge variant="outline">{isId ? "Buat akun gratis" : "Create free account"} →</Badge>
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
  } catch {
    notFound();
  }
  if (!scenario) notFound();

  const isDemo = scenarioId === DEMO_SCENARIO_ID;
  const backHref = scenario.journeySlug
    ? `/journeys/${scenario.journeySlug}`
    : "/journeys/meeting-new-people-japan";

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mb-6 text-sm text-text-muted">
        <Link
          href={backHref}
          className="hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          ← {isId ? "Kembali ke perjalanan" : "Back to journey"}
        </Link>
      </nav>

      <header className="mb-8">
        <div className="mb-2 flex items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
            {isId ? "Skenario Budaya Interaktif" : "Interactive Cultural Scenario"}
          </p>
          {isDemo && !isLoggedIn && <Badge variant="success">{isId ? "Demo gratis" : "Free demo"}</Badge>}
        </div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          {scenario.title}
        </h1>
        {scenario.description && (
          <p className="mt-3 text-text-muted">{scenario.description}</p>
        )}
      </header>

      {isLoggedIn ? (
        <ScenarioClient scenario={scenario} token={token} />
      ) : (
        <GuestScenarioPlayer scenario={scenario} isDemo />
      )}
    </div>
  );
}
