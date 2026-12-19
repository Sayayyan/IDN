"use client";

import { useId, useState } from "react";
import { ScriptText } from "@/components/ui/script-text";
import { tx } from "@/lib/content-id";
import type { Locale } from "@/lib/locale";

type Option = { id: string; text: string };

export function KnowledgeCheck({ materialId, sectionId, question, options, locale }: {
  materialId: number;
  sectionId: number;
  question: string;
  options: Option[];
  locale: Locale;
}) {
  const id = useId();
  const isId = locale === "id";
  const [selected, setSelected] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ correct: boolean; explanation: string } | null>(null);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || pending) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/progress/materials/${materialId}/checks/${sectionId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectedOptionId: selected }),
      });
      if (!response.ok) throw new Error("Check unavailable");
      const feedback: { correct: boolean; explanation: string } = await response.json();
      setResult(feedback);
    } catch {
      setError(isId ? "Jawaban belum dapat diperiksa. Coba lagi atau lanjutkan membaca." : "Your answer could not be checked. Try again or keep reading.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-labelledby={`${id}-heading`} className="surface-paper rounded-lg p-5">
      <h2 id={`${id}-heading`} className="font-heading text-base font-semibold text-fg">{isId ? "Cek Pemahaman" : "Knowledge Check"}</h2>
      <p id={`${id}-help`} className="mt-2 text-xs leading-relaxed text-text-muted">
        {isId ? "Latihan opsional untuk memahami materi. Bebas mencoba lagi, tanpa XP dan tidak memengaruhi penyelesaian." : "Optional practice to check your understanding. Retry freely, with no XP or effect on completion."}
      </p>
      <form onSubmit={submit} className="mt-4">
        <fieldset disabled={pending || result !== null} aria-describedby={`${id}-help`}>
          <legend className="mb-3 text-[15px] font-medium leading-relaxed text-fg">
            <ScriptText text={tx(question, locale)} locale={locale} />
          </legend>
          <div className="space-y-2">
            {options.map((option) => (
              <label key={option.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border p-3 text-sm text-fg focus-within:ring-2 focus-within:ring-primary">
                <input type="radio" name={`${id}-choice`} value={option.id} checked={selected === option.id}
                  onChange={() => setSelected(option.id)} required className="h-4 w-4 shrink-0 accent-primary" />
                <span>
                  <ScriptText text={tx(option.text, locale)} locale={locale} />
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div role="status" aria-live="polite" aria-atomic="true">
          {result && (
            <div className="mt-4 surface-paper rounded-lg p-4 text-sm">
              <p className="font-semibold text-fg">{result.correct ? (isId ? "Benar." : "Correct.") : (isId ? "Belum tepat. Mari tinjau penjelasannya." : "Not quite. Let’s review the explanation.")}</p>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-fg-muted">
                <ScriptText text={tx(result.explanation, locale)} locale={locale} />
              </p>
            </div>
          )}
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        {result ? (
          <button type="button" onClick={() => { setResult(null); setSelected(""); setError(""); }}
            className="mt-4 min-h-11 rounded-sm border border-border-strong px-5 text-sm font-semibold text-fg hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            {isId ? "Coba lagi" : "Try again"}
          </button>
        ) : (
          <button type="submit" disabled={!selected || pending} aria-busy={pending}
            className="mt-4 min-h-11 rounded-sm bg-primary px-5 text-sm font-semibold text-primary-ink hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-50">
            {pending ? (isId ? "Memeriksa…" : "Checking…") : (isId ? "Periksa jawaban" : "Check answer")}
          </button>
        )}
      </form>
    </section>
  );
}
