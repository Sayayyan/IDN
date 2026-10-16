import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuthToken } from "@/services/server";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { getLocale } from "@/services/locale";

export const dynamic = "force-dynamic";

export const metadata = { title: "Cultural Progress" };

export default async function CulturalProgressPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");

  return (
    <div className="flex min-h-[calc(100vh-8rem)] w-full flex-col">
      <header className="mb-8 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">{isId ? "Jejak Budaya" : "Cultural Progress"}</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold text-fg">{isId ? "Perjalanan Budaya Anda" : "Your Cultural Journey"}</h1>
        <p className="mt-2 text-sm text-text-muted">
          {isId ? "Lihat budaya yang telah Anda jelajahi, perjalanan yang diselesaikan, dan awareness yang berkembang." : "See the cultures you have explored, journeys completed, and awareness you have developed."}
        </p>
      </header>

      <section className="mb-10 grid gap-4 sm:grid-cols-3">
        <div className="border-l-2 border-primary/40 pl-4">
          <p className="text-xs uppercase text-text-subtle">{isId ? "Budaya" : "Cultures"}</p>
          <p className="font-heading text-2xl font-semibold text-fg">0</p>
        </div>
        <div className="border-l-2 border-primary/40 pl-4">
          <p className="text-xs uppercase text-text-subtle">{isId ? "Perjalanan" : "Journeys"}</p>
          <p className="font-heading text-2xl font-semibold text-fg">0</p>
        </div>
        <div className="border-l-2 border-accent pl-4">
          <p className="text-xs uppercase text-text-subtle">Total XP</p>
          <p className="font-heading text-2xl font-semibold text-fg">0</p>
        </div>
      </section>

      <EmptyState
        className="flex-1 rounded-md border border-border bg-surface"
        title={isId ? "Belum ada pencapaian budaya" : "No cultural milestones yet"}
        description={isId ? "Selesaikan perjalanan budaya untuk mencatat pencapaian pertama Anda." : "Complete a cultural journey to record your first milestone."}
        action={
          <Link href="/explore">
            <Button size="sm">{isId ? "Mulai menjelajah" : "Start exploring"}</Button>
          </Link>
        }
      />
    </div>
  );
}
