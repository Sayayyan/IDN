"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScriptText } from "@/components/ui/script-text";
import type { Expression } from "@/types";
import { useLocale } from "@/components/locale-provider";
import { labelFormality } from "@/lib/labels";
import { tx } from "@/lib/content-id";
import { scriptLang, hasScript, splitExpression } from "@/lib/script-text";

const formalityVariant: Record<string, "primary" | "success" | "warning" | "outline"> = {
  formal: "primary",
  neutral: "outline",
  informal: "success",
  casual: "success",
};

export function ExpressionList({ expressions }: { expressions: Expression[] }) {
  return (
    <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
      {expressions.map((exp, i) => (
        <li key={exp.id}>
          <ExpressionCard expression={exp} index={i + 1} />
        </li>
      ))}
    </ul>
  );
}

function ExpressionCard({ expression, index }: { expression: Expression; index: number }) {
  const { locale } = useLocale();
  const isId = locale === "id";
  const [audioError, setAudioError] = useState(false);
  const [playing, setPlaying] = useState(false);
  const reading = splitExpression(expression.originalText);
  const roman = expression.transliteration || reading.roman;

  function play() {
    if (!expression.audioUrl || audioError) return;
    setPlaying(true);
    const audio = new Audio(expression.audioUrl);
    audio.play().catch(() => {
      setAudioError(true);
      setPlaying(false);
    });
    audio.onended = () => setPlaying(false);
    audio.onerror = () => {
      setAudioError(true);
      setPlaying(false);
    };
  }

  return (
    <div className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-primary/10 text-xs font-semibold text-primary"
          >
            {index}
          </span>
          <div>
            {reading.block ? (
              <>
                <p
                  className="font-heading text-lg font-semibold text-fg"
                  lang={scriptLang(reading.script)}
                >
                  {reading.script}
                </p>
                {roman && (
                  <p className="text-sm italic text-text-muted" lang={`${scriptLang(reading.script)}-Latn`}>
                    {roman}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="font-heading text-lg font-semibold text-fg">
                  <ScriptText text={expression.originalText} locale={locale} />
                </p>
                {!hasScript(expression.originalText) && expression.transliteration && (
                  <p className="text-sm italic text-text-muted">{expression.transliteration}</p>
                )}
              </>
            )}
          </div>
        </div>
        <Badge variant={formalityVariant[expression.formality] ?? "outline"}>
          {labelFormality(expression.formality, locale)}
        </Badge>
      </div>

      <p className="text-base font-medium text-fg">{tx(expression.translation, locale)}</p>

      {expression.usageExplanation && (
        <p className="text-sm text-text-muted">
          <ScriptText text={tx(expression.usageExplanation, locale)} locale={locale} />
        </p>
      )}

      {expression.exampleSituation && (
        <p className="border-l-2 border-primary/30 pl-3 text-sm text-text-muted">
          <span className="font-medium text-fg">{isId ? "Contoh: " : "Example: "}</span>
          <ScriptText text={tx(expression.exampleSituation, locale)} locale={locale} />
        </p>
      )}

      {expression.audioUrl && (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={play}
            disabled={audioError}
            isLoading={playing}
          >
            {playing
              ? (isId ? "Memutar..." : "Playing...")
              : audioError
                ? (isId ? "Audio tidak tersedia" : "Audio unavailable")
                : (isId ? "Putar pelafalan" : "Play pronunciation")}
          </Button>
        </div>
      )}
    </div>
  );
}
