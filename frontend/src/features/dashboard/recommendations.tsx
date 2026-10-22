import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { tx, txCat } from "@/lib/content-id";
import type { Locale } from "@/lib/locale";
import type { Journey, LearningGoal } from "@/types";

export interface LearningRecommendation {
  journey: Journey;
  reasons: string[];
  goal: LearningGoal | null;
  actionUrl: string;
  action: "continue" | "start" | "preview";
}

export interface LearningRecommendations {
  learningGoal: LearningGoal | null;
  items: LearningRecommendation[];
}

const goals = {
  study: { id: "Studi", en: "Study" },
  travel: { id: "Perjalanan wisata", en: "Travel" },
  friends: { id: "Berteman", en: "Make friends" },
  cultural_exploration: { id: "Eksplorasi budaya", en: "Cultural exploration" },
};

export function RecommendedJourneys({ data, locale }: { data: LearningRecommendations; locale: Locale }) {
  const isId = locale === "id";
  const reasons: Record<string, string> = {
    active_culture: isId ? "Melanjutkan budaya aktifmu." : "Continue exploring your active culture.",
    culture_interest: isId ? "Sesuai minat budaya yang kamu pilih." : "Matches your saved culture interests.",
    explore: isId ? "Pilihan berikutnya dari katalog pembelajaran." : "A next step from the learning catalog.",
  };
  if (!data.items.length) return (
    <p className="text-sm leading-relaxed text-text-muted">{isId ? "Belum ada rekomendasi baru. Lanjutkan perjalanan aktif atau jelajahi budaya berikutnya." : "No new recommendations yet. Continue your active journey or explore another culture."} <Link href="/continue" className="font-medium text-primary hover:underline">{isId ? "Lanjutkan belajar" : "Continue learning"}</Link></p>
  );
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {data.items.slice(0, 3).map(({ journey, reasons: codes, goal, actionUrl, action }) => (
        <li key={journey.id} className="flex flex-col rounded-lg border border-border bg-surface p-5">
          {journey.country && <p className="text-xs text-text-muted">{journey.country.flagEmoji} {tx(journey.country.name, locale)}</p>}
          <h3 className="mt-2 font-heading text-base font-semibold text-fg">{tx(journey.title, locale)}</h3>
          {journey.category && <p className="mt-1 text-xs text-text-muted">{txCat(journey.category.name, locale)}</p>}
          <div className="my-4 space-y-2 text-xs leading-relaxed text-text-muted">
            {codes.map((code) => <p key={code}>{code === "learning_goal" && goal
              ? (isId ? `Direkomendasikan karena tujuan belajarmu: ${goals[goal][locale]}.` : `Recommended because your learning goal is ${goals[goal][locale]}.`)
              : reasons[code] ?? (isId ? "Pilihan dari jalur belajarmu." : "Selected for your learning path.")}</p>)}
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
            <Badge variant="outline">{journey.difficulty === "beginner" ? (isId ? "Pemula" : "Beginner") : journey.difficulty}</Badge>
            <Link href={actionUrl} className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-primary hover:underline">
              {action === "preview" ? (isId ? "Pratinjau Journey" : "Preview Journey") : action === "continue" ? (isId ? "Lanjutkan" : "Continue") : (isId ? "Lihat Journey" : "View Journey")}
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
