import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { buttonLinkClasses } from "@/components/ui/button";
import { getAuthToken, serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";

export const dynamic = "force-dynamic";

type StageStatus = "done" | "locked" | "not_started" | "in_progress" | "failed";

interface StageProgress {
  completed: number;
  total: number;
  percent: number;
  status: StageStatus;
}

interface MaterialsProgress extends StageProgress {
  requiredCompleted: number;
  requiredTotal: number;
}

interface ScenarioProgress {
  completed: number;
  total: number;
  status: StageStatus;
}

interface QuizProgress {
  score: number | null;
  total: number | null;
  bestScore: number | null;
  bestTotal: number | null;
  passed: boolean;
  attempts: number;
  passThreshold: number;
  status: StageStatus;
}

interface LearningProgressResponse {
  data: {
    activeCulture: {
      id: number;
      name: string;
      slug: string;
      flagEmoji: string | null;
      journeysTotal: number;
      journeysCompleted: number;
      percent: number;
      completed: boolean;
    } | null;
    journey: {
      id: number;
      slug: string;
      title: string;
      countryName: string | null;
      countrySlug: string | null;
      flagEmoji: string | null;
      currentStage: string;
      materials: MaterialsProgress;
      practice: StageProgress;
      scenario: ScenarioProgress;
      quiz: QuizProgress;
    } | null;
    nextAction: {
      type: string;
      url: string;
      journeySlug?: string;
    } | null;
  };
}

interface PassportCountrySummary {
  country: { id: number; name: string; slug: string; flagEmoji: string | null };
  status: "not_started" | "in_progress" | "completed";
  stamp: { earnedAt: string } | null;
  startedAt: string | null;
  progress: { journeysTotal: number; journeysCompleted: number; percent: number; completed: boolean };
}

const linkClass = buttonLinkClasses.outline;

const primaryLinkClass = buttonLinkClasses.primary;

export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Perkembangan Belajar" : "Learning Progress" };
}

export default async function LearningProgressPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  if (!(await getAuthToken())) redirect("/login?redirect=/mastery");

  let response: LearningProgressResponse | null = null;
  let passportResponse: { data: { countries: PassportCountrySummary[] } } | null = null;
  let failed = false;
  try {
    [response, passportResponse] = await Promise.all([
      serverFetch<LearningProgressResponse>("/me/learning-progress"),
      serverFetch<{ data: { countries: PassportCountrySummary[] } }>("/me/passport").catch(() => null),
    ]);
  } catch {
    failed = true;
  }
  if (!failed && !response) redirect("/login?redirect=/mastery");

  const data = response?.data;
  const culture = data?.activeCulture;
  const journey = data?.journey;
  const nextAction = data?.nextAction;

  // Culture completions, newest first. Each stamp is a culture whose required
  // journeys have all been finished — the record the learner asked to see.
  const completedCultures = (passportResponse?.data.countries ?? [])
    .filter((entry): entry is PassportCountrySummary & { stamp: { earnedAt: string } } =>
      entry.stamp !== null
    )
    .sort(
      (a, b) => new Date(b.stamp.earnedAt).getTime() - new Date(a.stamp.earnedAt).getTime()
    );
  const dateTime = new Intl.DateTimeFormat(isId ? "id-ID" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7">
      <DashboardHeader
        title={isId ? "Perkembangan Belajar" : "Learning Progress"}
        subtitle={
          isId
            ? "Lihat apa yang sudah kamu selesaikan, apa yang masih tersisa, dan apa yang bisa kamu pelajari selanjutnya."
            : "See what you have completed, what remains, and what you can learn next."
        }
      />

      {failed ? (
        <section aria-labelledby="progress-error" className="surface-paper rounded-lg p-6">
          <h2 id="progress-error" className="text-lg font-semibold text-fg">
            {isId ? "Kami belum bisa memuat perkembangan belajar." : "We could not load your learning progress."}
          </h2>
          <p className="mb-4 mt-2 text-sm text-text-muted">
            {isId
              ? "Periksa koneksi internetmu, lalu coba lagi."
              : "Check your internet connection, then try again."}
          </p>
          <a href="/mastery" className={linkClass}>
            {isId ? "Coba Lagi" : "Try Again"}
          </a>
        </section>
      ) : !culture ? (
        <>
          <section aria-labelledby="no-culture" className="surface-paper rounded-lg p-6">
            <h2 id="no-culture" className="text-lg font-semibold text-fg">
              {isId ? "Belum ada perjalanan aktif" : "No active journey yet"}
            </h2>
            <p className="mb-5 mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
              {isId
                ? "Pilih budaya yang ingin kamu pelajari untuk memulai perjalanan. Setelah itu, perkembangan belajarmu akan muncul di sini."
                : "Choose a culture you want to learn to start a journey. Your learning progress will appear here afterwards."}
            </p>
            <Link href="/explore" className={primaryLinkClass}>
              {isId ? "Jelajahi Budaya" : "Explore Cultures"}
            </Link>
          </section>

          {completedCultures.length > 0 && (
            <section
              aria-labelledby="completed-cultures-empty-title"
              className="surface-paper rounded-lg p-5 sm:p-6"
            >
              <h2
                id="completed-cultures-empty-title"
                className="text-lg font-semibold text-fg"
              >
                {isId ? "Budaya yang Sudah Selesai" : "Cultures You Have Completed"}
              </h2>
              <ul className="mt-4 flex flex-col divide-y divide-border">
                {completedCultures.map((entry) => {
                  const earnedAt = new Date(entry.stamp.earnedAt);
                  const countryName = tx(entry.country.name, locale);
                  return (
                    <li
                      key={entry.country.id}
                      className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span aria-hidden="true" className="text-xl">
                          {entry.country.flagEmoji ?? "◎"}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-fg">{countryName}</p>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {isId
                              ? `${entry.progress.journeysCompleted} dari ${entry.progress.journeysTotal} perjalanan wajib`
                              : `${entry.progress.journeysCompleted} of ${entry.progress.journeysTotal} required journeys`}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 sm:items-end">
                        <time
                          dateTime={entry.stamp.earnedAt}
                          className="text-xs tabular-nums text-text-muted"
                        >
                          {dateTime.format(earnedAt)}
                        </time>
                        {entry.startedAt && (
                          <p className="text-xs text-text-muted">
                            {isId ? "Selesai dalam " : "Completed in "}
                            <span className="font-medium text-fg">
                              {formatDuration(entry.startedAt, entry.stamp.earnedAt, isId)}
                            </span>
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </>
      ) : (
        <>
          <section aria-labelledby="active-culture" className="surface-paper rounded-lg p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-text-subtle">
                  {isId ? "Perjalanan saat ini" : "Current journey"}
                </p>
                <h2 id="active-culture" className="mt-1 text-xl font-semibold text-fg">
                  {culture.flagEmoji ? `${culture.flagEmoji} ` : ""}
                  {culture.name}
                </h2>
                {journey ? (
                  <p className="mt-1 text-sm text-text-muted">
                    {journey.title}
                    {journey.flagEmoji ? ` · ${journey.countryName ?? culture.name}` : ""}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-text-muted">
                    {isId ? "Semua perjalanan wajib sudah selesai." : "All required journeys are complete."}
                  </p>
                )}
              </div>
              <div className="min-w-[9rem] rounded-md border border-border bg-surface-elevated px-4 py-3">
                <p className="text-xs text-text-muted">{isId ? "Perjalanan budaya" : "Culture path"}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-fg">{culture.percent}%</p>
                <p className="mt-1 text-xs text-text-muted">
                  {isId
                    ? `${culture.journeysCompleted} dari ${culture.journeysTotal} perjalanan selesai`
                    : `${culture.journeysCompleted} of ${culture.journeysTotal} journeys complete`}
                </p>
              </div>
            </div>
          </section>

          {journey ? (
            <section aria-label={isId ? "Empat tahap belajar" : "Four learning stages"}>
              <ul className="grid gap-4 md:grid-cols-2">
                <ProgressCard
                  title={isId ? "Bahan Belajar" : "Learning Materials"}
                  description={
                    isId
                      ? "Kenali bahasa, kehidupan, dan budaya negara yang sedang kamu pelajari."
                      : "Learn the language, daily life, and culture of the country you are studying."
                  }
                  status={journey.materials.status}
                  isId={isId}
                  primary={
                    journey.materials.status === "done"
                      ? isId
                        ? "Selesai"
                        : "Completed"
                      : `${journey.materials.percent}%`
                  }
                  supporting={
                    isId
                      ? `${journey.materials.requiredCompleted} dari ${journey.materials.requiredTotal} bahan belajar wajib selesai`
                      : `${journey.materials.requiredCompleted} of ${journey.materials.requiredTotal} required learning materials complete`
                  }
                  detail={
                    journey.materials.status === "done"
                      ? isId
                        ? "Semua bahan belajar wajib sudah kamu selesaikan."
                        : "You have completed all required learning materials."
                      : isId
                        ? `${Math.max(0, journey.materials.requiredTotal - journey.materials.requiredCompleted)} bahan belajar wajib lagi untuk diselesaikan.`
                        : `${Math.max(0, journey.materials.requiredTotal - journey.materials.requiredCompleted)} required learning materials left to complete.`
                  }
                  action={{
                    href: `/journeys/${journey.slug}/materials`,
                    label:
                      journey.materials.status === "done"
                        ? isId
                          ? "Lihat Bahan Belajar"
                          : "View Learning Materials"
                        : journey.materials.completed > 0
                          ? isId
                            ? "Lanjutkan Belajar"
                            : "Continue Learning"
                          : isId
                            ? "Mulai Belajar"
                            : "Start Learning",
                  }}
                />

                <ProgressCard
                  title={isId ? "Latihan" : "Practice"}
                  description={
                    isId
                      ? "Gunakan apa yang baru kamu pelajari lewat latihan singkat."
                      : "Apply what you just learned through short exercises."
                  }
                  status={journey.practice.status}
                  isId={isId}
                  primary={
                    journey.practice.status === "done"
                      ? isId
                        ? "Selesai"
                        : "Completed"
                      : `${journey.practice.percent}%`
                  }
                  supporting={
                    isId
                      ? `${journey.practice.completed} dari ${journey.practice.total} latihan selesai`
                      : `${journey.practice.completed} of ${journey.practice.total} exercises complete`
                  }
                  detail={
                    journey.practice.status === "locked"
                      ? isId
                        ? "Selesaikan Bahan Belajar terlebih dahulu untuk membuka Latihan."
                        : "Complete the Learning Materials first to unlock Practice."
                      : journey.practice.status === "done"
                        ? isId
                          ? "Semua latihan sudah kamu selesaikan."
                          : "You have completed all exercises."
                        : isId
                          ? `${Math.max(0, journey.practice.total - journey.practice.completed)} latihan lagi untuk diselesaikan.`
                          : `${Math.max(0, journey.practice.total - journey.practice.completed)} exercises left to complete.`
                  }
                  action={
                    journey.practice.status === "locked"
                      ? {
                          href: `/journeys/${journey.slug}/materials`,
                          label: isId ? "Buka Bahan Belajar" : "Open Learning Materials",
                        }
                      : {
                          href: `/journeys/${journey.slug}/practice`,
                          label:
                            journey.practice.status === "done"
                              ? isId
                                ? "Lihat Latihan"
                                : "View Practice"
                              : journey.practice.completed > 0
                                ? isId
                                  ? "Lanjutkan Latihan"
                                  : "Continue Practice"
                                : isId
                                  ? "Mulai Latihan"
                                  : "Start Practice",
                        }
                  }
                />

                <ProgressCard
                  title={isId ? "Simulasi Budaya" : "Culture Simulation"}
                  description={
                    isId
                      ? "Terapkan pemahamanmu dalam situasi sehari-hari."
                      : "Apply your understanding in everyday situations."
                  }
                  status={journey.scenario.status}
                  isId={isId}
                  primary={
                    journey.scenario.status === "done"
                      ? isId
                        ? "Selesai"
                        : "Completed"
                      : journey.scenario.status === "in_progress"
                        ? isId
                          ? "Sedang berjalan"
                          : "In progress"
                        : isId
                          ? "Belum dimulai"
                          : "Not started"
                  }
                  supporting={
                    isId
                      ? `${journey.scenario.completed} dari ${journey.scenario.total} situasi selesai`
                      : `${journey.scenario.completed} of ${journey.scenario.total} situations complete`
                  }
                  detail={
                    journey.scenario.status === "locked"
                      ? isId
                        ? "Selesaikan Latihan terlebih dahulu untuk membuka Simulasi Budaya."
                        : "Complete Practice first to unlock the Culture Simulation."
                      : journey.scenario.status === "done"
                        ? isId
                          ? "Kamu sudah menyelesaikan semua simulasi budaya."
                          : "You have completed all culture simulations."
                        : isId
                          ? "Baca situasinya, lalu pilih respons yang menurutmu paling sesuai."
                          : "Read each situation, then choose the response that fits best."
                  }
                  action={
                    journey.scenario.status === "locked"
                      ? {
                          href: `/journeys/${journey.slug}/practice`,
                          label: isId ? "Buka Latihan" : "Open Practice",
                        }
                      : {
                          href: `/journeys/${journey.slug}`,
                          label:
                            journey.scenario.status === "done"
                              ? isId
                                ? "Lihat Hasil"
                                : "View Results"
                              : journey.scenario.status === "in_progress"
                                ? isId
                                  ? "Lanjutkan Simulasi"
                                  : "Continue Simulation"
                                : isId
                                  ? "Mulai Simulasi"
                                  : "Start Simulation",
                        }
                  }
                />

                <ProgressCard
                  title={isId ? "Kuis Akhir" : "Final Quiz"}
                  description={
                    isId
                      ? "Lihat hasil pemahamanmu setelah menyelesaikan perjalanan belajar."
                      : "See how well you understood the journey."
                  }
                  status={journey.quiz.status}
                  isId={isId}
                  primary={
                    journey.quiz.score !== null && journey.quiz.total !== null
                      ? `${journey.quiz.score} / ${journey.quiz.total}`
                      : isId
                        ? "Belum ada nilai"
                        : "No score yet"
                  }
                  supporting={
                    journey.quiz.attempts > 0
                      ? isId
                        ? `Nilai terakhir · ${journey.quiz.attempts} percobaan`
                        : `Latest score · ${journey.quiz.attempts} attempts`
                      : isId
                        ? "Belum ada percobaan kuis"
                        : "No quiz attempts yet"
                  }
                  detail={
                    journey.quiz.status === "locked"
                      ? isId
                        ? "Selesaikan Simulasi Budaya terlebih dahulu untuk membuka Kuis Akhir."
                        : "Complete the Culture Simulation first to unlock the Final Quiz."
                      : journey.quiz.status === "done"
                        ? isId
                          ? "Kamu sudah lulus Kuis Akhir."
                          : "You have passed the Final Quiz."
                        : journey.quiz.status === "failed"
                          ? isId
                            ? `Kamu membutuhkan nilai minimal ${journey.quiz.passThreshold}% untuk lulus. Pelajari kembali bagian yang masih sulit, lalu coba lagi.`
                            : `You need at least ${journey.quiz.passThreshold}% to pass. Review the difficult parts, then try again.`
                          : isId
                            ? "Jawab beberapa pertanyaan untuk melihat pemahamanmu."
                            : "Answer a few questions to check your understanding."
                  }
                  action={
                    journey.quiz.status === "locked"
                      ? {
                          href: `/journeys/${journey.slug}`,
                          label: isId ? "Buka Simulasi" : "Open Simulation",
                        }
                      : {
                          href: `/journeys/${journey.slug}/quiz`,
                          label:
                            journey.quiz.status === "done"
                              ? isId
                                ? "Lihat Hasil Kuis"
                                : "View Quiz Results"
                              : journey.quiz.status === "failed"
                                ? isId
                                  ? "Coba Lagi"
                                  : "Try Again"
                                : isId
                                  ? "Mulai Kuis"
                                  : "Start Quiz",
                        }
                  }
                />
              </ul>
            </section>
          ) : null}

          <section
            aria-labelledby="completed-cultures-title"
            className="surface-paper rounded-lg p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-text-subtle">
                  {isId ? "Pembelajaran selesai" : "Completed learning"}
                </p>
                <h2
                  id="completed-cultures-title"
                  className="mt-1 text-lg font-semibold text-fg"
                >
                  {isId ? "Budaya yang Sudah Selesai" : "Cultures You Have Completed"}
                </h2>
              </div>
              <Link
                href="/passport"
                className="text-xs font-medium text-primary hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {isId ? "Paspor" : "Passport"}
              </Link>
            </div>
            {completedCultures.length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-text-muted">
                {isId
                  ? "Belum ada budaya yang selesai. Setiap budaya yang kamu tuntaskan akan tercatat di sini beserta waktu penyelesaiannya."
                  : "No cultures completed yet. Every culture you finish will appear here with its completion time."}
              </p>
            ) : (
              <ul className="mt-4 flex flex-col divide-y divide-border">
                {completedCultures.map((entry) => {
                  const earnedAt = new Date(entry.stamp.earnedAt);
                  const countryName = tx(entry.country.name, locale);
                  return (
                    <li
                      key={entry.country.id}
                      className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span aria-hidden="true" className="text-xl">
                          {entry.country.flagEmoji ?? "◎"}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-fg">{countryName}</p>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {isId
                              ? `${entry.progress.journeysCompleted} dari ${entry.progress.journeysTotal} perjalanan wajib`
                              : `${entry.progress.journeysCompleted} of ${entry.progress.journeysTotal} required journeys`}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 sm:items-end">
                        <time
                          dateTime={entry.stamp.earnedAt}
                          className="text-xs tabular-nums text-text-muted"
                        >
                          {dateTime.format(earnedAt)}
                        </time>
                        {entry.startedAt && (
                          <p className="text-xs text-text-muted">
                            {isId ? "Selesai dalam " : "Completed in "}
                            <span className="font-medium text-fg">
                              {formatDuration(entry.startedAt, entry.stamp.earnedAt, isId)}
                            </span>
                          </p>
                        )}
                        <Link
                          href={`/explore/${entry.country.slug}`}
                          className="text-xs font-medium text-primary hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          {isId ? "Buka" : "Open"}
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {nextAction ? (
            <section aria-labelledby="next-action" className="surface-paper rounded-lg p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-text-subtle">
                {isId ? "Selanjutnya" : "Next"}
              </p>
              <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p id="next-action" className="max-w-2xl text-sm leading-relaxed text-text-muted">
                  {nextActionLabel(nextAction.type, isId)}
                </p>
                <Link href={nextAction.url} className={primaryLinkClass}>
                  {nextActionLabel(nextAction.type, isId, true)}
                </Link>
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}

/**
 * Human-readable elapsed time between starting and finishing a culture path.
 * Keeps the two largest units so "3 days 4 hours" reads better than
 * "3 days 4 hours 12 minutes 6 seconds".
 */
function formatDuration(startIso: string, endIso: string, isId: boolean): string {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return isId ? "kurang dari 1 menit" : "less than a minute";
  }
  const totalMinutes = Math.max(1, Math.round((end - start) / 60000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(isId ? `${days} hari` : `${days} ${days === 1 ? "day" : "days"}`);
  if (hours > 0 && parts.length < 2) parts.push(isId ? `${hours} jam` : `${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (minutes > 0 && parts.length < 2) parts.push(isId ? `${minutes} menit` : `${minutes} ${minutes === 1 ? "minute" : "minutes"}`);
  if (parts.length === 0) return isId ? "kurang dari 1 menit" : "less than a minute";
  return parts.join(" ");
}

function nextActionLabel(type: string, isId: boolean, action = false): string {
  if (action) {
    switch (type) {
      case "learning_material":
        return isId ? "Lanjutkan Belajar" : "Continue Learning";
      case "practice":
        return isId ? "Lanjutkan Latihan" : "Continue Practice";
      case "scenario":
        return isId ? "Mulai Simulasi" : "Start Simulation";
      case "quiz":
        return isId ? "Mulai Kuis" : "Start Quiz";
      default:
        return isId ? "Jelajahi Budaya" : "Explore Cultures";
    }
  }

  switch (type) {
    case "learning_material":
      return isId
        ? "Lanjutkan bahan belajar yang sedang kamu pelajari."
        : "Continue the learning material you are studying.";
    case "practice":
      return isId
        ? "Latihan sudah terbuka. Gunakan apa yang baru kamu pelajari."
        : "Practice is unlocked. Apply what you just learned.";
    case "scenario":
      return isId
        ? "Coba gunakan pemahamanmu dalam situasi sehari-hari."
        : "Try using your understanding in an everyday situation.";
    case "quiz":
      return isId
        ? "Kuis Akhir sudah terbuka. Periksa pemahamanmu."
        : "The Final Quiz is unlocked. Check your understanding.";
    default:
      return isId
        ? "Pilih budaya berikutnya yang ingin kamu pelajari."
        : "Choose the next culture you want to learn.";
  }
}

function statusLabel(status: StageStatus, isId: boolean): string {
  switch (status) {
    case "done":
      return isId ? "SELESAI" : "COMPLETED";
    case "locked":
      return isId ? "BELUM TERBUKA" : "LOCKED";
    case "in_progress":
      return isId ? "SEDANG BERJALAN" : "IN PROGRESS";
    case "failed":
      return isId ? "BELUM LULUS" : "NOT PASSED";
    default:
      return isId ? "BELUM DIMULAI" : "NOT STARTED";
  }
}

function statusClass(status: StageStatus): string {
  if (status === "done") return "border-primary/40 bg-primary/5 text-primary";
  if (status === "locked") return "border-border bg-surface-elevated text-text-muted";
  if (status === "failed") return "border-coral/40 bg-coral/5 text-coral";
  if (status === "in_progress") return "border-gold/40 bg-gold/5 text-fg";
  return "border-border bg-surface-elevated text-text-muted";
}

function ProgressCard({
  title,
  description,
  status,
  isId,
  primary,
  supporting,
  detail,
  action,
}: {
  title: string;
  description: string;
  status: StageStatus;
  isId: boolean;
  primary: string;
  supporting: string;
  detail: string;
  action: { href: string; label: string };
}) {
  return (
    <li className="flex min-w-0 flex-col surface-paper rounded-lg p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold text-fg">{title}</h2>
        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${statusClass(status)}`}>
          {statusLabel(status, isId)}
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">{description}</p>
      <p className="mt-5 text-2xl font-semibold tabular-nums text-fg">{primary}</p>
      <p className="mt-1 text-xs text-text-muted">{supporting}</p>
      <p className="mt-4 flex-1 text-sm leading-relaxed text-text-muted">{detail}</p>
      <div className="mt-5">
        <Link href={action.href} className={linkClass}>
          {action.label}
        </Link>
      </div>
    </li>
  );
}
