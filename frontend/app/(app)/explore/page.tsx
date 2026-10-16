import Link from "next/link";
import { contentApi } from "@/services/content";
import { getLocale } from "@/services/locale";
import { EmptyState } from "@/components/ui/empty-state";
import type { Country } from "@/types";

export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  const locale = await getLocale();
  const isId = locale === "id";

  let countries: Country[] = [];
  let loadError = false;
  try {
    countries = await contentApi.countries(true);
  } catch {
    loadError = true;
  }

  return (
    <div className="flex w-full flex-col">
      <header className="mb-8 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          {isId ? "Jelajah Budaya" : "Explore Cultures"}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold text-fg">
          {isId ? "Budaya mana yang ingin kamu pahami?" : "Which culture do you want to understand?"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-text-muted">
          {isId
            ? "Pilih sebuah negara untuk mulai mempelajari bahasa dalam konteks budayanya."
            : "Choose a country to start learning language within its cultural context."}
        </p>
      </header>

      {loadError ? (
        <div role="alert" className="rounded-md border border-border bg-surface p-6 text-sm text-text-muted">
          {isId
            ? "Budaya belum dapat dimuat. Pastikan layanan backend aktif, lalu muat ulang halaman ini."
            : "Cultures could not be loaded. Make sure the backend service is running, then refresh this page."}
        </div>
      ) : countries.length === 0 ? (
        <EmptyState
          title={isId ? "Belum ada budaya" : "No cultures yet"}
          description={
            isId
              ? "Budaya yang dipublikasikan akan muncul di sini."
              : "Published cultures will appear here."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {countries.map((country) => {
            const description =
              country.introduction.length > 140
                ? `${country.introduction.slice(0, 140).trim()}…`
                : country.introduction;
            return (
              <Link
                key={country.id}
                href={`/explore/${country.slug}`}
                className="group flex flex-col rounded-md border border-border bg-surface p-6 transition-colors hover:border-primary/40 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-3xl" aria-hidden="true">
                    {country.flagEmoji}
                  </span>
                  <span className="text-xs font-medium text-text-subtle">
                    {country.journeyCount ?? 0}{" "}
                    {isId ? "perjalanan" : "journeys"}
                  </span>
                </div>
                <h2 className="font-heading text-lg font-semibold text-fg">
                  {country.name}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-text-muted">
                  {description}
                </p>
                {(country.keyTopics ?? []).length > 0 && (
                  <p className="mt-4 text-xs text-text-subtle">
                    {(country.keyTopics ?? []).slice(0, 3).join(" · ")}
                  </p>
                )}
                <span className="mt-4 text-sm font-medium text-primary transition-transform group-hover:translate-x-1">
                  {isId ? "Jelajah" : "Explore"} →
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
