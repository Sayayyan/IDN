import { notFound, redirect } from "next/navigation";
import { contentApi } from "@/services/content";
import { getAuthToken } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string; lessonId: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug, lessonId } = await params;
  const locale = await getLocale();
  try {
    const lesson = await contentApi.lesson(slug, Number(lessonId));
    return { title: tx(lesson.title, locale) };
  } catch {
    return { title: locale === "id" ? "Bahan Belajar tidak ditemukan" : "Learning material not found" };
  }
}

/**
 * Legacy lesson URL. The canonical reader lives at
 * /journeys/{slug}/materials/{material}; keep old links working by resolving
 * the lesson and redirecting instead of maintaining a second reader.
 */
export default async function LegacyLessonPage({ params }: PageProps) {
  const { slug, lessonId } = await params;
  const token = await getAuthToken();
  if (!token) {
    redirect(`/login?redirect=${encodeURIComponent(`/journeys/${slug}/lessons/${lessonId}`)}`);
  }

  const lesson = await contentApi.lesson(slug, Number(lessonId)).catch(() => null);
  if (!lesson) notFound();

  redirect(`/journeys/${slug}/materials/${lesson.slug ?? lesson.id}`);
}
