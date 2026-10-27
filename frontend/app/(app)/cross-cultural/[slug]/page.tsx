import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { serverFetch, getAuthToken } from "@/services/server";
import { getLocale } from "@/services/locale";
import { ApiError } from "@/services/api";
import { buttonLinkClasses } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { tx } from "@/lib/content-id";
import { CrossCulturalPlayer } from "@/features/cross-cultural/player";
import type { CrossCulturalChallenge } from "@/features/cross-cultural/types";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Tantangan Lintas Budaya" : "Cross-Cultural Challenge" };
}

async function loadChallenge(slug: string, locale: string): Promise<CrossCulturalChallenge | null> {
  const response = await serverFetch<{ data: CrossCulturalChallenge }>(
    `/cross-cultural/${slug}?locale=${locale}`,
    {},
    { throwOnForbidden: true }
  );
  return response?.data ?? null;
}

export default async function ChallengePage({ params }: { params: Promise<{ slug: string }> }) {
  if ((await getAuthToken()) === null) redirect("/login?redirect=/cross-cultural");
  const locale = await getLocale();
  const isId = locale === "id";
  const { slug } = await params;

  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(isId ? "Tantangan tidak ditemukan." : "Challenge not found.");
  }

  let challenge: CrossCulturalChallenge | null = null;
  let locked = false;
  try {
    challenge = await loadChallenge(slug, locale);
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) locked = true;
    else throw error;
  }

  if (!challenge && !locked) {
    throw new Error(isId ? "Tantangan tidak ditemukan." : "Challenge not found.");
  }

  if (!challenge) {
    return (
      <div className="mx-auto min-w-0 w-full max-w-2xl break-words pb-10">
        <section className="rounded-lg border border-dashed border-border bg-surface p-6 sm:p-8">
          <h1 className="font-heading text-lg font-semibold text-fg">{isId ? "Belum Terbuka" : "Not Open Yet"}</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-muted">
            {isId
              ? "Selesaikan Perjalanan Budaya pada kedua negara yang berpasangan untuk membuka tantangan ini."
              : "Complete the Culture Paths of both paired countries to open this challenge."}
          </p>
          <Link href="/explore" className={cn(buttonLinkClasses.primary, "mt-5 px-5")}>
            {isId ? "Lihat Perjalanan Budaya" : "View Culture Paths"}
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto min-w-0 w-full max-w-3xl break-words pb-10">
      <DashboardHeader
        kicker={`${tx(challenge.countryA?.name, locale)} × ${tx(challenge.countryB?.name, locale)}`}
        title={isId ? "Tantangan Lintas Budaya" : "Cross-Cultural Challenge"}
        subtitle={
          isId
            ? "Bacakan situasinya, pilih reaksi yang paling sesuai, dan baca umpan baliknya."
            : "Read each situation, pick the response that fits best, and read the feedback."
        }
      />
      <CrossCulturalPlayer challenge={challenge} />
    </div>
  );
}
