"use client";

import { useState, useCallback, useReducer } from "react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

interface WordBuilderProps {
  prompt: string;
  tokens: string[];
  correctOrder: number[];
  hint?: string;
}

type State = {
  available: number[];
  arranged: number[];
  selectedAvailable: number | null;
  selectedArranged: number | null;
};

type Action =
  | { type: "select_available"; index: number | null }
  | { type: "select_arranged"; index: number | null }
  | { type: "move_to_arranged"; tokenIndex: number }
  | { type: "move_to_available"; pos: number }
  | { type: "reset"; tokens?: string[] };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "select_available":
      return { ...state, selectedAvailable: action.index, selectedArranged: null };
    case "select_arranged":
      return { ...state, selectedArranged: action.index, selectedAvailable: null };
    case "move_to_arranged": {
      if (!state.available.includes(action.tokenIndex)) return state;
      return {
        available: state.available.filter((i) => i !== action.tokenIndex),
        arranged: [...state.arranged, action.tokenIndex],
        selectedAvailable: null,
        selectedArranged: null,
      };
    }
    case "move_to_available": {
      if (action.pos < 0 || action.pos >= state.arranged.length) return state;
      const token = state.arranged[action.pos];
      const newArranged = state.arranged.filter((_, i) => i !== action.pos);
      return {
        available: [...state.available, token],
        arranged: newArranged,
        selectedAvailable: null,
        selectedArranged: null,
      };
    }
    case "reset":
      return {
        available: action.tokens ? Array.from({ length: action.tokens.length }, (_, i) => i) : state.available,
        arranged: [],
        selectedAvailable: null,
        selectedArranged: null,
      };
    default:
      return state;
  }
}

export function WordBuilder({ prompt, tokens, correctOrder, hint }: WordBuilderProps) {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    available: tokens.map((_, i) => i),
    arranged: [] as number[],
    selectedAvailable: null as number | null,
    selectedArranged: null as number | null,
  }));
  const [status, setStatus] = useState<"idle" | "correct" | "incorrect">("idle");

  const checkAnswer = useCallback(() => {
    const isCorrect =
      state.arranged.length === correctOrder.length &&
      state.arranged.every((tok, i) => tok === correctOrder[i]);
    setStatus(isCorrect ? "correct" : "incorrect");
  }, [state.arranged, correctOrder]);

  const reset = useCallback(() => {
    dispatch({ type: "reset", tokens });
    setStatus("idle");
  }, [tokens]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="font-heading text-base font-semibold text-fg">{prompt}</h3>
        {hint && <p className="mt-1 text-sm text-text-muted">{hint}</p>}
      </div>

      {/* Arranged area (target) */}
      <div
        role="list"
        aria-label="Your arranged sentence"
        className="flex min-h-[60px] flex-wrap items-center gap-2 rounded-md border border-border bg-surface p-3"
      >
        {state.arranged.length === 0 ? (
          <span className="text-sm text-text-subtle">Select words from below to build your sentence.</span>
        ) : (
          state.arranged.map((tokenIdx, pos) => (
            <WordChip
              key={`arr-${pos}`}
              label={tokens[tokenIdx]}
              selected={state.selectedArranged === pos}
              onClick={() => dispatch({ type: "select_arranged", index: state.selectedArranged === pos ? null : pos })}
              onRemove={() => dispatch({ type: "move_to_available", pos })}
            />
          ))
        )}
      </div>

      {/* Keyboard controls */}
      <div className="flex flex-wrap items-center gap-2" aria-label="Keyboard controls">
        <span className="text-xs text-text-subtle">Keyboard:</span>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            if (state.selectedAvailable !== null) {
              dispatch({ type: "move_to_arranged", tokenIndex: state.selectedAvailable });
            }
          }}
          disabled={state.selectedAvailable === null}
        >
          Add selected →
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            if (state.selectedArranged !== null) {
              dispatch({ type: "move_to_available", pos: state.selectedArranged });
            }
          }}
          disabled={state.selectedArranged === null}
        >
          ← Remove selected
        </Button>
      </div>

      {/* Available tokens */}
      <div
        role="list"
        aria-label="Available words"
        className="flex min-h-[60px] flex-wrap items-center gap-2 rounded-md border border-dashed border-border p-3"
      >
        {state.available.length === 0 ? (
          <span className="text-sm text-text-subtle">All words used.</span>
        ) : (
          state.available.map((tokenIdx) => (
            <WordChip
              key={`av-${tokenIdx}`}
              label={tokens[tokenIdx]}
              selected={state.selectedAvailable === tokenIdx}
              onClick={() =>
                dispatch({ type: "select_available", index: state.selectedAvailable === tokenIdx ? null : tokenIdx })
              }
              onAdd={() => dispatch({ type: "move_to_arranged", tokenIndex: tokenIdx })}
            />
          ))
        )}
      </div>

      {status === "correct" && (
        <Alert variant="success" title="Correct">
          That&apos;s the right order. Well done.
        </Alert>
      )}
      {status === "incorrect" && (
        <Alert variant="warning" title="Not quite">
          Try again — the order matters. Use the remove button to rearrange.
        </Alert>
      )}

      <div className="flex gap-2">
        <Button onClick={checkAnswer} disabled={state.arranged.length === 0}>
          Check answer
        </Button>
        <Button variant="ghost" onClick={reset}>
          Reset
        </Button>
      </div>
    </div>
  );
}

function WordChip({
  label,
  selected,
  onClick,
  onRemove,
  onAdd,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  onRemove?: () => void;
  onAdd?: () => void;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        selected ? "border-primary bg-primary/10 text-primary" : "border-border bg-surface text-fg hover:bg-surface-elevated"
      )}
    >
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        className="cursor-pointer focus-visible:outline-none"
      >
        {label}
      </button>
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Add ${label} to sentence`}
          className="text-text-subtle hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          +
        </button>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label} from sentence`}
          className="text-text-subtle hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          ×
        </button>
      )}
    </span>
  );
}
