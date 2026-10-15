import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ScenarioClient } from "@/features/journey/scenario-client";
import { serverFetch, getAuthToken } from "@/services/server";
import type { Scenario } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ScenarioPage({ params }: PageProps) {
  const { id } = await params;
  const token = await getAuthToken();
  if (!token) redirect("/login");

  let scenario: Scenario | null = null;
  try {
    const res = await serverFetch<{ data: Scenario }>(`/scenarios/${id}`);
    scenario = res?.data ?? null;
  } catch {
    notFound();
  }
  if (!scenario) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-text-muted">
        <Link href="/journeys" className="hover:text-fg">← Back to journeys</Link>
      </nav>

      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Interactive Scenario</p>
        <h1 className="mt-1 font-heading text-2xl font-semibold text-fg sm:text-3xl">
          {scenario.title}
        </h1>
        {scenario.description && (
          <p className="mt-3 text-text-muted">{scenario.description}</p>
        )}
      </header>

      <ScenarioClient scenario={scenario} token={token} />
    </div>
  );
}
