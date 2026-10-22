"use client";

import { useState, useCallback, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import type { Scenario, ScenarioChoice, ScenarioFeedback, ScenarioSituation } from "@/types";
import { useLocale } from "@/components/locale-provider";
import type { Locale } from "@/lib/locale";
import { tx } from "@/lib/content-id";

const feedbackStyles = {
  great: { badge: "success" as const, alert: "success" as const, icon: "✓" },
  good: { badge: "primary" as const, alert: "info" as const, icon: "○" },
  could_be_better: { badge: "warning" as const, alert: "warning" as const, icon: "!" },
};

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
  const [scores, setScores] = useState({ communication: 0, respect: 0, adaptability: 0, culturalKnowledge: 0 });
  const [error, setError] = useState("");

  const begin = useCallback(() => {
    if (!entry) {
      setError(isId ? "Culture Mission ini belum memiliki situasi awal." : "This Culture Mission has no starting situation.");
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
        setError(isId ? "Pilihan tidak valid." : "Invalid choice.");
        return;
      }

      // In guest mode, we read feedback directly from the choice object
      // (the resource reveals it for demo scenarios via a flag — see backend).
      // For safety, if feedback fields are missing, we treat as could_be_better.
      const fb = choice as ScenarioChoice & {
        feedbackCategory?: ScenarioFeedback;
        feedbackTitle?: string;
        feedbackBody?: string;
        communicationImpact?: number;
        respectImpact?: number;
        adaptabilityImpact?: number;
        culturalKnowledgeImpact?: number;
        nextSituationId?: number | null;
      };

      setSelectedChoice(fb as ScenarioChoice);
      setScores((s) => ({
        communication: s.communication + Math.max(0, fb.communicationImpact ?? 0),
        respect: s.respect + Math.max(0, fb.respectImpact ?? 0),
        adaptability: s.adaptability + Math.max(0, fb.adaptabilityImpact ?? 0),
        culturalKnowledge: s.culturalKnowledge + Math.max(0, fb.culturalKnowledgeImpact ?? 0),
      }));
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
        <Alert variant="warning">{isId ? "Culture Mission ini belum siap." : "This Culture Mission is not ready yet."}</Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
      {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

      {isDemo && phase === "intro" && (
        <Alert variant="info" className="mb-4">
          <strong>{isId ? "Mode demo:" : "Demo mode:"}</strong> {isId ? "Pilihan Anda tidak akan disimpan. Buat akun untuk mencatat progres, mendapatkan XP, dan membuka lebih banyak skenario." : "Your choices won't be saved. Create an account to track progress, earn XP, and unlock more scenarios."}
        </Alert>
      )}

      {phase === "intro" && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-8 text-center">
          <h2 className="font-heading text-2xl font-semibold text-fg">{isId ? "Siap memulai?" : "Ready to begin?"}</h2>
          <p className="max-w-md text-sm text-text-muted">
            {isId ? `Coba Culture Mission dengan ${situations.length} situasi tersedia. Jalur dapat berubah mengikuti pilihanmu. Pahami alasan di balik setiap respons, sesuai konteks hubungan dan situasi.` : `Try a Culture Mission with ${situations.length} available situations. Your path may vary with your choices. Explore the reasons behind each response in its relationship and situation.`}
          </p>
          <Button size="lg" onClick={begin}>
            {isDemo ? (isId ? "Coba demo" : "Try the demo") : (isId ? "Mulai Misi" : "Start Mission")}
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
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
              >
                {current.characterName.charAt(0)}
              </div>
              <p className="font-medium text-fg">{current.characterName}</p>
            </div>
          )}

          <h2 id="situation-title" className="sr-only">{isId ? "Situasi" : "Situation"} {visitedCount}</h2>
          <p className="mb-6 text-lg leading-relaxed text-fg">{tx(current.storyText, locale)}</p>

          <fieldset>
            <legend className="mb-3 text-sm font-semibold text-fg">{isId ? "Apa yang akan Anda lakukan?" : "What would you do?"}</legend>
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
                      <span className="text-sm text-fg">{tx(choice.choiceText, locale)}</span>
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

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ScoreChip label={isId ? "Komunikasi" : "Communication"} value={scores.communication} />
            <ScoreChip label={isId ? "Rasa Hormat" : "Respect"} value={scores.respect} />
            <ScoreChip label={isId ? "Adaptabilitas" : "Adaptability"} value={scores.adaptability} />
            <ScoreChip label={isId ? "Pengetahuan Budaya" : "Cultural Knowledge"} value={scores.culturalKnowledge} />
          </div>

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
            {isId ? "Hasil demo Culture Mission" : "Culture Mission demo result"}
          </h2>
          <p className="max-w-md text-sm text-text-muted">
            {isId ? "Skor ini mencerminkan keputusan Anda dalam skenario ini. Ini bukan pengukuran psikologis, melainkan alat belajar untuk menunjukkan kekuatan awareness Anda." : "These scores reflect your decisions in this scenario. They are not a psychological measurement, they are a learning tool to show where your awareness is strongest."}
          </p>
          <div className="mt-4 grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
            <ScoreChip label={isId ? "Komunikasi" : "Communication"} value={scores.communication} large />
            <ScoreChip label={isId ? "Rasa Hormat" : "Respect"} value={scores.respect} large />
            <ScoreChip label={isId ? "Adaptabilitas" : "Adaptability"} value={scores.adaptability} large />
            <ScoreChip label={isId ? "Pengetahuan Budaya" : "Cultural Knowledge"} value={scores.culturalKnowledge} large />
          </div>

          {isDemo && (
            <div className="mt-8 max-w-md rounded-2xl border border-border bg-surface p-5">
              <p className="font-heading text-sm font-semibold text-fg">
                {isId ? "Ingin menyimpan progres Anda?" : "Want to save your progress?"}
              </p>
              <p className="mt-1 text-xs text-text-muted">
                {isId ? "Buat akun gratis untuk mencatat skor, mendapatkan XP, dan membuka lebih banyak skenario budaya." : "Create a free account to track scores, earn XP, and unlock more cultural scenarios."}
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
    feedbackCategory?: ScenarioFeedback;
    feedbackTitle?: string;
    feedbackBody?: string;
  };
  const category = fb.feedbackCategory ?? "could_be_better";
  const style = feedbackStyles[category] ?? feedbackStyles.could_be_better;
  const labels = isId
    ? { great: "Pilihan Sangat Baik", good: "Pendekatan Baik", could_be_better: "Dapat Ditingkatkan" }
    : { great: "Great Choice", good: "Good Approach", could_be_better: "Could Be Better" };
  return (
    <Alert variant={style.alert} title={tx(fb.feedbackTitle, locale) || (isId ? "Umpan balik" : "Feedback")}>
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="font-semibold">{style.icon}</span>
        <Badge variant={style.badge}>{labels[category]}</Badge>
      </div>
      <p className="mt-2">{tx(fb.feedbackBody, locale) || (isId ? "Umpan balik belum tersedia." : "No feedback available.")}</p>
    </Alert>
  );
}

function ScoreChip({ label, value, large }: { label: string; value: number; large?: boolean }) {
  return (
    <div className={cn("rounded-md border border-border p-3 text-center", large && "p-4")}>
      <p className="text-xs uppercase tracking-wide text-text-subtle">{label}</p>
      <p className={cn("font-heading font-semibold text-fg", large ? "text-2xl" : "text-lg")}>
        {value}
      </p>
    </div>
  );
}
