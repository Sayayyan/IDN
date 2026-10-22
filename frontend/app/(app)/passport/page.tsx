import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { requireUser, serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";

export const dynamic = "force-dynamic";
export const metadata = { title: "Paspor Budaya · CultureBridge" };

type Counts = {
  journeysCompleted: number;
  materialsCompleted: number;
  missionsCompleted: number;
  quizzesPassed: number;
};

type PassportCountry = {
  country: { id: number; name: string; slug: string; flagEmoji: string | null };
  status: "not_started" | "in_progress" | "completed";
  isActive: boolean;
  stamp: { earnedAt: string } | null;
  progress: { journeysTotal: number; journeysCompleted: number; percent: number; completed: boolean };
  counts: Counts;
  reviewUrl: string;
};

type Passport = {
  summary: Counts & { culturesExplored: number; culturePathsCompleted: number; totalXp: number };
  countries: PassportCountry[];
};

const copy = {
  id: {
    title: "Paspor Budaya",
    subtitle: "Catatan perjalanan belajarmu, satu budaya demi satu budaya.",
    edition: "CultureBridge / Dokumen belajar",
    holder: "Pemilik paspor",
    record: "Rekam perjalanan",
    intro: "Setiap cap menandai jalur budaya yang benar-benar dituntaskan. Bukan sekadar tempat yang pernah dibuka.",
    culturesExplored: "Budaya dijelajahi",
    culturePathsCompleted: "Cap diperoleh",
    journeysCompleted: "Perjalanan selesai",
    materialsCompleted: "Bahan belajar selesai",
    missionsCompleted: "Misi selesai",
    quizzesPassed: "Kuis lulus",
    totalXp: "Total XP",
    collection: "Halaman budaya",
    select: "Pilih budaya untuk melihat catatan dan mengulang pembelajaran.",
    not_started: "Belum dimulai",
    in_progress: "Sedang dipelajari",
    completed: "Jalur saat ini selesai",
    stamped: "Cap diperoleh",
    pending: "Belum ada cap",
    active: "Budaya aktif",
    details: "Lihat catatan",
    earned: "Diperoleh pada",
    noStamp: "Cap akan diperoleh setelah seluruh tahapan perjalanan wajib selesai.",
    retained: "Cap ini tetap tersimpan meskipun jalur atau budaya aktif berubah.",
    current: "Progres jalur saat ini",
    required: "perjalanan wajib selesai",
    review: "Ulangi budaya ini",
    explore: "Jelajahi budaya",
    legend: "Keterangan",
    legendStamp: "Cap diperoleh: bukti penyelesaian yang tersimpan permanen.",
    legendProgress: "Status jalur: mengikuti konten wajib yang tersedia saat ini, terpisah dari cap.",
    legendCounts: "Misi dan kuis dihitung sekali per konten, bukan per percobaan. Bahan belajar hanya dihitung setelah selesai.",
    empty: "Belum ada budaya yang tersedia. Kembali lagi saat katalog telah dipublikasikan.",
    error: "Paspor belum dapat dimuat. Coba lagi tanpa mengubah catatan belajarmu.",
    retry: "Muat ulang",
  },
  en: {
    title: "Culture Passport",
    subtitle: "A record of your learning journey, one culture at a time.",
    edition: "CultureBridge / Learning document",
    holder: "Passport holder",
    record: "Journey record",
    intro: "Every stamp marks a culture path you have truly completed. Not just somewhere you have opened.",
    culturesExplored: "Cultures explored",
    culturePathsCompleted: "Stamps earned",
    journeysCompleted: "Journeys completed",
    materialsCompleted: "Materials completed",
    missionsCompleted: "Missions completed",
    quizzesPassed: "Quizzes passed",
    totalXp: "Total XP",
    collection: "Culture pages",
    select: "Select a culture to view its record and revisit your learning.",
    not_started: "Not started",
    in_progress: "In progress",
    completed: "Current path completed",
    stamped: "Stamp earned",
    pending: "No stamp yet",
    active: "Active culture",
    details: "View record",
    earned: "Earned on",
    noStamp: "Complete every stage of the required journeys to earn this stamp.",
    retained: "This stamp stays in your passport even when the path or active culture changes.",
    current: "Current path progress",
    required: "required journeys completed",
    review: "Review this culture",
    explore: "Explore cultures",
    legend: "Reading your passport",
    legendStamp: "Stamp earned: a permanently recorded completion.",
    legendProgress: "Path status: reflects the required content available now, independently of your stamp.",
    legendCounts: "Missions and quizzes count once per content item, not per attempt. Materials count only after completion.",
    empty: "No cultures are available yet. Return when the catalog is published.",
    error: "Your passport could not be loaded. Try again without changing your learning record.",
    retry: "Reload",
  },
};

const countKeys = ["journeysCompleted", "materialsCompleted", "missionsCompleted", "quizzesPassed"] as const;
const summaryKeys = ["culturesExplored", "culturePathsCompleted", ...countKeys, "totalXp"] as const;
const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

export default async function PassportPage() {
  const locale = await getLocale();
  const text = copy[locale];
  const user = await requireUser();
  let response: { data: Passport } | null;
  try {
    response = await serverFetch<{ data: Passport }>("/me/passport");
  } catch {
    return (
      <div className="w-full">
        <DashboardHeader title={text.title} subtitle={text.subtitle} />
        <div role="alert" className="rounded-2xl border border-border bg-surface p-8">
          <p className="text-sm text-muted">{text.error}</p>
          <Link href="/passport" className={`mt-5 inline-flex min-h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-white ${focus}`}>{text.retry}</Link>
        </div>
      </div>
    );
  }
  if (!response) redirect("/login");

  const passport = response.data;
  const name = user.profile?.displayName || user.name;
  const number = new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US");
  const date = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });

  return (
    <div className="w-full pb-10">
      <DashboardHeader title={text.title} subtitle={text.subtitle} />
      <section aria-labelledby="passport-holder" className="relative overflow-hidden rounded-2xl border border-[#36415b] bg-[#15233d] p-6 text-[#f6f1e7] dark:border-[#465574] dark:bg-[#1b2a47] sm:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full border border-[#b99a5c]/25 p-3">
          <div className="h-full rounded-full border border-dashed border-[#b99a5c]/30" />
        </div>
        <p className="relative text-[10px] font-semibold uppercase tracking-[0.2em] text-[#dcc28c]">{text.edition}</p>
        <div className="relative mt-8 grid gap-7 md:grid-cols-2 md:gap-12">
          <div>
            <p className="text-xs text-[#d6dce6]">{text.holder}</p>
            <h2 id="passport-holder" className="mt-2 break-words font-heading text-2xl font-semibold sm:text-3xl">{name}</h2>
            <p className="mt-3 break-all text-xs text-[#d6dce6]">{user.email}</p>
          </div>
          <div className="border-t border-white/15 pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#dcc28c]">{text.record}</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#e1e5ed]">{text.intro}</p>
          </div>
        </div>
      </section>

      <dl aria-label={text.record} className="my-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3 xl:grid-cols-7">
        {summaryKeys.map((key) => (
          <div key={key} className="bg-[#f7f4ee] p-4 dark:bg-surface-elevated sm:p-5">
            <dt className="text-xs leading-relaxed text-muted">{text[key]}</dt>
            <dd className="mt-2 text-2xl font-semibold tabular-nums text-[#15233d] dark:text-fg">{number.format(passport.summary[key])}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="culture-pages" className="mt-10">
        <h2 id="culture-pages" className="font-heading text-xl font-semibold text-fg">{text.collection}</h2>
        <p className="mt-2 text-sm text-muted">{text.select}</p>
        {passport.countries.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-border-strong p-8 text-sm text-muted">
            <p>{text.empty}</p>
            <Link href="/explore" className={`mt-4 inline-flex min-h-11 items-center rounded-md px-2 font-semibold text-primary ${focus}`}>{text.explore}</Link>
          </div>
        ) : (
          <div className="mt-6 grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
            {passport.countries.map((entry) => {
              const countryName = tx(entry.country.name, locale);
              const earnedAt = entry.stamp ? new Date(entry.stamp.earnedAt) : null;
              return (
                <details key={entry.country.id} className="group overflow-hidden rounded-2xl border border-border bg-[#fbf9f4] dark:bg-surface-elevated">
                  <summary aria-controls={`passport-country-${entry.country.id}`} className={`min-h-11 cursor-pointer list-none rounded-2xl p-5 [&::-webkit-details-marker]:hidden ${focus}`}>
                    <div className="flex items-start justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block text-xs text-muted">{text[entry.status]}</span>
                        <span className="mt-1 block break-words font-heading text-lg font-semibold text-fg">{countryName}</span>
                      </span>
                      {entry.isActive && <span className="shrink-0 rounded-full border border-border-strong px-2 py-1 text-[10px] font-semibold text-fg">{text.active}</span>}
                    </div>
                    <div className={`mx-auto my-6 flex h-36 w-36 flex-col items-center justify-center gap-2 rounded-full border-[3px] border-double text-center ${entry.stamp ? "border-[#9d792f] text-[#765818] dark:border-[#d5b46e] dark:text-[#e5ca90]" : "border-border-strong text-muted"}`}>
                      <span aria-hidden="true" className="text-3xl">{entry.country.flagEmoji || "◎"}</span>
                      <span className="max-w-28 text-[10px] font-bold uppercase leading-relaxed tracking-widest">{entry.stamp ? text.stamped : text.pending}</span>
                      {earnedAt && <time dateTime={entry.stamp!.earnedAt} className="text-[10px] tabular-nums">{date.format(earnedAt)}</time>}
                    </div>
                    <span className="flex min-h-11 items-center justify-between border-t border-border pt-3 text-xs font-semibold text-fg">
                      {text.details}<span aria-hidden="true" className="text-lg group-open:rotate-45">+</span>
                    </span>
                  </summary>
                  <div id={`passport-country-${entry.country.id}`} className="border-t border-border px-5 pb-5 pt-4">
                    {entry.stamp && earnedAt ? (
                      <div className="text-xs leading-relaxed text-muted">
                        <p className="font-semibold text-fg">{text.earned} <time dateTime={entry.stamp.earnedAt}>{date.format(earnedAt)}</time></p>
                        <p className="mt-2">{text.retained}</p>
                      </div>
                    ) : <p className="text-xs leading-relaxed text-muted">{text.noStamp}</p>}
                    <div className="mt-5">
                      <p className="text-xs font-semibold text-fg">{text.current}</p>
                      <p className="mt-1 text-xs text-muted">{number.format(entry.progress.journeysCompleted)} / {number.format(entry.progress.journeysTotal)} {text.required} · {number.format(entry.progress.percent)}%</p>
                      <progress value={entry.progress.percent} max={100} aria-label={`${countryName}: ${text.current}`} className="mt-3 h-2 w-full overflow-hidden rounded-full accent-[#9d792f] dark:accent-[#d5b46e]" />
                    </div>
                    <dl className="mt-5 space-y-2">
                      {countKeys.map((key) => (
                        <div key={key} className="flex items-baseline justify-between gap-3 text-xs">
                          <dt className="text-muted">{text[key]}</dt>
                          <dd className="font-semibold tabular-nums text-fg">{number.format(entry.counts[key])}</dd>
                        </div>
                      ))}
                    </dl>
                    <Link href={entry.reviewUrl} className={`mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border-strong px-4 text-sm font-semibold text-fg transition-colors hover:bg-surface-elevated ${focus}`}>{text.review}</Link>
                  </div>
                </details>
              );
            })}
          </div>
        )}
      </section>

      <aside aria-labelledby="passport-legend" className="mt-8 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <h2 id="passport-legend" className="text-sm font-semibold text-fg">{text.legend}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-relaxed text-muted">
          <li>{text.legendStamp}</li>
          <li>{text.legendProgress}</li>
          <li>{text.legendCounts}</li>
        </ul>
      </aside>
    </div>
  );
}
