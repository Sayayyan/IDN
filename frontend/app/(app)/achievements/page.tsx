import { redirect } from "next/navigation";
import { getAuthToken } from "@/services/server";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = { title: "Achievements" };

export default async function AchievementsPage() {
  const token = await getAuthToken();
  if (!token) redirect("/login");

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-8">
        <h1 className="font-heading text-2xl font-semibold text-fg">Achievements</h1>
        <p className="mt-1 text-sm text-text-muted">
          Recognize milestones in your cross-cultural journey.
        </p>
      </header>

      <EmptyState
        title="Your first achievement is waiting"
        description="Complete a journey, scenario, or quiz to start earning badges."
        action={
          <Link href="/explore">
            <Button size="sm">Begin a journey</Button>
          </Link>
        }
      />
    </div>
  );
}
