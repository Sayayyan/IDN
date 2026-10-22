"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useLocale } from "@/components/locale-provider";
import {
  BuilderBoard,
  builderLabels,
  isCorrectArrangement,
  useWordBuilder,
} from "./practice-core";

interface WordBuilderProps {
  prompt: string;
  tokens: string[];
  correctOrder: number[];
  hint?: string;
}

/**
 * In-material Word Builder used while reading a Learning Material. It grades
 * locally (formative, no XP); the graded Latihan stage lives in
 * `practice-player.tsx` and is verified by the backend.
 */
export function WordBuilder({ prompt, tokens, correctOrder, hint }: WordBuilderProps) {
  const { locale } = useLocale();
  const isId = locale === "id";
  const builder = useWordBuilder(tokens);
  const [status, setStatus] = useState<"idle" | "correct" | "incorrect">("idle");
  const labels = builderLabels(isId);

  function checkAnswer() {
    setStatus(isCorrectArrangement(builder.arranged, correctOrder) ? "correct" : "incorrect");
  }

  function reset() {
    builder.reset();
    setStatus("idle");
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="font-heading text-base font-semibold text-fg">{prompt}</h3>
        {hint && <p className="mt-1 text-sm text-text-muted">{hint}</p>}
      </div>

      <BuilderBoard tokens={tokens} builder={builder} labels={labels} />

      <div role="status" aria-live="polite">
        {status === "correct" && (
          <Alert variant="success" title={isId ? "Tepat" : "Correct"}>
            {isId ? "Urutannya sudah tepat." : "That's the right order."}
          </Alert>
        )}
        {status === "incorrect" && (
          <Alert variant="warning" title={isId ? "Coba lagi" : "Try again"}>
            {isId
              ? "Urutannya belum tepat. Ketuk kata di jawaban untuk mengembalikannya, lalu susun ulang."
              : "Not the right order yet. Tap a word in your answer to send it back, then try again."}
          </Alert>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={checkAnswer} disabled={builder.arranged.length === 0}>
          {isId ? "Periksa jawaban" : "Check answer"}
        </Button>
        <Button variant="ghost" onClick={reset} disabled={builder.arranged.length === 0}>
          {isId ? "Atur ulang" : "Reset"}
        </Button>
      </div>
    </div>
  );
}
