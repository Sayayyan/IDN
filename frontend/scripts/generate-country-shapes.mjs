/**
 * Offline generator for `src/features/explore/country-shapes.ts`.
 *
 * The dashboard country card shows the real outline of the country the learner
 * is studying. Like the world map, the shape is inlined: no mapping library,
 * no runtime request, and no build-time download.
 *
 * Usage:
 *   curl -L -o ne_110m_admin_0_countries.geojson \
 *     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson
 *   node scripts/generate-country-shapes.mjs ne_110m_admin_0_countries.geojson src/features/explore/country-shapes.ts
 *
 * Data: Natural Earth, 1:110m cultural "admin 0 countries" (public domain).
 * Projection: Web Mercator, one normalized viewBox per country (aspect ratio
 * preserved), Douglas-Peucker simplified.
 *
 * Add a country by extending COUNTRIES below; the key is the CultureBridge
 * country slug, the value the Natural Earth ISO A3 code.
 */
import fs from "node:fs";
import path from "node:path";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error(
    "usage: node scripts/generate-country-shapes.mjs <ne_110m_admin_0_countries.geojson> <out.ts>"
  );
  process.exit(1);
}

const COUNTRIES = [
  { slug: "indonesia", iso: "IDN" },
  { slug: "japan", iso: "JPN" },
  { slug: "south-korea", iso: "KOR" },
  { slug: "united-kingdom", iso: "GBR" },
];

const BOX = 100;
const PADDING = 3;
const RELATIVE_TOLERANCE = 0.0035;
const RELATIVE_MIN_RING_AREA = 0.0001;

const geo = JSON.parse(fs.readFileSync(input, "utf8"));

function perpendicularDistance(point, start, end) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return Math.hypot(point[0] - start[0], point[1] - start[1]);
  let t = ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / lengthSquared;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(point[0] - (start[0] + t * dx), point[1] - (start[1] + t * dy));
}

function simplify(points, epsilon) {
  if (points.length < 3) return points;
  let maxDistance = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i += 1) {
    const distance = perpendicularDistance(points[i], points[0], points[points.length - 1]);
    if (distance > maxDistance) {
      maxDistance = distance;
      index = i;
    }
  }
  if (maxDistance > epsilon) {
    const left = simplify(points.slice(0, index + 1), epsilon);
    const right = simplify(points.slice(index), epsilon);
    return left.slice(0, -1).concat(right);
  }
  return [points[0], points[points.length - 1]];
}

function ringArea(points) {
  let area = 0;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    area += points[j][0] * points[i][1] - points[i][0] * points[j][1];
  }
  return Math.abs(area / 2);
}

/** Web Mercator in radian space, with screen-space Y (down is positive). */
function project([lon, lat]) {
  const x = (lon * Math.PI) / 180;
  const y = -Math.log(Math.tan(Math.PI / 4 + ((lat * Math.PI) / 180) / 2));
  return [x, y];
}

const round = (value) => Math.round(value * 10) / 10;

function buildShape(feature) {
  const { type, coordinates } = feature.geometry;
  const polygons =
    type === "Polygon" ? [coordinates] : type === "MultiPolygon" ? coordinates : [];

  const rings = [];
  for (const polygon of polygons) {
    for (const ring of polygon) {
      const projected = ring.map(project);
      if (projected.length < 4) continue;
      rings.push(projected);
    }
  }
  if (rings.length === 0) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const ring of rings) {
    for (const [x, y] of ring) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  const width = maxX - minX;
  const height = maxY - minY;
  const scale = Math.min(
    (BOX - PADDING * 2) / width,
    (BOX - PADDING * 2) / height
  );
  const viewHeight = Math.max(1, round(height * scale + PADDING * 2));

  const bboxArea = width * height;
  const tolerance = Math.max(width, height) * RELATIVE_TOLERANCE;
  const subpaths = [];

  for (const ring of rings) {
    if (ringArea(ring) < bboxArea * RELATIVE_MIN_RING_AREA) continue;
    const simplified = simplify(ring, tolerance);
    if (simplified.length < 3) continue;
    const points = simplified.map(([x, y]) => [
      round(BOX / 2 + (x - (minX + maxX) / 2) * scale),
      round(viewHeight / 2 + (y - (minY + maxY) / 2) * scale),
    ]);
    subpaths.push(
      "M" +
        points
          .map(([x, y], index) => `${index === 0 ? "" : "L"}${x} ${y}`)
          .join("") +
        "Z"
    );
  }

  if (subpaths.length === 0) return null;

  return {
    viewBox: `0 0 ${BOX} ${viewHeight}`,
    path: subpaths.join("\n"),
  };
}

const entries = [];
for (const { slug, iso } of COUNTRIES) {
  const feature = geo.features.find((f) => {
    const props = f.properties ?? {};
    return props.ISO_A3 === iso || props.ADM0_A3 === iso;
  });
  if (!feature) {
    console.error(`missing Natural Earth feature for ${iso}`);
    process.exit(1);
  }
  const shape = buildShape(feature);
  if (!shape) {
    console.error(`empty geometry for ${iso}`);
    process.exit(1);
  }
  entries.push({ slug, name: feature.properties.NAME, ...shape });
}

const literal = entries
  .map(
    (entry) => `  ${JSON.stringify(entry.slug)}: {
    name: ${JSON.stringify(entry.name)},
    viewBox: ${JSON.stringify(entry.viewBox)},
    path: \`${entry.path}\`,
  },`
  )
  .join("\n");

const file = `/**
 * Country outlines for the dashboard progress card.
 *
 * Generated by \`frontend/scripts/generate-country-shapes.mjs\` from the
 * public-domain Natural Earth 1:110m admin-0 dataset
 * (https://www.naturalearthdata.com/), Web Mercator, Douglas-Peucker
 * simplified. The outlines are inlined on purpose: the card adds no mapping
 * library, no runtime request, and no build-time download.
 *
 * Keys are CultureBridge country slugs. \`viewBox\` preserves the country's
 * aspect ratio; render with \`fillRule="evenodd"\` so holes stay empty.
 */
export interface CountryShape {
  /** English name from Natural Earth, used as a fallback label. */
  name: string;
  viewBox: string;
  path: string;
}

export const COUNTRY_SHAPES: Record<string, CountryShape> = {
${literal}
};
`;

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, file, "utf8");
console.log(
  `wrote ${output}: ${entries.length} shapes, ${file.length} chars`
);
