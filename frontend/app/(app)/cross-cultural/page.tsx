import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { buttonLinkClasses } from "@/components/ui/button";
import { serverFetch, getAuthToken } from "@/services/server";
import { getLocale } from "@/services/locale";
import { cn } from "@/lib/utils";
import { MissionBoard } from "@/features/cross-cultural/mission-board";
import type { ChallengeCatalogueItem } from "@/features/cross-cultural/types";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Misi Budaya" : "Culture Missions" };
}

export default async function CrossCulturalPage() {
  if ((await getAuthToken()) === null) redirect("/login?redirect=/cross-cultural");
  const locale = await getLocale();
  const isId = locale === "id";
  const response = await serverFetch<{ data: { challenges: ChallengeCatalogueItem[] } }>(`/cross-cultural?locale=${locale}`);
  if (!response) redirect("/login?redirect=/cross-cultural");
  const missions = response.data.challenges ?? [];

  return (
    <div className="mx-auto w-full max-w-6xl pb-10">
      <DashboardHeader
        kicker={isId ? "Pilih misi, kerjakan, kumpulkan stempel" : "Pick a mission, complete it, collect stamps"}
        title={isId ? "Misi Budaya" : "Culture Missions"}
        subtitle={
          isId
            ? "Misi lintas budaya dalam tiga kategori: Teknologi, Bahasa, dan Kepemimpinan. Setiap misi selesai memberi XP dan stempel di paspormu."
            : "Cross-cultural missions in three tracks: Technology, Language, and Leadership. Every finished mission adds XP and a stamp to your passport."
        }
      />

      {missions.length === 0 ? (
        <section className="rounded-lg border border-dashed border-border bg-surface p-6 sm:p-8">
          <h2 className="font-heading text-lg font-semibold text-fg">{isId ? "Belum ada misi" : "No missions yet"}</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-muted">
            {isId
              ? "Misi akan muncul di sini setelah diterbitkan oleh pengurus. Sambil menunggu, jelajahi budaya yang tersedia."
              : "Missions appear here once they are published. Meanwhile, explore the available cultures."}
          </p>
          <Link href="/explore" className={cn(buttonLinkClasses.primary, "mt-5 px-5")}>
            {isId ? "Jelajahi Budaya" : "Explore Cultures"}
          </Link>
        </section>
      ) : (
        <MissionBoard missions={missions} isId={isId} />
      )}
    </div>
  );
}
