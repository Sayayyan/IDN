import { LearningShortcutPage } from "@/features/journey/learning-shortcut-page";
import { getLocale } from "@/services/locale";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Bahan Belajar" : "Learning Materials" };
}

export default function MaterialsPage() {
  return <LearningShortcutPage kind="materials" />;
}
