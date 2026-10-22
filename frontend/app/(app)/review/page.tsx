import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthToken, serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";

export const dynamic = "force-dynamic";

interface ReviewItem {
  key: string;
  title: string;
  reason: "quiz_mistakes" | "mission_feedback" | "unfinished_material";
  weakCount: number;
  url: string;
  journeyTitle: string;
  countryName: string;
  sourceUrl?: string;
}

interface ReviewResponse {
  data: { items: ReviewItem[]; total: number };
}

const actionClass =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Pusat Ulasan" : "Review Center" };
}

export default async function ReviewPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  if (!(await getAuthToken())) redirect("/login?redirect=/review");

  let response: ReviewResponse | null = null;
  let failed = false;
  try {
    response = await serverFetch<ReviewResponse>("/me/review");
  } catch {
    failed = true;
  }
  if (!failed && !response) redirect("/login?redirect=/review");

  const items = response?.data.items ?? [];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8">
      <header className="space-y-2">
        <p className="text-sm font-medium text-primary">
          {isId ? "Belajar dengan refleksi" : "Learn through reflection"}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
          {isId ? "Pusat Ulasan" : "Review Center"}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted">
          {isId
            ? "Tinjau materi berdasarkan kuis dan Misi Budaya terakhir yang selesai. Jika tidak ada yang perlu diulas, lanjutkan materi yang sudah Anda mulai."
            : "Revisit materials based on your latest completed quizzes and Culture Missions. When there is nothing to review, pick up materials you have already started."}
        </p>
      </header>

      {failed ? (
        <div className="flex flex-1 items-center justify-center">
          <section aria-labelledby="review-error" className="w-full max-w-xl rounded-xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
            <h2 id="review-error" className="text-lg font-semibold text-fg">
              {isId ? "Ulasan belum dapat dimuat" : "Could not load your review"}
            </h2>
            <p className="mb-5 mt-2 text-sm text-text-muted">
              {isId
                ? "Terjadi gangguan saat mengambil rekomendasi. Coba lagi sebentar lagi."
                : "There was a problem fetching your recommendations. Please try again shortly."}
            </p>
            <a href="/review" className={actionClass}>
              {isId ? "Coba lagi" : "Try again"}
            </a>
          </section>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <section aria-labelledby="review-empty" className="w-full max-w-xl rounded-xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
            <h2 id="review-empty" className="text-lg font-semibold text-fg">
              {isId ? "Belum ada yang perlu diulas" : "Nothing to review right now"}
            </h2>
            <p className="mb-5 mt-2 text-sm leading-relaxed text-text-muted">
              {isId
                ? "Saat ini tidak ada rekomendasi dari aktivitas Anda. Lanjutkan belajar; ulasan dapat muncul setelah kuis atau Misi Budaya selesai, atau saat ada materi yang sudah dimulai tetapi belum selesai."
                : "There are no recommendations from your activity right now. Keep learning; reviews may appear after completed quizzes or Culture Missions, or when you have started a material but not finished it."}
            </p>
            <Link href="/continue" className={actionClass}>
              {isId ? "Lanjutkan" : "Continue"}
            </Link>
          </section>
        </div>
      ) : (
        <section aria-labelledby="review-items" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="review-items" className="text-lg font-semibold text-fg">
              {isId ? "Untuk Anda" : "For you"}
            </h2>
            <p className="text-xs text-text-muted">
              {isId
                ? `Menampilkan ${items.length} dari ${response?.data.total ?? items.length} rekomendasi`
                : `Showing ${items.length} of ${response?.data.total ?? items.length} recommendations`}
            </p>
          </div>
          <ul className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <li key={item.key} className="flex min-w-0 flex-col rounded-xl border border-border bg-surface p-5 sm:p-6">
                <p className="text-xs font-medium text-primary">
                  {item.reason === "quiz_mistakes"
                    ? (isId ? "Ulasan kuis" : "Quiz review")
                    : item.reason === "mission_feedback"
                      ? (isId ? "Refleksi Misi Budaya" : "Culture Mission reflection")
                      : (isId ? "Lanjutkan membaca" : "Continue reading")}
                </p>
                <h3 className="mt-2 break-words text-base font-semibold text-fg">
                  {tx(item.title, locale)}
                </h3>
                <p className="mt-1 break-words text-xs text-text-muted">
                  {tx(item.countryName, locale)} · {tx(item.journeyTitle, locale)}
                </p>
                <p className="mb-5 mt-3 text-sm leading-relaxed text-text-muted">
                  {item.reason === "quiz_mistakes"
                    ? (isId
                      ? `${item.weakCount} jawaban perlu ditinjau dari kuis terakhir yang selesai. Baca kembali materi perjalanan ini sebelum mencoba lagi.`
                      : `${item.weakCount} ${item.weakCount === 1 ? "answer needs" : "answers need"} review from your latest completed quiz. Revisit this journey’s materials before trying again.`)
                    : item.reason === "mission_feedback"
                      ? (isId
                        ? `${item.weakCount} pilihan mendapat umpan balik untuk diperbaiki pada misi terakhir yang selesai. Tinjau materi sebagai bahan refleksi.`
                        : `${item.weakCount} ${item.weakCount === 1 ? "choice received" : "choices received"} feedback for improvement in your latest completed mission. Revisit the material to reflect.`)
                      : (isId
                        ? "Anda sudah mulai membaca materi ini, tetapi belum menandainya selesai. Lanjutkan sesuai waktu Anda."
                        : "You started this material but have not marked it complete. Pick up where you left off, at your own pace.")}
                </p>
                <Link href={item.url} prefetch={false} className={`${actionClass} mt-auto self-start`}>
                  {item.reason === "unfinished_material"
                    ? (isId ? "Lanjutkan materi" : "Continue material")
                    : (isId ? "Tinjau materi" : "Review materials")}
                  <span className="sr-only">: {tx(item.title, locale)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
