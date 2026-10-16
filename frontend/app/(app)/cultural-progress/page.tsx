import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuthToken } from "@/services/server";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata = { title: "Cultural Progress" };

export default async function CulturalProgressPage() {
  const token = await getAuthToken();
  if (!token) redirect("/login");

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-8 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">Cultural Progress</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold text-fg">Your Cultural Journey</h1>
        <p className="mt-2 text-sm text-text-muted">
          See the cultures you have explored, journeys completed, and awareness you have developed.
        </p>
      </header>

      <section className="mb-10 grid gap-4 sm:grid-cols-3">
        <div className="border-l-2 border-primary/40 pl-4">
          <p className="text-xs uppercase text-text-subtle">Cultures</p>
          <p className="font-heading text-2xl font-semibold text-fg">0</p>
        </div>
        <div className="border-l-2 border-primary/40 pl-4">
          <p className="text-xs uppercase text-text-subtle">Journeys</p>
          <p className="font-heading text-2xl font-semibold text-fg">0</p>
        </div>
        <div className="border-l-2 border-accent pl-4">
          <p className="text-xs uppercase text-text-subtle">Total XP</p>
          <p className="font-heading text-2xl font-semibold text-fg">0</p>
        </div>
      </section>

      <EmptyState
        title="No cultural milestones yet"
        description="Complete a cultural journey to record your first milestone."
        action={
          <Link href="/explore">
            <Button size="sm">Start exploring</Button>
          </Link>
        }
      />
    </div>
  );
}
