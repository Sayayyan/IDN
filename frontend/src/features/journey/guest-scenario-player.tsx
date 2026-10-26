"use client";

import { useState, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert } from "@/components/ui/alert";
import { ScriptText } from "@/components/ui/script-text";
import { cn } from "@/lib/utils";
import type { Scenario, ScenarioChoice, ScenarioSituation } from "@/types";
import { useLocale } from "@/components/locale-provider";
import type { Locale } from "@/lib/locale";
import { tx } from "@/lib/content-id";

type Phase = "intro" | "story" | "feedback" | "complete";

export interface GuestScenarioProps {
  scenario: Scenario;
  isDemo?: boolean;
}

/**
 * Guest-accessible scenario player.
 * Plays entirely client-side — no attempt tracking, no XP, no backend writes.
 * Logged-in users get the full ScenarioClient (with backend attempt tracking)
 * via the parent page; this is the fallback for guests.
 */
export function GuestScenarioPlayer({ scenario, isDemo = false }: GuestScenarioProps) {
  const { locale } = useLocale();
  const isId = locale === "id";
  const situations = useMemo(() => scenario.situations ?? [], [scenario.situations]);
  const entry = situations.find((s) => s.isEntry) ?? situations[0] ?? null;

  const [phase, setPhase] = useState<Phase>("intro");
  const [current, setCurrent] = useState<ScenarioSituation | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<ScenarioChoice | null>(null);
  const [visitedCount, setVisitedCount] = useState(0);
  const [error, setError] = useState("");

  const begin = useCallback(() => {
    if (!entry) {
      setError(isId ? "Simulasi Budaya ini belum memiliki situasi awal." : "This Culture Simulation has no starting situation.");
      return;
    }
    setCurrent(entry);
    setVisitedCount(1);
    setPhase("story");
  }, [entry, isId]);

  const choose = useCallback(
    (choiceId: number) => {
      if (!current) return;
      const choice = current.choices?.find((c) => c.id === choiceId);
      if (!choice) {
        setError(isId ? "Pilihan itu belum bisa dipakai. Coba pilih jawaban lain." : "That choice could not be used. Try another answer.");
        return;
      }

      // In guest mode, we read feedback directly from the choice object
      // (the resource reveals it for demo scenarios via a flag — see backend).
      const fb = choice as ScenarioChoice & {
        feedbackTitle?: string;
        feedbackBody?: string;
        nextSituationId?: number | null;
      };

      setSelectedChoice(fb as ScenarioChoice);
      setPhase("feedback");
    },
    [current, isId]
  );

  const next = useCallback(() => {
    if (!selectedChoice) return;
    const fb = selectedChoice as ScenarioChoice & { nextSituationId?: number | null };
    if (fb.nextSituationId === null || fb.nextSituationId === undefined) {
      setPhase("complete");
      return;
    }
    const nextSit = situations.find((s) => s.id === fb.nextSituationId);
    if (!nextSit) {
      setPhase("complete");
      return;
    }
    setCurrent(nextSit);
    setVisitedCount((c) => c + 1);
    setSelectedChoice(null);
    setPhase("story");
  }, [selectedChoice, situations]);

  if (!entry) {
    return (
      <div className="mx-auto max-w-2xl py-12 text-center">
        <Alert variant="warning">{isId ? "Simulasi Budaya ini belum siap." : "This Culture Simulation is not ready yet."}</Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
      {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

      {isDemo && phase === "intro" && (
        <Alert variant="info" className="mb-4">
          <strong>{isId ? "Mode demo:" : "Demo mode:"}</strong> {isId ? "Pilihanmu tidak akan disimpan. Buat akun untuk mencatat perkembangan, mendapatkan XP, dan membuka lebih banyak simulasi." : "Your choices will not be saved. Create an account to track progress, earn XP, and unlock more simulations."}
        </Alert>
      )}

      {phase === "intro" && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-8 text-center">
          <h2 className="font-heading text-2xl font-semibold text-fg">{isId ? "Siap memulai?" : "Ready to begin?"}</h2>
          <p className="max-w-md text-sm text-text-muted">
            {isId ? `Coba Simulasi Budaya dengan ${situations.length} situasi tersedia. Jalur dapat berubah mengikuti pilihanmu. Pahami alasan di balik setiap respons, sesuai konteks hubungan dan situasi.` : `Try a Culture Simulation with ${situations.length} available situations. Your path may vary with your choices. Explore the reasons behind each response in its relationship and situation.`}
          </p>
          <Button size="lg" onClick={begin}>
            {isDemo ? (isId ? "Coba demo" : "Try the demo") : (isId ? "Mulai Simulasi" : "Start Simulation")}
          </Button>
        </div>
      )}

      {phase === "story" && current && (
        <section aria-labelledby="situation-title">
          <div className="mb-6">
            <Progress
              value={visitedCount}
              max={situations.length}
              label={isId ? `Situasi ${visitedCount} dari ${situations.length}` : `Situation ${visitedCount} of ${situations.length}`}
            />
          </div>

          {current.characterName && (
            <div className="mb-4 flex items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-sm bg-primary/10 text-sm font-semibold text-primary"
              >
                {current.characterName.charAt(0)}
              </div>
              <p className="font-medium text-fg">{current.characterName}</p>
            </div>
          )}

          <h2 id="situation-title" className="sr-only">{isId ? "Situasi" : "Situation"} {visitedCount}</h2>
          <p className="mb-6 text-lg leading-relaxed text-fg">
            <ScriptText text={tx(current.storyText, locale)} locale={locale} />
          </p>

          <fieldset>
            <legend className="mb-3 text-sm font-semibold text-fg">{isId ? "Apa yang akan kamu lakukan?" : "What would you do?"}</legend>
            <ul className="flex flex-col gap-2">
              {(current.choices ?? []).map((choice, i) => {
                const letter = String.fromCharCode(65 + i);
                return (
                  <li key={choice.id}>
                    <button
                      type="button"
                      onClick={() => choose(choice.id)}
                      aria-pressed={selectedChoice?.id === choice.id}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-md border p-4 text-left transition-colors",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                        selectedChoice?.id === choice.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-surface-elevated"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium text-text-muted"
                      >
                        {letter}
                      </span>
                      <span className="text-sm text-fg">
                        <ScriptText text={tx(choice.choiceText, locale)} locale={locale} showMeaning />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        </section>
      )}

      {phase === "feedback" && selectedChoice && (
        <section aria-labelledby="feedback-title">
          <FeedbackCard choice={selectedChoice} locale={locale} />

          <div className="mt-6 flex justify-end">
            <Button onClick={next}>
              {(selectedChoice as ScenarioChoice & { nextSituationId?: number | null }).nextSituationId === null
                ? (isId ? "Lihat hasil" : "See results")
                : (isId ? "Lanjut" : "Continue")}
            </Button>
          </div>
        </section>
      )}

      {phase === "complete" && (
        <section aria-labelledby="result-title" className="flex flex-col items-center gap-4 py-8 text-center">
          <h2 id="result-title" className="font-heading text-2xl font-semibold text-fg">
            {isId ? "Demo Simulasi Budaya selesai" : "Culture Simulation demo complete"}
          </h2>
          <p className="max-w-md text-sm text-text-muted">
            {isId
              ? "Kamu sudah mencoba satu alur simulasi. Demo ini tidak dinilai dan tidak menyimpan hasil. Buat akun untuk mencatat perkembangan dan melihat hasil belajarmu."
              : "You have tried one simulation path. This demo is not graded and does not save results. Create an account to track your progress and see your learning results."}
          </p>

          {isDemo && (
            <div className="mt-8 max-w-md surface-paper rounded-lg p-5">
              <p className="font-heading text-sm font-semibold text-fg">
                {isId ? "Ingin menyimpan perkembanganmu?" : "Want to save your progress?"}
              </p>
              <p className="mt-1 text-xs text-text-muted">
                {isId ? "Buat akun gratis untuk mencatat hasil, mendapatkan XP, dan membuka lebih banyak simulasi budaya." : "Create a free account to track results, earn XP, and unlock more culture simulations."}
              </p>
              <div className="mt-3 flex justify-center gap-2">
                <a href="/register"><Button size="sm">{isId ? "Mulai Gratis" : "Get Started Free"}</Button></a>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function FeedbackCard({ choice, locale }: { choice: ScenarioChoice; locale: Locale }) {
  const isId = locale === "id";
  const fb = choice as ScenarioChoice & {
    feedbackTitle?: string;
    feedbackBody?: string;
  };

  return (
    <Alert
      variant="info"
      title={
        <ScriptText
          text={tx(fb.feedbackTitle, locale) || (isId ? "Umpan balik" : "Feedback")}
          locale={locale}
        />
      }
    >
      <p>
        <ScriptText
          text={tx(fb.feedbackBody, locale) || (isId ? "Umpan balik belum tersedia." : "No feedback available.")}
          locale={locale}
        />
      </p>
    </Alert>
  );
}
