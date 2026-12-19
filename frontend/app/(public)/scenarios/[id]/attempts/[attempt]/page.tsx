import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { ScriptText } from "@/components/ui/script-text";
import { MissionFeedback, missionFeedbackLabel } from "@/features/journey/mission-feedback";
import { ApiError } from "@/services/api";
import { getAuthToken, serverFetch } from "@/services/server";
import { getLocale } from "@/services/locale";
import { tx } from "@/lib/content-id";
import type { MissionAttempt } from "@/types";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const isId = (await getLocale()) === "id";
  return { title: isId ? "Jalur Keputusan — Simulasi Budaya" : "Decision Path — Culture Simulation" };
}

export default async function DecisionMapPage({ params }: { params: Promise<{ id: string; attempt: string }> }) {
  const { id, attempt } = await params;
  if (!/^\d+$/.test(id) || !/^\d+$/.test(attempt)) notFound();
  const returnTo = `/scenarios/${id}/attempts/${attempt}`;
  if (!await getAuthToken()) redirect(`/login?redirect=${encodeURIComponent(returnTo)}`);
  const locale = await getLocale();
  const isId = locale === "id";
  let data: MissionAttempt;
  try {
    const response = await serverFetch<{ data: MissionAttempt }>(`/scenarios/attempts/${attempt}`);
    if (!response) notFound();
    data = response.data;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 403)) notFound();
    throw error;
  }
  if (data.scenarioId !== Number(id)) notFound();

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-4 py-8 sm:px-6 lg:py-10">
      <Link href={`/scenarios/${id}`} className="inline-flex min-h-11 w-fit items-center rounded-sm text-sm text-primary hover:underline">{isId ? "Simulasi Budaya" : "Culture Simulation"}</Link>

      <div className="mt-3 grid flex-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-10">
        <div className="min-w-0">
          <header className="mb-8 max-w-[72ch]">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky">{isId ? "Simulasi Budaya" : "Culture Simulation"} · {tx(data.scenarioTitle, locale)}</p>
            <h1 className="mt-2 font-heading text-2xl font-semibold text-fg sm:text-3xl">{isId ? "Jalur Keputusan" : "Decision Path"}</h1>
            <p className="mt-3 text-sm leading-relaxed text-text-muted">{isId ? "Telusuri keputusan yang benar-benar kamu ambil. Buka setiap langkah untuk memahami konteks dan meninjau pembelajaran terkait." : "Explore the decisions you actually made. Open each step to understand the context and revisit related learning."}</p>
          </header>

          {data.decisions.length === 0 ? (
            <section className="rounded-lg border border-dashed border-border p-6">
              <h2 className="font-semibold text-fg">{isId ? "Belum ada keputusan tersimpan" : "No saved decisions yet"}</h2>
              <p className="mt-2 text-sm text-text-muted">{isId ? "Selesaikan situasi pertama dalam Simulasi Budaya untuk melihat jalur keputusanmu di sini." : "Complete the first situation in a Culture Simulation to see your decision path here."}</p>
            </section>
          ) : (
            <section aria-label={isId ? "Riwayat keputusan berurutan" : "Ordered decision history"}>
              <p className="mb-5 text-xs font-semibold uppercase tracking-wide text-text-muted">{isId ? "Mulai" : "Start"}</p>
              <ol className="space-y-5 border-l border-border pl-5 sm:pl-7">
                {data.decisions.map((decision, index) => (
                  <li key={decision.id} className="relative">
                    <span aria-hidden="true" className="absolute -left-[1.6rem] top-5 h-2 w-2 rounded-full bg-sky sm:-left-[2.1rem]" />
                    <details className="group surface-paper rounded-lg">
                      <summary className="min-h-14 cursor-pointer rounded-lg p-4 text-fg marker:text-sky sm:p-5">
                        <span className="ml-1 text-sm font-semibold">{String(index + 1).padStart(2, "0")} · {decision.characterName || (isId ? "Situasi" : "Situation")}</span>
                        <span className="mt-2 block pl-5 text-xs text-text-muted">{missionFeedbackLabel(decision.choice.feedbackCategory, isId)}</span>
                      </summary>
                      <div className="space-y-5 border-t border-border p-4 sm:p-5">
                        <p className="whitespace-pre-line text-sm leading-relaxed text-fg">
                          <ScriptText text={tx(decision.storyText, locale)} locale={locale} />
                        </p>
                        <div>
                          <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">{isId ? "Pilihanmu" : "Your choice"}</h2>
                          <p className="mt-2 text-sm leading-relaxed text-fg">
                            “<ScriptText text={tx(decision.choice.choiceText, locale)} locale={locale} showMeaning />”
                          </p>
                        </div>
                        <MissionFeedback choice={decision.choice} relatedMaterial={decision.relatedMaterial} locale={locale} />
                      </div>
                    </details>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside
          aria-label={isId ? "Ringkasan misi" : "Mission summary"}
          className="flex w-full flex-col gap-4 xl:sticky xl:top-16"
        >
          <div className="surface-paper rounded-lg p-5">
            <h2 className="mb-3 font-heading text-sm font-semibold text-fg">{isId ? "Ringkasan misi" : "Mission summary"}</h2>
            <Badge variant={data.isCompleted ? "success" : "outline"}>{data.isCompleted ? (isId ? "Misi selesai" : "Mission completed") : (isId ? "Misi belum selesai" : "Mission in progress")}</Badge>
            <p className="mt-3 text-xs leading-relaxed text-text-subtle">
              {data.decisions.length}{" "}
              {isId
                ? "keputusan tersimpan"
                : `saved decision${data.decisions.length === 1 ? "" : "s"}`}
              {data.completedAt && (
                <>
                  {" · "}
                  <time dateTime={data.completedAt}>
                    {new Intl.DateTimeFormat(isId ? "id-ID" : "en-GB", { dateStyle: "medium" }).format(new Date(data.completedAt))}
                  </time>
                </>
              )}
            </p>
          </div>

          <div className="surface-paper rounded-lg p-5">
            <h2 className="font-heading text-sm font-semibold text-fg">{isId ? "Refleksi singkat" : "A moment to reflect"}</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">{isId ? "Keputusan mana yang ingin kamu pertahankan atau ubah? Bandingkan alasan di setiap langkah. Respons yang sesuai dapat berubah mengikuti hubungan, situasi, dan preferensi individu." : "Which decision would you keep or change? Compare the explanations at each step. An appropriate response can vary with relationships, situations, and individual preferences."}</p>
            <div className="mt-4 flex flex-col gap-2">
              {data.journeySlug && <Link href={`/journeys/${data.journeySlug}`} className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-ink hover:bg-primary-dark">{isId ? "Kembali ke Journey" : "Back to Journey"}</Link>}
              <Link href="/continue" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong px-5 text-sm font-medium text-fg hover:bg-surface-elevated">{isId ? "Lanjutkan belajar" : "Continue learning"}</Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
