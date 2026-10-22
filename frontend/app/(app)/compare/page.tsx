import Link from "next/link";
import { redirect } from "next/navigation";
import { serverFetch, getAuthToken } from "@/services/server";
import { getLocale } from "@/services/locale";
import { ApiError } from "@/services/api";
import { tx } from "@/lib/content-id";

export const dynamic = "force-dynamic";
export const metadata = { title: "Compare Cultures" };

interface ComparisonData {
  eligible: boolean;
  reason: "insufficient_progress" | "insufficient_content" | null;
  countries: Array<{ id: number; name: string; slug: string; flagEmoji: string | null }>;
  selected: { a: number | null; b: number | null };
  topics: Array<{ id: number; title: string; entries: Array<{ countryId: number; content: string; contextNote: string | null; sourceNote: string | null; materialUrl: string | null }> }>;
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ country_a?: string; country_b?: string }> }) {
  if (!await getAuthToken()) redirect("/login?redirect=/compare");
  const locale = await getLocale();
  const isId = locale === "id";
  const params = await searchParams;
  const query = new URLSearchParams({ locale });
  for (const key of ["country_a", "country_b"] as const) {
    if (params[key] && /^\d+$/.test(params[key])) query.set(key, params[key]);
  }
  let data: ComparisonData | null = null;
  let invalidPair = false;
  try {
    const response = await serverFetch<{ data: ComparisonData }>(`/culture-comparison?${query}`);
    if (!response) redirect("/login?redirect=/compare");
    data = response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 422) invalidPair = true;
    else throw error;
  }
  const selectClass = "h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-fg";
  return (
    <div className="mx-auto w-full max-w-5xl">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-coral">{isId ? "Hubungkan pemahamanmu" : "Connect what you learned"}</p>
        <h1 className="mt-2 font-heading text-2xl font-semibold text-fg sm:text-3xl">{isId ? "Bandingkan Budaya" : "Compare Cultures"}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted">{isId ? "Lihat bagaimana situasi serupa dapat dipahami dalam konteks budaya yang berbeda. Perbandingan bukan aturan universal tentang suatu negara." : "Explore how similar situations may be understood in different cultural contexts. These comparisons are not universal rules about a country."}</p>
      </header>

      {invalidPair ? (
        <section role="alert" className="rounded-lg border border-border bg-surface p-6">
          <h2 className="font-semibold text-fg">{isId ? "Pasangan budaya belum tersedia" : "This culture pair is unavailable"}</h2>
          <p className="mt-2 text-sm text-text-muted">{isId ? "Pilih dua budaya berbeda yang telah kamu pelajari dan memiliki konten perbandingan terpublikasi." : "Choose two different cultures you have learned about with published comparison content."}</p>
          <Link href="/compare" className="mt-4 inline-flex min-h-11 items-center rounded-sm font-medium text-primary hover:underline">{isId ? "Pilih ulang budaya" : "Choose cultures again"}</Link>
        </section>
      ) : !data || (!data.eligible && data.countries.length < 2) ? (
        <section className="rounded-lg border border-dashed border-border bg-surface p-6 sm:p-8">
          <h2 className="font-heading text-lg font-semibold text-fg">{isId ? "Bangun dasar sebelum membandingkan" : "Build a foundation before comparing"}</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-muted">{data?.reason === "insufficient_content"
            ? (isId ? "Konten perbandingan untuk budaya yang kamu pelajari belum cukup tersedia. Lanjutkan belajar; konten akan muncul setelah diterbitkan melalui Admin CMS." : "There is not enough published comparison content for the cultures you have learned. Keep learning; content appears after it is published through the Admin CMS.")
            : (isId ? "Selesaikan setidaknya satu Bahan Belajar pada masing-masing dari dua budaya untuk membuka perbandingan. Membuka halaman atau memulai Journey saja tidak dihitung." : "Complete at least one Learning Material in each of two cultures to unlock comparison. Opening a page or starting a Journey alone does not count.")}</p>
          <Link href="/explore" className="mt-5 inline-flex min-h-11 items-center rounded-md bg-primary px-5 text-sm font-medium text-white hover:bg-primary-dark">{isId ? "Jelajahi budaya" : "Explore cultures"}</Link>
        </section>
      ) : (
        <>
          <form action="/compare" method="get" className="mb-8 grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr_auto]">
            <div>
              <label htmlFor="country-a" className="mb-2 block text-sm font-medium text-fg">{isId ? "Budaya A" : "Culture A"}</label>
              <select name="country_a" id="country-a" defaultValue={String(data.selected.a ?? "")} className={selectClass} required>
                {data.countries.map(country => <option key={country.id} value={country.id}>{tx(country.name, locale)}</option>)}
              </select>
            </div>
            <p aria-hidden="true" className="hidden pb-3 text-sm text-text-muted sm:block">vs</p>
            <div>
              <label htmlFor="country-b" className="mb-2 block text-sm font-medium text-fg">{isId ? "Budaya B" : "Culture B"}</label>
              <select name="country_b" id="country-b" defaultValue={String(data.selected.b ?? "")} className={selectClass} required>
                {data.countries.map(country => <option key={country.id} value={country.id}>{tx(country.name, locale)}</option>)}
              </select>
            </div>
            <button type="submit" className="min-h-11 rounded-md bg-primary px-5 text-sm font-medium text-white hover:bg-primary-dark">{isId ? "Bandingkan" : "Compare"}</button>
          </form>
          {data.topics.length === 0 ? <p className="rounded-lg border border-border p-6 text-sm text-text-muted">{isId ? "Belum ada topik terpublikasi yang sama untuk pasangan ini. Coba pasangan budaya lain." : "No shared published topics for this pair yet. Try another culture pair."}</p> : (
            <div className="space-y-8">
              {data.topics.map(topic => <section key={topic.id} aria-labelledby={`topic-${topic.id}`}>
                <h2 id={`topic-${topic.id}`} className="mb-4 border-b border-border pb-3 font-heading text-lg font-semibold text-fg">{topic.title}</h2>
                <div className="grid gap-5 md:grid-cols-2">
                  {topic.entries.map(entry => {
                    const country = data.countries.find(item => item.id === entry.countryId);
                    return <article key={entry.countryId} className="min-w-0 rounded-lg border border-border bg-surface p-5">
                      <h3 className="text-sm font-semibold text-primary">{country?.flagEmoji} {country ? tx(country.name, locale) : ""}</h3>
                      <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-fg">{entry.content}</p>
                      {entry.contextNote && <p className="mt-4 whitespace-pre-line border-l-2 border-coral pl-3 text-sm leading-relaxed text-text-muted">{entry.contextNote}</p>}
                      {entry.sourceNote && <p className="mt-4 break-words text-xs leading-relaxed text-text-muted">{isId ? "Catatan sumber: " : "Source note: "}{entry.sourceNote}</p>}
                      {entry.materialUrl && <Link href={entry.materialUrl} className="mt-3 inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-primary hover:underline">{isId ? "Tinjau materi terkait" : "Review related material"}</Link>}
                    </article>;
                  })}
                </div>
              </section>)}
            </div>
          )}
          <p className="mt-8 border-t border-border pt-5 text-sm leading-relaxed text-text-muted">{isId ? "Poin utama: gaya komunikasi dapat berbeda mengikuti situasi, hubungan, usia, wilayah, dan preferensi pribadi. Gunakan perbandingan sebagai bahan refleksi, bukan untuk menggeneralisasi individu." : "Key takeaway: communication may vary with situation, relationship, age, region, and personal preference. Use comparisons for reflection, not to generalize about individuals."}</p>
        </>
      )}
    </div>
  );
}
