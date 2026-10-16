import type { CultureInsight } from "@/types";

export function CultureInsightList({ insights, isId = false }: { insights: CultureInsight[]; isId?: boolean }) {
  if (insights.length === 0) return null;

  return (
    <section aria-labelledby="insights-title" className="mt-8">
      <h2 id="insights-title" className="mb-1 font-heading text-lg font-semibold text-fg">
        {isId ? "Wawasan Budaya" : "Culture Insights"}
      </h2>
      <p className="mb-4 text-sm text-text-muted">
        {isId ? "Konteks itu penting. Catatan ini menggambarkan pola umum, bukan aturan mutlak, dan pengalaman setiap individu dapat berbeda." : "Context matters. These notes describe common patterns — they are not absolute rules and individual experiences may vary."}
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
              {insight.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">{insight.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
