import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthToken, serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";

export const dynamic = "force-dynamic";

type DimensionKey =
  | "learningFoundation"
  | "practiceCoverage"
  | "missionApplication"
  | "finalChallenge";

interface MasteryDimension {
  key: DimensionKey;
  score: number | null;
  evidenceCount: number;
  numerator: number;
  denominator: number;
  method: string;
}

interface MasteryResponse {
  data: {
    disclaimer: string;
    dimensions: MasteryDimension[];
    evidence: {
      materialsCompleted: number;
      practiceJourneysCompleted: number;
      missionsCompleted: number;
      quizAttemptsCompleted: number;
    };
  };
}

const copy: Record<DimensionKey, {
  id: string;
  en: string;
  descriptionId: string;
  descriptionEn: string;
  formulaId: string;
  unitId: string;
  unitEn: string;
}> = {
  learningFoundation: {
    id: "Fondasi belajar",
    en: "Learning foundation",
    descriptionId: "Cakupan materi wajib yang ditandai selesai, bukan ukuran kemampuan.",
    descriptionEn: "Coverage of required materials marked complete, not a measure of ability.",
    formulaId: "100 × materi wajib terbit yang selesai / semua materi wajib terbit. Materi yang baru dibuka tidak dihitung selesai. Jika belum ada materi yang memenuhi syarat, skor tidak tersedia.",
    unitId: "materi wajib selesai / materi wajib tersedia",
    unitEn: "required materials completed / available",
  },
  practiceCoverage: {
    id: "Cakupan latihan",
    en: "Practice coverage",
    descriptionId: "Cakupan perjalanan wajib dengan latihan selesai, bukan ketepatan latihan.",
    descriptionEn: "Coverage of required journeys with completed practice, not practice accuracy.",
    formulaId: "100 × perjalanan yang latihannya selesai / perjalanan yang memenuhi syarat. Syarat: perjalanan wajib terbit dengan setidaknya satu materi terbit. Jika tidak ada, skor tidak tersedia.",
    unitId: "perjalanan dengan latihan selesai / perjalanan yang memenuhi syarat",
    unitEn: "practice-completed journeys / eligible journeys",
  },
  missionApplication: {
    id: "Penerapan dalam misi",
    en: "Mission application",
    descriptionId: "Poin umpan balik dari keputusan yang dipilih pada percobaan misi terakhir yang selesai.",
    descriptionEn: "Feedback points for selected decisions in each mission’s latest completed attempt.",
    formulaId: "Jumlah poin / keputusan valid: great = 100, good = 65, could_be_better = 30. Setiap keputusan berbobot sama, bukan total skor misi. Tanpa keputusan valid, skor tidak tersedia.",
    unitId: "jumlah poin umpan balik / keputusan valid",
    unitEn: "feedback point sum / valid decisions",
  },
  finalChallenge: {
    id: "Tantangan akhir",
    en: "Final challenge",
    descriptionId: "Rata-rata persentase kuis dari percobaan terakhir yang selesai untuk setiap kuis.",
    descriptionEn: "Mean quiz percentage from each quiz’s latest completed attempt.",
    formulaId: "Rata-rata dari 100 × jawaban benar / jumlah soal pada percobaan terakhir yang selesai per kuis. Setiap kuis berbobot sama. Total nol atau skor di luar 0–total diabaikan setelah memilih percobaan terakhir; tanpa data valid, skor tidak tersedia.",
    unitId: "jumlah persentase kuis / kuis dengan percobaan valid",
    unitEn: "sum of quiz percentages / quizzes with valid attempts",
  },
};

const linkClass =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Indikator Belajar" : "Learning Indicators" };
}

export default async function MasteryPage() {
  const isId = (await getLocale()) === "id";
  if (!(await getAuthToken())) redirect("/login?redirect=/mastery");

  let response: MasteryResponse | null = null;
  let failed = false;
  try {
    response = await serverFetch<MasteryResponse>("/me/mastery");
  } catch {
    failed = true;
  }
  if (!failed && !response) redirect("/login?redirect=/mastery");

  const format = new Intl.NumberFormat(isId ? "id-ID" : "en", {
    maximumFractionDigits: 2,
  });
  const evidence = response?.data.evidence;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7">
      <header className="space-y-3">
        <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
          {isId ? "Refleksi belajar" : "Learning reflection"}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
          {isId ? "Indikator Belajar" : "Learning Indicators"}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-text-muted">
          {isId
            ? "Ringkasan cakupan dan kinerja di aplikasi dari semua budaya yang saat ini terbit, bukan hanya budaya aktif. Empat indikator ini bukan dimensi psikometrik dan tidak digabung menjadi satu skor kemampuan."
            : "A summary of in-app coverage and performance across all currently published cultures, not just your active culture. These four indicators are not psychometric dimensions and are not combined into an ability score."}
        </p>
        <Link href="/review" className={linkClass}>
          {isId ? "Tinjau pembelajaran" : "Review your learning"}
        </Link>
      </header>

      {failed ? (
        <section aria-labelledby="mastery-error" className="rounded-xl border border-border bg-surface p-6">
          <h2 id="mastery-error" className="text-lg font-semibold text-fg">
            {isId ? "Indikator belum dapat dimuat" : "Could not load your indicators"}
          </h2>
          <p className="mb-4 mt-2 text-sm text-text-muted">
            {isId ? "Data belum tersedia karena gangguan. Coba lagi sebentar lagi." : "There was a problem fetching your data. Please try again shortly."}
          </p>
          <a href="/mastery" className={linkClass}>{isId ? "Coba lagi" : "Try again"}</a>
        </section>
      ) : response ? (
        <>
          <aside aria-label={isId ? "Batasan indikator" : "Indicator limitations"} className="rounded-xl border border-border bg-surface-elevated p-4 text-sm leading-relaxed text-text-muted">
            {isId
              ? "Indikator ini menggambarkan cakupan belajar dan kinerja yang tercatat di aplikasi. Ini bukan ukuran ilmiah atau psikometrik kompetensi budaya. Bukti yang terbatas dan perbedaan konten membatasi perbandingan."
              : response.data.disclaimer}
          </aside>

          <section aria-label={isId ? "Empat indikator belajar" : "Four learning indicators"}>
            <ul className="grid gap-4 md:grid-cols-2">
              {response.data.dimensions.map((dimension) => {
                const text = copy[dimension.key];
                const coverage = dimension.key === "learningFoundation" || dimension.key === "practiceCoverage";
                return (
                  <li key={dimension.key} className="min-w-0 rounded-xl border border-border bg-surface p-5 sm:p-6">
                    <h2 id={`title-${dimension.key}`} className="text-lg font-semibold text-fg">
                      {isId ? text.id : text.en}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-text-muted">
                      {isId ? text.descriptionId : text.descriptionEn}
                    </p>
                    {dimension.score === null ? (
                      <p className="my-5 text-base font-medium text-text-muted">
                        {coverage
                          ? (isId ? "Belum ada konten yang memenuhi syarat" : "No eligible content yet")
                          : (isId ? "Bukti belum cukup" : "Not enough evidence")}
                      </p>
                    ) : (
                      <div className="my-5 space-y-2">
                        <p className="text-3xl font-semibold tabular-nums text-fg">
                          {format.format(dimension.score)}<span className="ml-1 text-sm font-normal text-text-muted">/ 100</span>
                        </p>
                        <meter
                          aria-labelledby={`title-${dimension.key}`}
                          min={0}
                          max={100}
                          value={dimension.score}
                          className={`h-3 w-full ${coverage ? "accent-[#74794a]" : "accent-indigo-600"}`}
                        >
                          {format.format(dimension.score)} / 100
                        </meter>
                      </div>
                    )}
                    <p className="text-xs text-text-muted">
                      {isId ? "Jumlah bukti" : "Evidence count"}: {format.format(dimension.evidenceCount)}
                      {coverage && dimension.score === 0
                        ? (isId ? " · Cakupan nol, bukan ketidakmampuan." : " · Zero coverage, not inability.")
                        : null}
                    </p>
                    <details className="mt-4 border-t border-border pt-3">
                      <summary className="cursor-pointer rounded-sm text-sm font-medium text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-300">
                        {isId ? "Rumus dan bukti" : "Formula and evidence"}
                      </summary>
                      <div className="mt-3 space-y-3 text-xs leading-relaxed text-text-muted">
                        <p>{isId ? text.formulaId : dimension.method}</p>
                        <p className="tabular-nums">
                          {isId ? "Pembilang" : "Numerator"}: {format.format(dimension.numerator)}
                          {" · "}{isId ? "Penyebut" : "Denominator"}: {format.format(dimension.denominator)}
                          <br />{isId ? text.unitId : text.unitEn}
                        </p>
                        {!coverage && (
                          <p>
                            {isId
                              ? "Percobaan selesai dipilih menurut waktu selesai terbaru, lalu ID terbesar. Percobaan belum selesai diabaikan. Data terbaru yang tidak valid tidak menghidupkan kembali skor lama."
                              : "Completed attempts are selected by newest completion time, then highest ID. Unfinished attempts are ignored. Invalid latest evidence does not revive old scores."}
                          </p>
                        )}
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>
          </section>

          {evidence && (
            <section aria-labelledby="mastery-evidence" className="rounded-xl border border-border bg-surface p-5 sm:p-6">
              <h2 id="mastery-evidence" className="text-base font-semibold text-fg">
                {isId ? "Aktivitas pendukung" : "Supporting activity"}
              </h2>
              <dl className="mt-4 grid grid-cols-2 gap-5 lg:grid-cols-4">
                {[
                  [isId ? "Materi terbit selesai (termasuk opsional)" : "Published materials completed (including optional)", evidence.materialsCompleted],
                  [isId ? "Perjalanan yang latihannya selesai dan memenuhi syarat" : "Eligible journeys with practice completed", evidence.practiceJourneysCompleted],
                  [isId ? "Misi dengan percobaan selesai" : "Missions with a completed attempt", evidence.missionsCompleted],
                  [isId ? "Semua percobaan kuis selesai (termasuk pengulangan)" : "All completed quiz attempts (including retries)", evidence.quizAttemptsCompleted],
                ].map(([label, value]) => (
                  <div key={label} className="flex h-full flex-col justify-between gap-2">
                    <dt className="text-xs leading-relaxed text-text-muted">{label}</dt>
                    <dd className="text-xl font-semibold tabular-nums text-fg">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-xs leading-relaxed text-text-muted">
                {isId
                  ? "Jumlah aktivitas tidak sama dengan jumlah observasi valid. Misi dengan catatan keputusan kosong dan percobaan kuis tidak valid dapat tercatat di sini tanpa menyumbang skor. Skor dihitung ulang dari konten saat ini; perubahan katalog dapat mengubah hasil."
                  : "Activity counts differ from valid observation counts. Missions with empty decision logs and invalid quiz attempts may appear here without contributing a score. Indicators are recomputed from current content; catalog changes can change the result."}
              </p>
            </section>
          )}
        </>
      ) : null}
    </div>
  );
}
