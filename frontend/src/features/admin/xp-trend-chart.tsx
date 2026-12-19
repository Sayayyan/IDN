import type { AnalyticsXpPoint } from "@/types";

interface XpTrendChartProps {
  points: AnalyticsXpPoint[];
  isId: boolean;
}

/**
 * Minimal, dependency-free bar chart for the daily XP trend.
 * Renders bars as flex divs scaled to the max value. Accessible via
 * a visually-hidden data table describing each point.
 */
export function XpTrendChart({ points, isId }: XpTrendChartProps) {
  if (points.length === 0) {
    return (
      <p className="py-6 text-sm text-text-muted">
        {isId ? "Belum ada data XP." : "No XP data yet."}
      </p>
    );
  }

  const max = Math.max(...points.map((p) => p.total), 1);
  const peak = points.reduce(
    (best, p) => (p.total > best.total ? p : best),
    points[0]
  );

  return (
    <div className="w-full">
      <div className="flex h-40 items-end gap-1">
        {points.map((p) => {
          const heightPct = (p.total / max) * 100;
          const isPeak = p.date === peak.date && p.total > 0;
          return (
            <div
              key={p.date}
              className="group relative flex flex-1 flex-col items-center justify-end"
              title={`${p.date}: ${p.total} XP`}
            >
              <div
                className={
                  "w-full rounded-t-sm transition-all " +
                  (isPeak ? "bg-primary" : "bg-primary/30 group-hover:bg-primary/50")
                }
                style={{ height: `${Math.max(heightPct, p.total > 0 ? 4 : 0)}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-text-subtle">
        <span>{points[0]?.date.slice(5)}</span>
        <span>
          {isId ? "Puncak" : "Peak"}: {peak.total} XP ({peak.date.slice(5)})
        </span>
        <span>{points[points.length - 1]?.date.slice(5)}</span>
      </div>
      <table className="sr-only">
        <caption>{isId ? "Tren XP harian" : "Daily XP trend"}</caption>
        <thead>
          <tr>
            <th scope="col">{isId ? "Tanggal" : "Date"}</th>
            <th scope="col">XP</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.date}>
              <td>{p.date}</td>
              <td>{p.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
