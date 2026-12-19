"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { ScriptText } from "@/components/ui/script-text";
import { useLocale } from "@/components/locale-provider";
import { tx } from "@/lib/content-id";
import { cn } from "@/lib/utils";
import { MissionFeedback } from "./mission-feedback";
import type { MissionChoiceFeedback, Scenario, ScenarioSituation } from "@/types";

type Phase = "intro" | "story" | "feedback" | "complete";

export function ScenarioPlayer({ scenario, attemptId, startAttempt, submitChoice }: {
  scenario: Scenario;
  attemptId: number | null;
  startAttempt: () => Promise<{ attemptId: number; situation: ScenarioSituation }>;
  submitChoice: (choiceId: number) => Promise<MissionChoiceFeedback>;
}) {
  const { locale } = useLocale();
  const isId = locale === "id";
  const [phase, setPhase] = useState<Phase>("intro");
  const [situation, setSituation] = useState<ScenarioSituation | null>(null);
  const [feedback, setFeedback] = useState<MissionChoiceFeedback | null>(null);
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const busy = useRef(false);
  const [selectedChoiceId, setSelectedChoiceId] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (phase !== "intro") heading.current?.focus();
  }, [phase]);

  const begin = async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError("");
    try {
      const data = await startAttempt();
      setSituation(data.situation);
      setPhase("story");
    } catch {
      setError(isId ? "Misi belum dapat dimulai. Pastikan Bahan Belajar dan Latihan telah selesai, lalu coba lagi." : "Unable to start. Complete Materials and Practice first, then try again.");
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };

  const choose = async (choiceId: number) => {
    if (!situation || busy.current) return;
    busy.current = true;
    setLoading(true);
    setError("");
    setSelectedChoiceId(choiceId);
    try {
      const data = await submitChoice(choiceId);
      setFeedback(data);
      setPhase("feedback");
    } catch {
      setError(isId ? "Respons belum diterima. Coba kirim ulang pilihan yang sama. Keputusan tidak akan dihitung dua kali." : "No response received. Retry the same choice. Your decision will not be counted twice.");
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };

  const next = () => {
    if (!feedback) return;
    if (feedback.isLast) {
      setPhase("complete");
    } else if (feedback.nextSituation) {
      setSituation(feedback.nextSituation);
      setStep((value) => value + 1);
      setSelectedChoiceId(null);
      setFeedback(null);
      setPhase("story");
    }
  };

  const dimensionLabels = isId
    ? { communication: "Komunikasi", respect: "Kepekaan situasi", adaptability: "Adaptabilitas", culturalKnowledge: "Konteks budaya" }
    : { communication: "Communication", respect: "Situation awareness", adaptability: "Adaptability", culturalKnowledge: "Cultural context" };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
      {error && <Alert variant="danger" className="mb-5">{error}</Alert>}

      {phase === "intro" && (
        <section className="flex flex-1 flex-col justify-center border-y border-border py-7">
          <h2 className="font-heading text-xl font-semibold text-fg">{isId ? "Gunakan apa yang sudah kamu pelajari" : "Use what you have learned"}</h2>
          <p className="mt-3 text-sm leading-relaxed text-text-muted">
            {isId
              ? "Coba gunakan apa yang sudah kamu pelajari dalam situasi sehari-hari. Baca situasinya, lalu pilih respons yang menurutmu paling sesuai."
              : "Try using what you have learned in everyday situations. Read the situation, then choose the response that fits best."}
          </p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-text-muted">
            {scenario.estimatedDurationMinutes != null && <span>±{scenario.estimatedDurationMinutes} {isId ? "menit" : "minutes"}</span>}
            <span>{scenario.situations?.length ?? 0} {isId ? "situasi tersedia" : "available situations"}</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-text-muted">{isId ? "Jalur dan jumlah langkah dapat berubah mengikuti keputusanmu. Umpan balik muncul setelah kamu memilih." : "Your path and number of steps can vary with your decisions. Feedback is revealed only after you choose."}</p>
          <Button size="lg" className="mt-6 self-start" onClick={begin} isLoading={loading}>{isId ? "Mulai Simulasi" : "Start Simulation"}</Button>
        </section>
      )}

      {phase === "story" && situation && (
        <section aria-labelledby="mission-step-title">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-sky">{isId ? "Simulasi Budaya" : "Culture Simulation"} · {isId ? "Situasi" : "Situation"} {step}</p>
          <h2 ref={heading} tabIndex={-1} id="mission-step-title" className="mb-5 rounded-sm font-heading text-lg font-semibold text-fg">
            {situation.characterName || (isId ? "Apa yang terjadi?" : "What is happening?")}
          </h2>
          <p className="mb-7 whitespace-pre-line text-base leading-relaxed text-fg sm:text-lg">
            <ScriptText text={tx(situation.storyText, locale)} locale={locale} />
          </p>
          <fieldset disabled={loading}>
            <legend className="mb-3 text-sm font-semibold text-fg">{isId ? "Bagaimana kamu merespons dalam situasi ini?" : "How would you respond in this situation?"}</legend>
            <ul className="space-y-3">
              {(situation.choices ?? []).map((choice, index) => (
                <li key={choice.id}>
                  <button type="button" onClick={() => choose(choice.id)}
                    disabled={loading || (selectedChoiceId !== null && selectedChoiceId !== choice.id)}
                    aria-pressed={selectedChoiceId === choice.id}
                    className={cn("flex min-h-14 w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors motion-reduce:transition-none disabled:opacity-60", selectedChoiceId === choice.id ? "border-primary bg-primary/5" : "border-border bg-surface hover:border-primary/50 hover:bg-surface-elevated")}>
                    <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border text-xs font-semibold text-text-muted">{String.fromCharCode(65 + index)}</span>
                    <span className="break-words text-sm leading-relaxed text-fg">
                      <ScriptText text={tx(choice.choiceText, locale)} locale={locale} showMeaning />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>
          {loading && <p role="status" className="mt-3 text-sm text-text-muted">{isId ? "Menyimpan keputusan…" : "Saving decision…"}</p>}
          {!loading && error && selectedChoiceId !== null && <Button variant="outline" onClick={() => choose(selectedChoiceId)} className="mt-4">{isId ? "Kirim ulang pilihan" : "Retry choice"}</Button>}
        </section>
      )}

      {phase === "feedback" && feedback && (
        <section aria-labelledby="mission-feedback-title" className="border-l-2 border-sky pl-5">
          <h2 id="mission-feedback-title" ref={heading} tabIndex={-1} className="mb-4 rounded-sm text-sm font-semibold text-text-muted">{isId ? "Keputusanmu dalam konteks" : "Your decision in context"}</h2>
          <MissionFeedback choice={feedback.choice} relatedMaterial={feedback.choice.relatedMaterial} locale={locale} />
          <Button onClick={next} className="mt-6">{feedback.isLast ? (isId ? "Lihat Hasil Simulasi" : "View Simulation Results") : (isId ? "Lanjutkan Simulasi" : "Continue Simulation")}</Button>
        </section>
      )}

      {phase === "complete" && feedback && (
        <section aria-labelledby="mission-result-title">
          <Badge variant="success">{isId ? "Simulasi selesai" : "Simulation completed"}</Badge>
          <h2 ref={heading} tabIndex={-1} id="mission-result-title" className="mt-4 rounded-sm font-heading text-2xl font-semibold text-fg">{isId ? "Setiap keputusan punya konteks." : "Every decision has context."}</h2>
          <p className="mt-3 text-sm leading-relaxed text-text-muted">{isId ? "Hasil ini menunjukkan aktivitas belajarmu di CultureBridge, bukan penilaian kemampuan atau kepribadianmu." : "These results show your learning activity in CultureBridge, not a judgment of your ability or personality."}</p>
          <dl className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {feedback.scores && (Object.keys(dimensionLabels) as Array<keyof typeof dimensionLabels>).map((key) => (
              <div key={key} className="surface-paper rounded-lg p-3">
                <dt className="text-xs text-text-muted">{dimensionLabels[key]}</dt>
                <dd className="mt-2 text-xl font-semibold text-fg">{feedback.scores[key]} <span className="text-xs font-normal text-text-muted">{isId ? "poin" : "points"}</span></dd>
              </div>
            ))}
          </dl>
          {typeof feedback.xpAwarded === "number" && <p className="mb-3 font-semibold text-fg">{feedback.xpAwarded > 0 ? `+${feedback.xpAwarded} XP` : (isId ? "XP untuk simulasi ini sudah pernah diperoleh." : "XP for this simulation was already earned.")}</p>}
          {(feedback.unlockedAchievements ?? []).map((achievement) => <p key={achievement.id} className="mb-2 text-sm text-fg">{isId ? "Pencapaian baru: " : "Achievement unlocked: "}{tx(achievement.name, locale)}</p>)}
          <div className="mt-6 flex flex-wrap gap-3">
            {attemptId && <Link href={`/scenarios/${scenario.id}/attempts/${attemptId}`} className="inline-flex min-h-11 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-ink hover:bg-primary-dark">{isId ? "Lihat Jalur Keputusan" : "View Decision Path"}</Link>}
            {scenario.journeySlug && <Link href={`/journeys/${scenario.journeySlug}/quiz`} className="inline-flex min-h-11 items-center rounded-md border border-border-strong px-5 text-sm font-medium text-fg hover:bg-surface-elevated">{isId ? "Kuis Akhir" : "Final Quiz"}</Link>}
          </div>
        </section>
      )}
    </div>
  );
}
