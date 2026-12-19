import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { BookOpenIcon, ClipboardCheckIcon } from "@/components/ui/icons";
import { getLatestLearningJourney } from "@/services/learning-entry";
import { getLocale } from "@/services/locale";

type LearningShortcutKind = "materials" | "practice";

/**
 * Shared landing page for the sidebar shortcuts. If the learner has a
 * journey in progress (or paused), go straight to its materials/practice;
 * otherwise explain how to start one.
 */
export async function LearningShortcutPage({ kind }: { kind: LearningShortcutKind }) {
  const journey = await getLatestLearningJourney();
  if (journey) redirect(`/journeys/${journey.slug}/${kind}`);

  const locale = await getLocale();
  const isId = locale === "id";
  const title = kind === "materials"
    ? (isId ? "Bahan Belajar" : "Learning Materials")
    : (isId ? "Latihan" : "Practice");

  return (
    <div className="flex w-full flex-1 flex-col">
      <DashboardHeader title={title} />
      <EmptyState
        className="flex-1 surface-paper rounded-lg"
        icon={
          kind === "materials"
            ? <BookOpenIcon className="h-5 w-5" />
            : <ClipboardCheckIcon className="h-5 w-5" />
        }
        title={isId ? "Belum ada perjalanan aktif" : "No active journey"}
        description={
          isId
            ? "Mulai perjalanan budaya terlebih dahulu untuk membuka bahan belajar dan latihan."
            : "Start a cultural journey first to open learning materials and practice."
        }
        action={
          <Link href="/explore">
            <Button size="sm">{isId ? "Jelajahi Budaya" : "Explore Cultures"}</Button>
          </Link>
        }
      />
    </div>
  );
}
