import type { CultureInsight } from "@/types";
import type { Locale } from "@/lib/locale";
import { tx } from "@/lib/content-id";

export function CultureInsightList({ insights, locale = "en" }: { insights: CultureInsight[]; locale?: Locale }) {
  const isId = locale === "id";
  if (insights.length === 0) return null;

  return (
    <section aria-labelledby="insights-title" className="mt-8">
      <h2 id="insights-title" className="mb-1 font-heading text-lg font-semibold text-fg">
        {isId ? "Wawasan Budaya" : "Culture Insights"}
      </h2>
      <p className="mb-4 text-sm text-text-muted">
        {isId ? "Konteks itu penting. Catatan ini menggambarkan pola umum, bukan aturan mutlak, dan pengalaman setiap individu dapat berbeda." : "Context matters. These notes describe common patterns, they are not absolute rules and individual experiences may vary."}
      </p>
      <ul className="flex flex-col gap-4">
        {insights.map((insight, i) => (
          <li
            key={insight.id}
            className="border-l-2 border-secondary/40 pl-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
              {isId ? "Wawasan" : "Insight"} {i + 1}
            </p>
            <h3 className="mt-1 font-heading text-base font-semibold text-fg">
              {tx(insight.title, locale)}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">{tx(insight.body, locale)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
