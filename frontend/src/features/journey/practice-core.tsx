"use client";

import { useCallback, useReducer } from "react";
import { useLocale } from "@/components/locale-provider";
import { ScriptText } from "@/components/ui/script-text";
import { tx } from "@/lib/content-id";
import { hasScript } from "@/lib/script-text";
import { cn } from "@/lib/utils";
import type { PracticeInteraction, PracticeOption, PracticeType } from "@/types";

/**
 * Shared answer core for every CultureBridge practice interaction.
 *
 * The Latihan player and the in-material Word Builder render different
 * frames around the same word builder, so the state machine, the chip
 * behaviour and the labels live here exactly once. Choice exercises ("pick
 * the expression that fits") share this module too, so both interactions
 * follow one design language. Click/tap and keyboard are the primary inputs;
 * no drag-and-drop dependency is required (or wanted) for either.
 */

export interface BuilderState {
  available: number[];
  arranged: number[];
}

export type BuilderAction =
  | { type: "add"; tokenIndex: number }
  | { type: "remove"; position: number }
  | { type: "reset" };

export function initialBuilderState(count: number): BuilderState {
  return { available: Array.from({ length: count }, (_, i) => i), arranged: [] };
}

export function builderReducer(state: BuilderState, action: BuilderAction): BuilderState {
  switch (action.type) {
    case "add": {
      if (!state.available.includes(action.tokenIndex)) return state;
      return {
        available: state.available.filter((i) => i !== action.tokenIndex),
        arranged: [...state.arranged, action.tokenIndex],
      };
    }
    case "remove": {
      if (action.position < 0 || action.position >= state.arranged.length) return state;
      const token = state.arranged[action.position];
      return {
        available: [...state.available, token],
        arranged: state.arranged.filter((_, i) => i !== action.position),
      };
    }
    case "reset":
      return initialBuilderState(state.available.length + state.arranged.length);
    default:
      return state;
  }
}

export interface WordBuilderController {
  state: BuilderState;
  /** Token indexes in the order the learner arranged them. */
  arranged: number[];
  /** Arranged token strings, in order. */
  answer: string[];
  /** True when every token has been placed. */
  isComplete: boolean;
  add: (tokenIndex: number) => void;
  remove: (position: number) => void;
  reset: () => void;
}

export function useWordBuilder(tokens: string[]): WordBuilderController {
  const [state, dispatch] = useReducer(builderReducer, tokens.length, initialBuilderState);

  const add = useCallback((tokenIndex: number) => dispatch({ type: "add", tokenIndex }), []);
  const remove = useCallback((position: number) => dispatch({ type: "remove", position }), []);
  const reset = useCallback(() => dispatch({ type: "reset" }), []);

  return {
    state,
    arranged: state.arranged,
    answer: state.arranged.map((index) => tokens[index]),
    isComplete: tokens.length > 0 && state.arranged.length === tokens.length,
    add,
    remove,
    reset,
  };
}

/** True when the arranged token indexes equal the expected order. */
export function isCorrectArrangement(arranged: number[], correctOrder: number[]): boolean {
  return arranged.length === correctOrder.length && arranged.every((token, i) => token === correctOrder[i]);
}

export interface BuilderLabels {
  answerLabel: string;
  answerPlaceholder: string;
  availableLabel: string;
  allUsed: string;
  removeAria: (token: string) => string;
  addAria: (token: string) => string;
}

export function builderLabels(isId: boolean): BuilderLabels {
  return isId
    ? {
        answerLabel: "Jawabanmu",
        answerPlaceholder: "Pilih kata di bawah untuk mulai menyusun jawaban.",
        availableLabel: "Kata tersedia",
        allUsed: "Semua kata telah digunakan.",
        removeAria: (token) => `Kembalikan "${token}" ke daftar kata`,
        addAria: (token) => `Tambahkan "${token}" ke jawaban`,
      }
    : {
        answerLabel: "Your answer",
        answerPlaceholder: "Select words below to start building your answer.",
        availableLabel: "Available words",
        allUsed: "All words have been used.",
        removeAria: (token) => `Return "${token}" to the word pool`,
        addAria: (token) => `Add "${token}" to your answer`,
      };
}

/**
 * Answer area + word pool. Both areas are plain button lists so mouse,
 * touch and keyboard all use the same path: activate a word to move it.
 *
 * `fill` lets a caller stretch the answer area into the space it has
 * (the Latihan stage does this so a tall viewport gives a bigger working
 * area instead of dead space under the exercise).
 */
export function BuilderBoard({
  tokens,
  builder,
  labels,
  readOnly = false,
  fill = false,
}: {
  tokens: string[];
  builder: WordBuilderController;
  labels: BuilderLabels;
  readOnly?: boolean;
  fill?: boolean;
}) {
  const { arranged, state } = builder;

  return (
    <div className={cn("flex min-h-0 flex-col gap-4", fill && "flex-1")}>
      <div className={cn("flex min-h-0 flex-col gap-2", fill && "flex-1")}>
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">{labels.answerLabel}</p>
        <div
          role="list"
          aria-label={labels.answerLabel}
          className={cn(
            "flex min-h-[64px] flex-wrap gap-2 rounded-lg border p-3",
            fill ? "flex-1 content-start items-start" : "items-center",
            arranged.length === 0 ? "border-dashed border-border bg-surface" : "border-primary/40 bg-primary/[0.04]"
          )}
        >
          {arranged.length === 0 ? (
            <span className="text-sm text-text-subtle">{labels.answerPlaceholder}</span>
          ) : (
            arranged.map((tokenIndex, position) => (
              <WordChip
                key={`arranged-${position}-${tokenIndex}`}
                label={tokens[tokenIndex]}
                tone="arranged"
                disabled={readOnly}
                ariaLabel={labels.removeAria(tokens[tokenIndex])}
                onActivate={() => builder.remove(position)}
              />
            ))
          )}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">{labels.availableLabel}</p>
        {state.available.length === 0 ? (
          <p className="text-xs text-text-subtle">{labels.allUsed}</p>
        ) : (
          <div role="list" aria-label={labels.availableLabel} className="flex flex-wrap items-center gap-2">
            {state.available.map((tokenIndex) => (
              <WordChip
                key={`available-${tokenIndex}`}
                label={tokens[tokenIndex]}
                tone="available"
                disabled={readOnly}
                ariaLabel={labels.addAria(tokens[tokenIndex])}
                onActivate={() => builder.add(tokenIndex)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function WordChip({
  label,
  tone,
  ariaLabel,
  onActivate,
  disabled = false,
}: {
  label: string;
  tone: "available" | "arranged";
  ariaLabel: string;
  onActivate: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onActivate}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-md border px-3 text-sm font-medium",
        "cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        tone === "arranged"
          ? "border-primary bg-primary/10 text-primary hover:bg-primary/15"
          : "border-border bg-surface text-fg hover:border-primary/50 hover:bg-surface-muted",
        disabled && "cursor-default opacity-70"
      )}
    >
      {label}
      <span aria-hidden="true" className="text-xs text-text-subtle">
        {tone === "arranged" ? "×" : "+"}
      </span>
    </button>
  );
}

/** Localized label + accent tone for each practice type. */
export function practiceTypeLabels(isId: boolean): Record<PracticeType, string> {
  return isId
    ? {
        translation: "Terjemahan",
        situation_response: "Respons Situasi",
        formality: "Tingkat Kesopanan",
      }
    : {
        translation: "Translation",
        situation_response: "Situation Response",
        formality: "Formality",
      };
}

/** The default instruction per practice type (authored prompts override it). */
export function practicePromptText(
  isId: boolean,
  type: PracticeType,
  meaning: string | null,
  interaction: PracticeInteraction = "build"
): string {
  // A choice asks which expression fits; the learner picks, so the
  // instruction must not describe arranging words.
  if (interaction === "choose") {
    if (type === "formality") {
      return isId
        ? "Pilih ungkapan yang paling sesuai dengan tingkat kesopanan situasi ini."
        : "Choose the expression that fits the formality of this situation.";
    }

    return isId
      ? "Ungkapan mana yang paling sesuai dengan situasi ini?"
      : "Which expression fits this situation best?";
  }

  if (type === "situation_response") {
    return isId ? "Susun respons yang paling sesuai untuk situasi ini." : "Build the response that fits this situation best.";
  }

  if (type === "formality") {
    return isId
      ? "Ubah ungkapan berikut menjadi bentuk yang lebih sesuai untuk situasi ini."
      : "Change the following expression into something more suitable for this situation.";
  }

  if (meaning) {
    return isId
      ? `Susun terjemahan dari: “${meaning}”`
      : `Build the translation of: “${meaning}”`;
  }

  return isId ? "Susun kalimat yang tepat." : "Build the correct sentence.";
}

export interface ChoiceLabels {
  answerLabel: string;
  selectedSuffix: string;
  correctSuffix: string;
  wrongSuffix: string;
  lockedHint: string;
  pickAria: (label: string) => string;
}

/** Localized labels for the choice interaction. */
export function choiceLabels(isId: boolean): ChoiceLabels {
  return isId
    ? {
        answerLabel: "Pilih satu jawaban",
        selectedSuffix: "dipilih",
        correctSuffix: "jawaban tepat",
        wrongSuffix: "jawaban belum tepat",
        lockedHint: "Pilih satu ungkapan, lalu tekan Lihat Pilihan.",
        pickAria: (label) => `Pilih ${label}`,
      }
    : {
        answerLabel: "Pick one answer",
        selectedSuffix: "selected",
        correctSuffix: "correct answer",
        wrongSuffix: "not the correct answer",
        lockedHint: "Pick one expression, then press See choices.",
        pickAria: (label) => `Choose ${label}`,
      };
}

/**
 * Answer options for a choice exercise.
 *
 * Options are catalog expressions, so they are shown as they are authored
 * (with the romanisation underneath when the script does not use spaces).
 * The correct option is only marked once the backend has graded the answer.
 */
export function ChoiceBoard({
  options,
  selectedId,
  onSelect,
  correctId = null,
  readOnly = false,
  correct = false,
  labels,
}: {
  options: PracticeOption[];
  selectedId: number | null;
  onSelect: (optionId: number) => void;
  correctId?: number | null;
  readOnly?: boolean;
  correct?: boolean;
  labels: ChoiceLabels;
}) {
  const { locale } = useLocale();

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">{labels.answerLabel}</p>
      <div role="group" aria-label={labels.answerLabel} className="flex flex-col gap-2">
        {options.map((option) => {
          const isSelected = selectedId === option.id;
          const isCorrectOption = correctId === option.id;
          const graded = readOnly || correctId !== null;
          const label = tx(option.label, locale);

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelect(option.id)}
              disabled={readOnly}
              aria-pressed={isSelected}
              aria-label={hasScript(label) ? undefined : labels.pickAria(label)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                isCorrectOption && graded
                  ? "border-success/50 bg-success/5"
                  : isSelected && correct
                    ? "border-success/50 bg-success/5"
                    : isSelected && graded
                      ? "border-danger/50 bg-danger/5"
                      : isSelected
                        ? "border-primary bg-primary/[0.06]"
                        : "border-border bg-surface hover:border-primary/50 hover:bg-surface-muted",
                readOnly && "cursor-default"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold",
                  isCorrectOption && graded
                    ? "border-success bg-success/15 text-success"
                    : isSelected && graded && !correct
                      ? "border-danger bg-danger/15 text-danger"
                      : isSelected
                        ? "border-primary bg-primary text-primary-ink"
                        : "border-border text-text-subtle"
                )}
              >
                {(isCorrectOption && graded) || (isSelected && graded && correct) ? "✓" : isSelected && graded ? "×" : ""}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-heading text-base text-fg">
                  <ScriptText text={label} locale={locale} showMeaning={graded} />
                </span>
                {!hasScript(label) && option.transliteration && (
                  <span className="block text-xs text-text-muted">{option.transliteration}</span>
                )}
              </span>

              {isSelected && (
                <span className="shrink-0 text-xs text-text-subtle">
                  {graded ? (correct || isCorrectOption ? labels.correctSuffix : labels.wrongSuffix) : labels.selectedSuffix}
                  <span className="sr-only"> {labels.selectedSuffix}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
