"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert } from "@/components/ui/alert";
import { ScriptText } from "@/components/ui/script-text";
import { cn } from "@/lib/utils";
import type { Quiz, QuizAttemptResult } from "@/types";
import { useLocale } from "@/components/locale-provider";
import { tx } from "@/lib/content-id";

type Phase = "intro" | "playing" | "result";

interface QuizPlayerProps {
  quiz: Quiz;
  journeySlug: string;
  journeyTitle: string;
}

export function QuizPlayer({ quiz, journeySlug, journeyTitle }: QuizPlayerProps) {
  const { locale } = useLocale();
  const isId = locale === "id";

  const questions = useMemo(() => quiz.questions ?? [], [quiz.questions]);

  const [phase, setPhase] = useState<Phase>("intro");
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = questions.length;
  const current = questions[currentIndex];
  const selectedOptionId = current ? answers[current.id] ?? null : null;
  const answeredCount = questions.filter((question) => answers[question.id] !== undefined).length;
  const allAnswered = total > 0 && answeredCount === total;

  const begin = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/progress/quizzes/${quiz.id}/attempts`, {
        method: "POST",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message ?? "failed");
      }
      setAttemptId(json.data.attemptId);
      setPhase("playing");
    } catch {
      setError(
        isId
          ? "Kami belum bisa memulai Kuis Akhir. Coba lagi."
          : "We could not start the Final Quiz. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [quiz.id, isId]);

  const select = useCallback(
    (questionId: number, optionId: number) => {
      setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    },
    []
  );

  const submit = useCallback(async () => {
    if (!attemptId) return;
    setLoading(true);
    setError("");
    try {
      const payload = {
        answers: questions.map((q) => ({
          questionId: q.id,
          optionId: answers[q.id] ?? null,
        })),
      };
      const res = await fetch(`/api/progress/quiz-attempts/${attemptId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message ?? "failed");
      }
      setResult(json.data);
      setPhase("result");
    } catch {
      setError(
        isId
          ? "Kami belum bisa menyimpan jawabanmu. Coba lagi."
          : "We could not save your answers. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [attemptId, questions, answers, isId]);

  const reviewByQuestion = useMemo(() => {
    const map = new Map<number, QuizAttemptResult["review"][number]>();
    result?.review.forEach((item) => map.set(item.questionId, item));
    return map;
  }, [result]);

  if (total === 0) {
    return (
      <Alert variant="warning">
        {isId
          ? "Kuis Akhir ini belum memiliki pertanyaan."
          : "This Final Quiz has no questions yet."}
      </Alert>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      {phase === "intro" && (
        <section className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Badge variant="gold">
            {quiz.xpReward} XP · {isId ? "Lulus" : "Pass"} {quiz.passThreshold}%
          </Badge>
          <h2 className="font-heading text-2xl font-semibold text-fg">
            {isId ? "Siap memeriksa pemahamanmu?" : "Ready to check your understanding?"}
          </h2>
          <p className="max-w-md text-sm text-text-muted">
            {isId
              ? `Kuis Akhir ini berisi ${total} pertanyaan tentang ${tx(journeyTitle, locale)}. Kamu dapat mengulangnya, tetapi XP hanya diberikan sekali saat pertama kali lulus.`
              : `This Final Quiz has ${total} questions about ${journeyTitle}. You can retake it, but XP is only awarded the first time you pass.`}
          </p>
          <Button size="lg" onClick={begin} isLoading={loading}>
            {isId ? "Mulai Kuis Akhir" : "Start Final Quiz"}
          </Button>
        </section>
      )}

      {phase === "playing" && current && (
        <section aria-labelledby="quiz-question-title">
          <div className="mb-4">
            <Progress
              value={currentIndex + 1}
              max={total}
              label={
                isId
                  ? `Pertanyaan ${currentIndex + 1} dari ${total}`
                  : `Question ${currentIndex + 1} of ${total}`
              }
            />
          </div>

          {/* Question navigator: jump back to any question and see at a glance
              which ones are still unanswered before submitting. */}
          <nav aria-label={isId ? "Navigasi soal" : "Question navigation"} className="mb-6">
            <ol className="flex flex-wrap gap-1.5">
              {questions.map((question, i) => {
                const answered = answers[question.id] !== undefined;
                const active = i === currentIndex;
                return (
                  <li key={question.id}>
                    <button
                      type="button"
                      onClick={() => setCurrentIndex(i)}
                      aria-current={active ? "step" : undefined}
                      aria-label={
                        isId
                          ? `Soal ${i + 1}, ${answered ? "sudah dijawab" : "belum dijawab"}`
                          : `Question ${i + 1}, ${answered ? "answered" : "not answered"}`
                      }
                      className={cn(
                        "inline-flex h-11 w-11 items-center justify-center rounded-md border text-xs font-semibold transition-colors",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                        active
                          ? "border-primary bg-primary text-primary-ink"
                          : answered
                            ? "border-success/50 bg-success/10 text-success"
                            : "border-border text-text-muted hover:bg-surface-elevated"
                      )}
                    >
                      {i + 1}
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="mt-2 text-xs text-text-muted" aria-live="polite">
              {isId
                ? `${answeredCount} dari ${total} soal sudah dijawab`
                : `${answeredCount} of ${total} questions answered`}
            </p>
          </nav>

          <fieldset>
            <legend
              id="quiz-question-title"
              className="mb-4 font-heading text-lg font-semibold leading-snug text-fg"
            >
              <ScriptText text={tx(current.questionText, locale)} locale={locale} />
            </legend>

            <ul className="flex flex-col gap-2">
              {(current.options ?? []).map((option, i) => {
                const letter = String.fromCharCode(65 + i);
                const isSelected = selectedOptionId === option.id;
                return (
                  <li key={option.id}>
                    <button
                      type="button"
                      onClick={() => select(current.id, option.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-md border p-4 text-left transition-colors",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                        isSelected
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
                        <ScriptText text={tx(option.optionText, locale)} locale={locale} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>

          {currentIndex === total - 1 && !allAnswered ? (
            <p className="mt-5 text-xs font-medium text-warning">
              {isId
                ? "Masih ada soal yang belum dijawab. Gunakan nomor di atas untuk melengkapinya."
                : "Some questions are still unanswered. Use the numbers above to complete them."}
            </p>
          ) : null}

          <div className="mt-6 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0 || loading}
            >
              {isId ? "Sebelumnya" : "Previous"}
            </Button>

            {currentIndex < total - 1 ? (
              <Button
                onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
                disabled={loading}
              >
                {isId ? "Berikutnya" : "Next"}
              </Button>
            ) : (
              <Button onClick={submit} isLoading={loading} disabled={!allAnswered}>
                {isId ? "Kirim jawaban" : "Submit answers"}
              </Button>
            )}
          </div>
        </section>
      )}

      {phase === "result" && result && (
        <section aria-labelledby="quiz-result-title" className="flex flex-col gap-6">
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <h2
              id="quiz-result-title"
              className="font-heading text-3xl font-semibold text-fg"
            >
              {result.correct}/{result.total}
            </h2>
            <Badge variant={result.passed ? "success" : "warning"}>
              {result.percent}% ·{" "}
              {result.passed
                ? isId
                  ? "Lulus"
                  : "Passed"
                : isId
                  ? "Belum lulus"
                  : "Not passed"}
            </Badge>
            <p className="max-w-md text-sm text-text-muted">
              {result.passed
                ? isId
                  ? "Kerja bagus. Setiap pertanyaan di bawah menjelaskan alasan jawabannya. Gunakan untuk memperkuat pemahamanmu."
                  : "Nice work. Each question below explains its reasoning, use it to reinforce your understanding."
                : isId
                  ? `Kamu perlu ${quiz.passThreshold}% untuk lulus. Tinjau penjelasan di bawah dan coba lagi kapan saja.`
                  : `You need ${quiz.passThreshold}% to pass. Review the explanations below and try again whenever you like.`}
            </p>
            {result.xpAwarded > 0 && (
              <p className="text-sm font-medium text-primary">
                +{result.xpAwarded} XP
              </p>
            )}
            {result.unlockedAchievements.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2">
                {result.unlockedAchievements.map((a) => (
                  <Badge key={a.id} variant="gold">
                    {isId ? "Lencana" : "Badge"}: {tx(a.name, locale)}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <ol className="flex flex-col gap-4">
            {questions.map((q, i) => {
              const item = reviewByQuestion.get(q.id);
              const chosen = answers[q.id] ?? null;
              return (
                <li
                  key={q.id}
                  className="surface-paper rounded-md p-4"
                >
                  <div className="mb-3 flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-primary-ink",
                        item?.isCorrect ? "bg-success" : "bg-text-subtle"
                      )}
                    >
                      {item?.isCorrect ? "✓" : "!"}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-fg">
                        {i + 1}.{" "}
                        <ScriptText text={tx(q.questionText, locale)} locale={locale} />
                      </p>
                      <p className="mt-1 text-xs text-text-muted">
                        {item?.isCorrect
                          ? isId
                            ? "Jawabanmu tepat"
                            : "Your answer was correct"
                          : isId
                            ? "Mari tinjau ini"
                            : "Let's review this one"}
                      </p>
                    </div>
                  </div>

                  <ul className="flex flex-col gap-1.5">
                    {(q.options ?? []).map((option) => {
                      const isCorrectOption = item?.correctOptionId === option.id;
                      const isChosen = chosen === option.id;
                      return (
                        <li
                          key={option.id}
                          className={cn(
                            "flex items-start gap-2 rounded-sm border px-3 py-2 text-sm",
                            isCorrectOption
                              ? "border-primary/40 bg-primary/5 text-fg"
                              : isChosen
                                ? "border-border bg-surface-elevated text-fg"
                                : "border-transparent text-text-muted"
                          )}
                        >
                          <span aria-hidden="true" className="font-semibold">
                            {isCorrectOption ? "✓" : isChosen ? "•" : ""}
                          </span>
                          <span>
                            <ScriptText
                              text={tx(option.optionText, locale)}
                              locale={locale}
                              showMeaning
                            />
                            {isChosen && !isCorrectOption && (
                              <span className="ml-1 text-xs">
                                ({isId ? "pilihanmu" : "your choice"})
                              </span>
                            )}
                            {isCorrectOption && (
                              <span className="ml-1 text-xs">
                                ({isId ? "jawaban tepat" : "correct answer"})
                              </span>
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {item?.explanation && (
                    <p className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-text-muted">
                      <ScriptText text={tx(item.explanation, locale)} locale={locale} />
                    </p>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap gap-3">
            <Link href={`/journeys/${journeySlug}`}>
              <Button variant="outline">
                {isId ? "Kembali ke perjalanan" : "Back to journey"}
              </Button>
            </Link>
            <Button
              variant="ghost"
              onClick={() => {
                setPhase("intro");
                setAttemptId(null);
                setAnswers({});
                setCurrentIndex(0);
                setResult(null);
              }}
            >
              {isId ? "Ulangi Kuis Akhir" : "Retake Final Quiz"}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
