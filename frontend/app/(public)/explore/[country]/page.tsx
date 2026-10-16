import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { contentApi } from "@/services/content";
import type { Country, Journey } from "@/types";
import { getLocale } from "@/services/locale";
import { getAuthToken } from "@/services/server";
import { labelDifficulty } from "@/lib/labels";
import { tx } from "@/lib/content-id";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ country: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { country: slug } = await params;
  try {
    const country = await contentApi.country(slug);
    const locale = await getLocale();
    return {
      title: tx(country.name, locale),
      description: tx(country.introduction, locale)?.slice(0, 160),
    };
  } catch {
    const locale = await getLocale();
    return { title: locale === "id" ? "Negara tidak ditemukan" : "Country not found" };
  }
}

export default async function CountryPage({ params }: PageProps) {
  const { country: slug } = await params;
  const locale = await getLocale();
  const isId = locale === "id";
  const isLoggedIn = !!(await getAuthToken());

  let country: Country;
  try {
    country = await contentApi.country(slug);
  } catch {
    notFound();
  }

  const journeys: Journey[] = country.journeys ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
      <nav aria-label={isId ? "Navigasi remah" : "Breadcrumb"} className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-text-muted">
          <li>
            <Link href={isLoggedIn ? "/explore" : "/#cultures"} className="hover:text-fg">{isId ? "Jelajah" : "Explore"}</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-fg">{tx(country.name, locale)}</li>
        </ol>
      </nav>

      <header className="mb-10 flex items-start gap-4">
        <span className="text-5xl" aria-hidden="true">{country.flagEmoji}</span>
        <div className="flex-1">
          <h1 className="font-heading text-3xl font-semibold text-fg sm:text-4xl">
            {tx(country.name, locale)}
          </h1>
          <p className="mt-3 max-w-2xl text-text-muted">{tx(country.introduction, locale)}</p>
        </div>
      </header>

      <section aria-labelledby="topics-title" className="mb-10 border-y border-border py-6">
        <h2 id="topics-title" className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-subtle">
          {isId ? "Topik budaya utama" : "Key cultural topics"}
        </h2>
        <div className="flex flex-wrap gap-2">
          {tx(country.keyTopics ?? [], locale).map((topic, i) => (
            <Badge key={`${topic}-${i}`} variant="primary">{topic}</Badge>
          ))}
        </div>
      </section>

      <section aria-labelledby="journeys-title">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 id="journeys-title" className="font-heading text-2xl font-semibold text-fg">
              {isId ? `Perjalanan di ${tx(country.name, locale)}` : `Journeys in ${country.name}`}
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              {journeys.length} {isId ? "perjalanan tersedia" : `${journeys.length === 1 ? "journey" : "journeys"} available`}
            </p>
          </div>
        </div>

        {journeys.length === 0 ? (
          <div className="rounded-md border border-border p-8 text-center text-sm text-text-muted">
            {isId ? "Belum ada perjalanan yang diterbitkan untuk budaya ini." : "No journeys published yet for this culture."}
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
            {journeys.map((journey) => (
              <li key={journey.id}>
                <Link
                  href={`/journeys/${journey.slug}`}
                  className="flex flex-col gap-2 p-5 transition-colors hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading text-base font-semibold text-fg">
                        {tx(journey.title, locale)}
                      </h3>
                      <Badge variant="outline">{labelDifficulty(journey.difficulty, locale)}</Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-text-muted">
                      {tx(journey.description, locale)}
                    </p>
                    <p className="mt-2 text-xs text-text-subtle">
                      {journey.lessonCount ?? 0} {isId ? "pelajaran" : "lessons"} · {journey.xpReward} XP
                    </p>
                  </div>
                  <span className="text-sm font-medium text-primary sm:ml-4">
                    {isId ? "Mulai" : "Start"} →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Progress CTA for guests; direct links for signed-in users. */}
      <div className="mt-12 rounded-md border border-dashed border-border p-6 text-center">
        {isLoggedIn ? (
          <>
            <p className="text-sm text-text-muted">
              {isId
                ? `Ingin mencatat progres Anda di ${tx(country.name, locale)}? Buka salah satu perjalanan di atas, atau lihat ringkasan di Jejak Budaya.`
                : `Want to track your progress across ${country.name}? Open one of the journeys above, or see the summary in your Culture Passport.`}
            </p>
            <div className="mt-3 flex justify-center gap-3">
              <Link href="/passport">
                <Button size="sm">{isId ? "Buka Jejak Budaya" : "Open Culture Passport"}</Button>
              </Link>
              <Link href="/my-learning">
                <Button variant="outline" size="sm">{isId ? "Perjalanan Saya" : "My Learning"}</Button>
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-text-muted">
              {isId ? `Ingin mencatat progres Anda di ${tx(country.name, locale)}?` : `Want to track your progress across ${country.name}?`}
            </p>
            <div className="mt-3 flex justify-center gap-3">
              <Link href="/register">
                <Button size="sm">{isId ? "Buat akun gratis" : "Create free account"}</Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="sm">{isId ? "Masuk" : "Login"}</Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
