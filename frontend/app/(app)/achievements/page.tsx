import { redirect } from "next/navigation";
import { getAuthToken } from "@/services/server";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { getLocale } from "@/services/locale";

export const dynamic = "force-dynamic";

export const metadata = { title: "Achievements" };

export default async function AchievementsPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const token = await getAuthToken();
  if (!token) redirect("/login");

  return (
    <div className="flex min-h-[calc(100vh-8rem)] w-full flex-col">
      <header className="mb-8">
        <h1 className="font-heading text-2xl font-semibold text-fg">{isId ? "Pencapaian" : "Achievements"}</h1>
        <p className="mt-1 text-sm text-text-muted">
          {isId ? "Lihat pencapaian dalam perjalanan lintas budaya Anda." : "Recognize milestones in your cross-cultural journey."}
        </p>
      </header>

      <EmptyState
        className="flex-1 rounded-md border border-border bg-surface"
        title={isId ? "Pencapaian pertama Anda menanti" : "Your first achievement is waiting"}
        description={isId ? "Selesaikan perjalanan, skenario, atau kuis untuk mulai mendapatkan lencana." : "Complete a journey, scenario, or quiz to start earning badges."}
        action={
          <Link href="/explore">
            <Button size="sm">{isId ? "Mulai perjalanan" : "Begin a journey"}</Button>
          </Link>
        }
      />
    </div>
  );
}
