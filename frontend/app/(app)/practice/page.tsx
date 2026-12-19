import { LearningShortcutPage } from "@/features/journey/learning-shortcut-page";
import { getLocale } from "@/services/locale";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Latihan" : "Practice" };
}

export default function PracticePage() {
  return <LearningShortcutPage kind="practice" />;
}
