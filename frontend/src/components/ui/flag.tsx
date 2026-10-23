import { cn } from "@/lib/utils";

/**
 * Flags drawn as inline SVG.
 *
 * Windows has no colour-emoji flag glyphs (Segoe UI Emoji renders regional
 * indicators as the two letters), so `flagEmoji` alone degrades to "ID", "JP"
 * on the most common desktop. These marks are 4:3 plates that always render.
 */

const FLAGS: Record<string, { label: string; nodes: React.ReactNode }> = {
  indonesia: {
    label: "Indonesia",
    nodes: (
      <>
        <rect width="24" height="9" fill="#CE1126" />
        <rect y="9" width="24" height="9" fill="#FFFFFF" />
      </>
    ),
  },
  japan: {
    label: "Japan",
    nodes: (
      <>
        <rect width="24" height="18" fill="#FFFFFF" />
        <circle cx="12" cy="9" r="5.2" fill="#BC002D" />
      </>
    ),
  },
  "south-korea": {
    label: "South Korea",
    nodes: (
      <>
        <rect width="24" height="18" fill="#FFFFFF" />
        <circle cx="12" cy="9" r="4" fill="#CD2E3A" />
        <path d="M8 9a4 4 0 0 0 8 0 2 2 0 0 0-4 0 2 2 0 0 1-4 0Z" fill="#0047A0" />
        <path d="M4.2 5.2l2 1.1M3.4 7.6l2.4.5M19.8 5.2l-2 1.1M20.6 7.6l-2.4.5M4.2 12.8l2-1.1M3.4 10.4l2.4-.5M19.8 12.8l-2-1.1M20.6 10.4l-2.4-.5" stroke="#1B1B1B" strokeWidth="0.9" strokeLinecap="round" />
      </>
    ),
  },
  "united-kingdom": {
    label: "United Kingdom",
    nodes: (
      <>
        <rect width="24" height="18" fill="#012169" />
        <path d="M0 0l24 18M24 0L0 18" stroke="#FFFFFF" strokeWidth="3.6" />
        <path d="M0 0l24 18M24 0L0 18" stroke="#C8102E" strokeWidth="1.6" />
        <path d="M12 0v18M0 9h24" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M12 0v18M0 9h24" stroke="#C8102E" strokeWidth="3.2" />
      </>
    ),
  },
};

export interface FlagProps {
  slug: string;
  /** Fallback glyph when the slug has no drawing (kept for seeded emoji). */
  emoji?: string | null;
  className?: string;
  size?: number;
}

export function Flag({ slug, emoji, className, size = 36 }: FlagProps) {
  const flag = FLAGS[slug];

  if (!flag) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex items-center justify-center rounded-xs border border-border bg-surface-alt",
          className
        )}
        style={{ width: size, height: Math.round(size * 0.75), fontSize: Math.round(size * 0.5) }}
      >
        {emoji || "◎"}
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={flag.label}
      className={cn(
        "inline-block overflow-hidden rounded-xs border border-border-strong shadow-[0_1px_1px_rgba(78,54,30,0.14)]",
        className
      )}
      style={{ width: size, height: Math.round(size * 0.75) }}
    >
      <svg viewBox="0 0 24 18" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
        {flag.nodes}
      </svg>
    </span>
  );
}
