"use client";

import { useState, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import type { ScenarioChoice, ScenarioSituation } from "@/types";
import { useLocale } from "@/components/locale-provider";
import type { Locale } from "@/lib/locale";
import { tx } from "@/lib/content-id";

const feedbackStyles = {
  great: { badge: "success" as const, alert: "success" as const, icon: "✓" },
  good: { badge: "primary" as const, alert: "info" as const, icon: "○" },
  could_be_better: { badge: "warning" as const, alert: "warning" as const, icon: "!" },
};

type Phase = "intro" | "story" | "feedback" | "complete";

interface ChoiceFeedback {
  choice: ScenarioChoice;
  isLast: boolean;
  nextSituation?: ScenarioSituation;
}

export function ScenarioPlayer({
  startAttempt,
  submitChoice,
  totalSituations,
}: {
  startAttempt: () => Promise<{ attemptId: number; situation: ScenarioSituation }>;
  submitChoice: (choiceId: number) => Promise<ChoiceFeedback>;
  totalSituations: number;
}) {
  const { locale } = useLocale();
  const isId = locale === "id";
  const [phase, setPhase] = useState<Phase>("intro");
  const [situation, setSituation] = useState<ScenarioSituation | null>(null);
  const [pendingNext, setPendingNext] = useState<ScenarioSituation | null>(null);
  const [feedback, setFeedback] = useState<ChoiceFeedback | null>(null);
  const [scores, setScores] = useState({ communication: 0, respect: 0, adaptability: 0, culturalKnowledge: 0 });
  const [visitedCount, setVisitedCount] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedChoiceId, setSelectedChoiceId] = useState<number | null>(null);

  const begin = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await startAttempt();
      setSituation(res.situation);
      setVisitedCount(1);
      setPhase("story");
    } catch {
      setError(isId ? "Gagal memulai skenario. Silakan coba lagi." : "Failed to start scenario. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [startAttempt, isId]);

  const choose = useCallback(async (choiceId: number) => {
    if (!situation) return;
    setLoading(true);
    setError("");
    setSelectedChoiceId(choiceId);
    try {
      const res = await submitChoice(choiceId);
      setFeedback(res);
      setPendingNext(res.nextSituation ?? null);
      setScores((s) => ({
        communication: s.communication + (res.choice.communicationImpact ?? 0),
        respect: s.respect + (res.choice.respectImpact ?? 0),
        adaptability: s.adaptability + (res.choice.adaptabilityImpact ?? 0),
        culturalKnowledge: s.culturalKnowledge + (res.choice.culturalKnowledgeImpact ?? 0),
      }));
      setPhase("feedback");
    } catch {
      setError(isId ? "Gagal mengirim pilihan Anda." : "Failed to submit your choice.");
      setSelectedChoiceId(null);
    } finally {
      setLoading(false);
    }
  }, [situation, submitChoice, isId]);

  const next = useCallback(() => {
    if (!feedback) return;
    if (feedback.isLast || !pendingNext) {
      setPhase("complete");
      return;
    }
    setSituation(pendingNext);
    setVisitedCount((c) => c + 1);
    setPhase("story");
    setSelectedChoiceId(null);
    setFeedback(null);
    setPendingNext(null);
  }, [feedback, pendingNext]);

  return (
    <div className="mx-auto max-w-2xl">
      {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

      {phase === "intro" && (
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <h2 className="font-heading text-2xl font-semibold text-fg">{isId ? "Siap memulai?" : "Ready to begin?"}</h2>
          <p className="max-w-md text-sm text-text-muted">
            {isId ? `Anda akan melalui ${totalSituations} situasi. Tidak ada jawaban yang sepenuhnya salah, setiap pilihan membantu Anda memahami budaya lebih jauh.` : `You'll walk through ${totalSituations} situations. There are no wrong answers, only choices that teach you more about the culture.`}
          </p>
          <Button size="lg" onClick={begin} isLoading={loading}>
            {isId ? "Mulai skenario" : "Start scenario"}
          </Button>
        </div>
      )}

      {phase === "story" && situation && (
        <section aria-labelledby="situation-title">
          <div className="mb-6">
            <Progress
              value={visitedCount}
              max={totalSituations}
              label={isId ? `Situasi ${visitedCount} dari ${totalSituations}` : `Situation ${visitedCount} of ${totalSituations}`}
            />
          </div>

          {situation.characterName && (
            <div className="mb-4 flex items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
              >
                {situation.characterName.charAt(0)}
              </div>
              <p className="font-medium text-fg">{situation.characterName}</p>
            </div>
          )}

          <h2 id="situation-title" className="sr-only">{isId ? "Situasi" : "Situation"} {visitedCount}</h2>
          <p className="mb-6 text-lg leading-relaxed text-fg">{tx(situation.storyText, locale)}</p>

          <fieldset>
            <legend className="mb-3 text-sm font-semibold text-fg">{isId ? "Apa yang akan Anda lakukan?" : "What would you do?"}</legend>
            <ul className="flex flex-col gap-2">
              {(situation.choices ?? []).map((choice, i) => {
                const letter = String.fromCharCode(65 + i);
                return (
                  <li key={choice.id}>
                    <button
                      type="button"
                      onClick={() => choose(choice.id)}
                      disabled={loading}
                      aria-pressed={selectedChoiceId === choice.id}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-md border p-4 text-left transition-colors",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                        "disabled:opacity-60",
                        selectedChoiceId === choice.id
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

      {phase === "feedback" && feedback && (
        <section aria-labelledby="feedback-title">
          <FeedbackCard feedback={feedback} locale={locale} />

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ScoreChip label={isId ? "Komunikasi" : "Communication"} value={scores.communication} />
            <ScoreChip label={isId ? "Rasa Hormat" : "Respect"} value={scores.respect} />
            <ScoreChip label={isId ? "Adaptabilitas" : "Adaptability"} value={scores.adaptability} />
            <ScoreChip label={isId ? "Pengetahuan Budaya" : "Cultural Knowledge"} value={scores.culturalKnowledge} />
          </div>

          <div className="mt-6 flex justify-end">
            <Button onClick={next} disabled={loading}>
              {feedback.isLast ? (isId ? "Lihat hasil" : "See results") : (isId ? "Lanjut" : "Continue")}
            </Button>
          </div>
        </section>
      )}

      {phase === "complete" && (
        <section aria-labelledby="result-title" className="flex flex-col items-center gap-4 py-8 text-center">
          <h2 id="result-title" className="font-heading text-2xl font-semibold text-fg">
            {isId ? "Skor Kesadaran Budaya Anda" : "Your Cultural Awareness Score"}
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
        </section>
      )}
    </div>
  );
}

function FeedbackCard({ feedback, locale }: { feedback: ChoiceFeedback; locale: Locale }) {
  const isId = locale === "id";
  const style = feedbackStyles[feedback.choice.feedbackCategory] ?? feedbackStyles.could_be_better;
  const labels = isId
    ? { great: "Pilihan Sangat Baik", good: "Pendekatan Baik", could_be_better: "Dapat Ditingkatkan" }
    : { great: "Great Choice", good: "Good Approach", could_be_better: "Could Be Better" };
  return (
    <Alert variant={style.alert} title={tx(feedback.choice.feedbackTitle, locale)}>
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="font-semibold">{style.icon}</span>
        <Badge variant={style.badge}>{labels[feedback.choice.feedbackCategory] ?? labels.could_be_better}</Badge>
      </div>
      <p className="mt-2">{tx(feedback.choice.feedbackBody, locale)}</p>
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
