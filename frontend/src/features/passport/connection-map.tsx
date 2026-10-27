import { tx } from "@/lib/content-id";
import type { Locale } from "@/lib/locale";
import type { PassportCrossCultural, PassportCrossCulturalPair } from "./types";

export function connectionLayout(count: number) {
  if (count < 2) return { width: 280, height: 88, nodes: [] };
  if (count === 2) return { width: 280, height: 88, nodes: [{ x: 52, y: 44 }, { x: 228, y: 44 }] };
  // Keep adjacent markers at least 40 SVG units apart as the catalogue grows.
  const radius = Math.max(76, 20 / Math.sin(Math.PI / count));
  const size = Math.ceil((radius + 24) * 2);
  return {
    width: size,
    height: size,
    nodes: Array.from({ length: count }, (_, index) => {
      const angle = (2 * Math.PI * index) / count - Math.PI / 2;
      return { x: size / 2 + radius * Math.cos(angle), y: size / 2 + radius * Math.sin(angle) };
    }),
  };
}

export function ConnectionMap({ data, locale }: { data: PassportCrossCultural; locale: Locale }) {
  const isId = locale === "id";
  const layout = connectionLayout(data.nodes.length);
  const placed = new Map(data.nodes.map((node, index) => [node.id, layout.nodes[index]]));
  const pairName = (pair: PassportCrossCulturalPair) => [pair.countryA, pair.countryB]
    .filter((country) => country !== null).map((country) => tx(country.name, locale)).join(" × ");
  const groups = [
    { label: isId ? "Koneksi selesai" : "Completed connections", pairs: data.stamps, dashed: false },
    { label: isId ? "Tantangan tersedia" : "Available challenges", pairs: data.available, dashed: true },
  ];
  const hasConnections = groups.some((group) => group.pairs.length > 0);
  const drawn = new Set<string>();

  return (
    <section aria-labelledby="connection-map-title" className="surface-paper mt-8 rounded-lg p-5 sm:p-6">
      <h2 id="connection-map-title" className="font-heading text-base font-semibold text-fg">
        {isId ? "Peta koneksi budaya" : "Cultural connection map"}
      </h2>
      {data.nodes.length < 2 || !hasConnections ? (
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {isId
            ? "Koneksi budaya akan muncul ketika tantangan lintas budaya tersedia atau selesai. Tuntaskan Perjalanan Budaya wajib di lebih dari satu negara untuk memulai."
            : "Connections appear when cross-cultural challenges are available or completed. Complete the required Culture Paths in more than one country to begin."}
        </p>
      ) : (
        <div className="mt-4 grid items-center gap-5 sm:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
          <div aria-hidden="true" className="min-w-0 overflow-x-auto text-fg">
            <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="mx-auto h-auto w-full max-w-72" style={{ minWidth: data.nodes.length > 8 ? layout.width : undefined }}>
              {groups.map((group) => group.pairs.map((pair) => {
                const a = pair.countryA ? placed.get(pair.countryA.id) : null;
                const b = pair.countryB ? placed.get(pair.countryB.id) : null;
                if (!a || !b || pair.countryA?.id === pair.countryB?.id) return null;
                const key = [pair.countryA!.id, pair.countryB!.id].sort((x, y) => x - y).join("-");
                if (drawn.has(key)) return null;
                drawn.add(key);
                return <line key={pair.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeWidth={1.5} strokeDasharray={group.dashed ? "6 5" : undefined} />;
              }))}
              {data.nodes.map((node, index) => {
                const point = layout.nodes[index];
                return (
                  <g key={node.id}>
                    <circle cx={point.x} cy={point.y} r={17} className="fill-surface stroke-current" strokeWidth={1.5} />
                    <text x={point.x} y={point.y} textAnchor="middle" dominantBaseline="central" fontSize={13} className="fill-current font-semibold">{index + 1}</text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="min-w-0 text-sm leading-relaxed">
            <ol aria-label={isId ? "Negara tuntas" : "Completed countries"} className="flex flex-wrap gap-x-4 gap-y-1 text-muted">
              {data.nodes.map((node, index) => <li key={node.id}><span className="font-semibold text-fg">{index + 1}.</span> {tx(node.name, locale)}</li>)}
            </ol>
            {groups.filter((group) => group.pairs.length > 0).map((group) => (
              <div key={group.label} className="mt-3">
                <h3 className="flex items-center gap-2 font-semibold text-fg">
                  <span aria-hidden="true" className={`w-6 shrink-0 border-t-2 border-current ${group.dashed ? "border-dashed" : "border-solid"}`} />
                  {group.label}
                </h3>
                <ul className="mt-1 space-y-1 text-muted">
                  {group.pairs.map((pair) => <li key={pair.id} className="break-words">{pairName(pair)}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
