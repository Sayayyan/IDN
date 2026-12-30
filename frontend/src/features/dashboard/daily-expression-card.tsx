import { tx } from "@/lib/content-id";
import type { Locale } from "@/lib/locale";

export interface DailyExpression {
  id: number;
  date: string;
  originalText: string;
  transliteration: string | null;
  translation: string | null;
  usageExplanation: string | null;
  exampleSituation: string | null;
  formality: string | null;
  lessonTitle: string | null;
  country: { name: string; slug: string; flagEmoji: string | null } | null;
}

/** "Expression of the day": one phrase plus its cultural use, same for everyone today. */
export function DailyExpressionCard({ expression, locale }: { expression: DailyExpression; locale: Locale }) {
  const isId = locale === "id";
  const formality =
    expression.formality === "formal" ? (isId ? "Formal" : "Formal") : expression.formality === "casual" ? (isId ? "Santai" : "Casual") : expression.formality;

  return (
    <section aria-labelledby="daily-expression-title" className="surface-print mb-6 rounded-lg p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p id="daily-expression-title" className="kicker kicker-ink">
          {isId ? "Ungkapan hari ini" : "Expression of the day"}
          {expression.country && <span className="text-text-muted"> · {tx(expression.country.name, locale)}</span>}
        </p>
        {formality && <span className="stamp">{formality}</span>}
      </div>
      <p className="mt-3 break-words font-heading text-2xl font-semibold text-fg sm:text-[1.75rem]">{expression.originalText}</p>
      {expression.transliteration && <p className="mt-1 text-sm italic text-text-muted">{expression.transliteration}</p>}
      {expression.translation && (
        <p className="mt-2 text-sm text-fg">
          <span className="font-semibold">{isId ? "Arti:" : "Meaning:"}</span> {tx(expression.translation, locale)}
        </p>
      )}
      {(expression.usageExplanation || expression.exampleSituation) && (
        <p className="mt-3 border-t border-border pt-3 text-sm leading-relaxed text-text-muted">
          {tx(expression.usageExplanation ?? expression.exampleSituation, locale)}
        </p>
      )}
    </section>
  );
}
