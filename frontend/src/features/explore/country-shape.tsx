import { COUNTRY_SHAPES } from "./country-shapes";

interface CountryShapeProps {
  /** CultureBridge country slug, e.g. "japan". */
  slug?: string | null;
  /** Accessible name; falls back to the dataset's English name. */
  label?: string;
  className?: string;
  /** Set when a neighbouring text already names the country. */
  decorative?: boolean;
}

/**
 * Inlined country outline (see `country-shapes.ts`). Pure server-rendered SVG:
 * no mapping library, no runtime request. Unknown slugs render nothing, so a
 * country without outline data never breaks a card.
 */
export function CountryShape({ slug, label, className, decorative = false }: CountryShapeProps) {
  const shape = slug ? COUNTRY_SHAPES[slug] : undefined;
  if (!shape) return null;

  return (
    <svg
      viewBox={shape.viewBox}
      className={className}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : label ?? shape.name}
      focusable="false"
    >
      <path d={shape.path} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
