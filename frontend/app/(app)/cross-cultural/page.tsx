import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { buttonLinkClasses } from "@/components/ui/button";
import { serverFetch, getAuthToken } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import { cn } from "@/lib/utils";
import type { ChallengeCatalogueItem, PairCountry } from "@/features/cross-cultural/types";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Tantangan Lintas Budaya" : "Cross-Cultural Challenge" };
}

function CountryStack({ countryA, countryB, isId }: { countryA: PairCountry | null; countryB: PairCountry | null; isId: boolean }) {
  return (
    <p className="min-w-0 break-words text-sm font-semibold text-fg">
      <span aria-hidden="true">{countryA?.flagEmoji}</span> {tx(countryA?.name, isId ? "id" : "en")}
      <span aria-hidden="true" className="mx-2 text-text-muted">×</span>
      <span aria-hidden="true">{countryB?.flagEmoji}</span> {tx(countryB?.name, isId ? "id" : "en")}
    </p>
  );
}

function StatusBadge({ status, isId }: { status: ChallengeCatalogueItem["status"]; isId: boolean }) {
  const label = status === "completed" ? (isId ? "SELESAI" : "COMPLETED") : status === "available" ? (isId ? "TERSEDIA" : "AVAILABLE") : (isId ? "BELUM TERBUKA" : "LOCKED");
  return (
    <span
      className={cn(
        "shrink-0 rounded-sm border px-2 py-0.5 text-[10px] font-semibold tracking-widest",
        status === "completed" && "border-primary text-primary",
        status === "available" && "border-border-strong text-fg",
        status === "locked" && "border-border text-text-muted"
      )}
    >
      {label}
    </span>
  );
}

function ChallengeCard({ item, isId }: { item: ChallengeCatalogueItem; isId: boolean }) {
  return (
    <article className="min-w-0 rounded-lg border border-border bg-[#fbf9f4] p-5 dark:bg-surface-elevated">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <CountryStack countryA={item.countryA} countryB={item.countryB} isId={isId} />
        <StatusBadge status={item.status} isId={isId} />
      </div>
      {item.title && <h3 className="mt-2 break-words font-heading text-lg font-semibold text-fg">{item.title}</h3>}
      <p className="mt-1 text-xs text-text-muted">
        {item.situationCount} {isId ? "situasi" : "situations"} · {isId ? `±${item.estimatedMinutes} menit` : `about ${item.estimatedMinutes} min`}
      </p>
      {item.unlocked ? (
        <Link href={`/cross-cultural/${item.slug}`} className={cn(buttonLinkClasses.primary, "mt-4 inline-flex min-h-11 px-5")}>
          {item.status === "completed"
            ? (isId ? "Tinjau Tantangan" : "Review Challenge")
            : (isId ? "Mulai Tantangan" : "Start Challenge")}
        </Link>
      ) : (
        <p className="mt-4 text-xs leading-relaxed text-text-muted">
          {isId
            ? "Terbuka setelah Perjalanan Budaya wajib kedua negara ini selesai."
            : "Opens once the required Culture Paths of both countries are completed."}
        </p>
      )}
    </article>
  );
}

export default async function CrossCulturalPage() {
  if ((await getAuthToken()) === null) redirect("/login?redirect=/cross-cultural");
  const locale = await getLocale();
  const isId = locale === "id";
  const response = await serverFetch<{ data: { challenges: ChallengeCatalogueItem[] } }>(`/cross-cultural?locale=${locale}`);
  if (!response) redirect("/login?redirect=/cross-cultural");
  const challenges = response.data.challenges ?? [];
  const completed = challenges.filter((item) => item.status === "completed");
  const available = challenges.filter((item) => item.status === "available");
  const locked = challenges.filter((item) => item.status === "locked");

  return (
    <div className="mx-auto w-full max-w-5xl pb-10">
      <DashboardHeader
        kicker={isId ? "Terapkan apa yang sudah kamu pelajari" : "Apply what you have learned"}
        title={isId ? "Tantangan Lintas Budaya" : "Cross-Cultural Challenge"}
        subtitle={
          isId
            ? "Gunakan bahasa dan pemahaman budaya yang sudah kamu pelajari untuk menghadapi situasi ketika dua budaya bertemu."
            : "Use the language and cultural understanding you have learned when two cultures meet."
        }
      />

      {challenges.length === 0 ? (
        <section className="rounded-lg border border-dashed border-border bg-surface p-6 sm:p-8">
          <h2 className="font-heading text-lg font-semibold text-fg">{isId ? "Hubungkan Dua Budaya" : "Connect Two Cultures"}</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-muted">
            {isId
              ? "Selesaikan pembelajaran pada dua budaya untuk membuka Tantangan Lintas Budaya. Kamu akan belajar bagaimana bahasa dan kebiasaan berubah ketika dua budaya bertemu."
              : "Complete learning in two cultures to open the Cross-Cultural Challenge. You will learn how language and habits change when two cultures meet."}
          </p>
          <Link href="/explore" className={cn(buttonLinkClasses.primary, "mt-5 px-5")}>
            {isId ? "Jelajahi Budaya" : "Explore Cultures"}
          </Link>
        </section>
      ) : (
        <div className="space-y-8">
          {[
            { id: "available", items: available, label: isId ? "Tersedia" : "Available" },
            { id: "completed", items: completed, label: isId ? "Selesai" : "Completed" },
            { id: "locked", items: locked, label: isId ? "Belum Terbuka" : "Not Open Yet" },
          ].map((section) =>
            section.items.length === 0 ? null : (
              <section key={section.id} aria-labelledby={`cc-section-${section.id}`}>
                <h2 id={`cc-section-${section.id}`} className="mb-3 border-b border-border pb-2 font-heading text-lg font-semibold text-fg">
                  {section.label}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {section.items.map((item) => (
                    <ChallengeCard key={item.id} item={item} isId={isId} />
                  ))}
                </div>
              </section>
            )
          )}
        </div>
      )}
    </div>
  );
}
