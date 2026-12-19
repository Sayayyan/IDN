import Link from "next/link";
import { SectionCard } from "@/components/ui/section-card";
import { cn } from "@/lib/utils";
import { tx } from "@/lib/content-id";
import { STATE_BADGE, type CountryCardState } from "./explore-state";
import { WORLD_LAND_PATH, WORLD_VIEW_BOX } from "./world-land";

/**
 * Accessible explorer map (phase 12).
 *
 * Design notes:
 * - The map is pure server-rendered markup: no client JavaScript, no mapping
 *   library, and no network request (the silhouette is inlined in
 *   `world-land.ts`).
 * - Every marker is a real link with an explicit accessible name, and the same
 *   cultures are listed as text underneath, so the map is never the only way to
 *   reach a culture. A culture without coordinates still appears in the list.
 * - Positions are approximate country centroids that an Admin authored, not a
 *   claim about where a culture "is".
 */

/**
 * Callout labels stay visible at every width and flip above/below their dot so
 * close neighbours such as Korea and Japan keep separate labels. The text list
 * below repeats every culture, so the map is never the only way in.
 */
const LABEL_EDGE_TOP = 22;
const LABEL_EDGE_BOTTOM = 78;
const LATITUDE_LINES = [60, 30, 0, -30, -60];
const LONGITUDE_LINES = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];

interface Placed {
  item: CountryCardState;
  xPercent: number;
  yPercent: number;
  labelAbove: boolean;
}

const clampPercent = (value: number) => Math.min(97, Math.max(3, value));

/** Equirectangular projection shared with the inlined silhouette. */
function project(latitude: number, longitude: number) {
  return {
    xPercent: clampPercent(
      ((longitude + 180 - WORLD_VIEW_BOX.x) / WORLD_VIEW_BOX.width) * 100
    ),
    yPercent: clampPercent(((90 - latitude - WORLD_VIEW_BOX.y) / WORLD_VIEW_BOX.height) * 100),
  };
}

function hasCoordinates(item: CountryCardState): boolean {
  return (
    typeof item.country.latitude === "number" && typeof item.country.longitude === "number"
  );
}

export function ExplorerMap({
  items,
  isId,
  locale,
}: {
  items: CountryCardState[];
  isId: boolean;
  locale: "id" | "en";
}) {
  const placed: Placed[] = items
    .filter(hasCoordinates)
    .map((item) => ({
      item,
      ...project(item.country.latitude as number, item.country.longitude as number),
    }))
    .sort((a, b) => a.xPercent - b.xPercent)
    .map((entry, index) => {
      let labelAbove = index % 2 === 0;
      if (entry.yPercent < LABEL_EDGE_TOP) labelAbove = false;
      if (entry.yPercent > LABEL_EDGE_BOTTOM) labelAbove = true;
      return { ...entry, labelAbove };
    });

  const unplaced = items.filter((item) => !hasCoordinates(item));
  const legend = (["completed", "in_progress", "not_started"] as const).map((state) => ({
    state,
    label: isId ? STATE_BADGE[state].id : STATE_BADGE[state].en,
  }));

  const journeyWord = (total: number) =>
    isId ? "perjalanan" : total === 1 ? "journey" : "journeys";

  return (
    <SectionCard
      title={isId ? "Peta Penjelajah" : "Explorer Map"}
      description={
        isId
          ? "Pilih penanda pada peta atau daftar di bawah untuk membuka perjalanan budaya."
          : "Select a marker on the map or in the list below to open the culture journeys."
      }
      className="mb-6"
    >
      {placed.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface-alt p-4 text-sm text-text-muted">
          {isId
            ? "Belum ada budaya dengan koordinat peta. Daftar di bawah tetap menampilkan semua budaya yang tersedia."
            : "No culture has map coordinates yet. The list below still shows every available culture."}
        </p>
      ) : (
        <figure className="m-0">
          <div className="@container relative aspect-[360/146] w-full overflow-hidden rounded-lg border border-border bg-surface-alt">
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox={`${WORLD_VIEW_BOX.x} ${WORLD_VIEW_BOX.y} ${WORLD_VIEW_BOX.width} ${WORLD_VIEW_BOX.height}`}
              className="absolute inset-0 h-full w-full"
            >
              {LATITUDE_LINES.map((latitude) => (
                <line
                  key={`lat-${latitude}`}
                  x1={WORLD_VIEW_BOX.x}
                  x2={WORLD_VIEW_BOX.x + WORLD_VIEW_BOX.width}
                  y1={90 - latitude}
                  y2={90 - latitude}
                  className="stroke-border"
                  strokeWidth={0.4}
                />
              ))}
              {LONGITUDE_LINES.map((longitude) => (
                <line
                  key={`lon-${longitude}`}
                  x1={longitude + 180}
                  x2={longitude + 180}
                  y1={WORLD_VIEW_BOX.y}
                  y2={WORLD_VIEW_BOX.y + WORLD_VIEW_BOX.height}
                  className="stroke-border"
                  strokeWidth={0.4}
                />
              ))}
              <path
                d={WORLD_LAND_PATH}
                fillRule="evenodd"
                className="fill-text-subtle/70 stroke-border dark:fill-text-subtle/80"
                strokeWidth={0.3}
              />
            </svg>

            {placed.map(({ item, xPercent, yPercent, labelAbove }) => {
              const { country, percent, total, state } = item;
              const badge = STATE_BADGE[state];
              const name = tx(country.name, locale);
              const statusLabel = isId ? badge.id : badge.en;
              // Callouts near an edge grow inwards so they stay inside the map.
              const horizontal =
                xPercent > 76
                  ? "right-1.5"
                  : xPercent < 24
                    ? "left-1.5"
                    : "left-1/2 -translate-x-1/2";

              return (
                <Link
                  key={country.id}
                  href={`/explore/${country.slug}`}
                  aria-label={`${name} — ${statusLabel}, ${percent}% ${
                    isId ? "selesai" : "complete"
                  }, ${total} ${journeyWord(total)}`}
                  className="group absolute z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-alt"
                  style={{ left: `${xPercent}%`, top: `${yPercent}%` }}
                >
                  {/* The dot marks the real coordinate and scales with the map,
                      so close neighbours never merge into one blob. The link box
                      around it is 44px so the marker stays tappable on phones. */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-[max(9px,1.5cqw)] w-[max(9px,1.5cqw)] rounded-full border-2 border-surface shadow-sm transition-transform duration-200 group-hover:scale-150 group-focus-visible:scale-150 motion-reduce:transition-none",
                      badge.dot
                    )}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute flex items-center gap-1 whitespace-nowrap rounded-full border border-border bg-surface px-1.5 py-0.5 text-[10px] font-medium text-fg shadow-sm transition-shadow group-focus-visible:ring-2 group-focus-visible:ring-primary sm:px-2 sm:text-[11px] motion-reduce:transition-none",
                      horizontal,
                      labelAbove ? "bottom-1/2 mb-1.5" : "top-1/2 mt-1.5"
                    )}
                  >
                    <span className="text-sm leading-none">{country.flagEmoji}</span>
                    {name}
                    {percent > 0 ? ` · ${percent}%` : ""}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {legend.map(({ state, label }) => (
                <li key={state} className="flex items-center gap-1.5 text-xs text-text-muted">
                  <span
                    aria-hidden="true"
                    className={cn("h-2.5 w-2.5 rounded-full", STATE_BADGE[state].swatch)}
                  />
                  {label}
                </li>
              ))}
            </ul>
            <span className="text-xs text-text-subtle sm:ml-auto">
              {placed.length} {isId ? "penanda" : placed.length === 1 ? "marker" : "markers"}
              {unplaced.length > 0
                ? isId
                  ? ` · ${unplaced.length} tanpa koordinat`
                  : ` · ${unplaced.length} without coordinates`
                : ""}
            </span>
          </div>

          <figcaption className="mt-2 text-xs text-text-subtle">
            {isId
              ? "Posisi penanda memakai koordinat perkiraan yang diisi Admin pada data budaya."
              : "Marker positions use the approximate coordinates an Admin entered for the culture."}
          </figcaption>
        </figure>
      )}

      <div className="mt-5 border-t border-border pt-4">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
          {isId ? "Daftar budaya" : "Culture list"}
        </h4>
        <ol className="mt-2 divide-y divide-border">
          {items.map((item) => {
            const { country, total, completed, percent, state } = item;
            const badge = STATE_BADGE[state];
            const name = tx(country.name, locale);
            // Single-journey countries are already marked "Completed" by the
            // badge; a "1/1" fraction reads like a catalog-wide total.
            const completion =
              total > 1 && completed > 0
                ? `${completed}/${total} ${isId ? "selesai" : "done"}`
                : "";

            return (
              <li key={country.id}>
                <Link
                  href={`/explore/${country.slug}`}
                  className="flex items-center gap-3 -mx-2 rounded-lg px-2 py-2 transition-colors hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span aria-hidden="true" className="text-xl">
                    {country.flagEmoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-fg">{name}</span>
                    <span className="block text-xs text-text-muted">
                      {isId ? badge.id : badge.en} · {total} {journeyWord(total)}
                      {completion ? ` · ${completion}` : ""}
                      {!hasCoordinates(item)
                        ? isId
                          ? " · tanpa koordinat peta"
                          : " · no map coordinates"
                        : ""}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-text-muted">
                    {percent}%
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </SectionCard>
  );
}
