import { cn } from "@/lib/utils";

export interface LogoProps {
  className?: string;
  showText?: boolean;
}

/**
 * The mark is a bridge, not a bloom: a single arch springing between two
 * piers, with a dialogue dot on each bank. It reads at 16px because it is
 * three strokes and two dots, and it shares the serif's curve.
 */
export function Logo({ className, showText = true }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="3" fill="var(--color-primary)" />
        {/* deck */}
        <path d="M4.5 20.5h23" stroke="var(--color-primary-ink)" strokeWidth="1.6" strokeLinecap="square" />
        {/* arch */}
        <path
          d="M8 20.5c0-5 3.6-9 8-9s8 4 8 9"
          stroke="var(--color-primary-ink)"
          strokeWidth="1.8"
          strokeLinecap="square"
        />
        {/* piers */}
        <path d="M8 20.5v3.2M24 20.5v3.2" stroke="var(--color-primary-ink)" strokeWidth="1.6" strokeLinecap="square" />
        {/* dialogue dots on the deck */}
        <circle cx="13" cy="24.4" r="1.15" fill="var(--color-primary-ink)" />
        <circle cx="19" cy="24.4" r="1.15" fill="var(--color-primary-ink)" />
      </svg>
      {showText && (
        <span className="font-heading text-[1.0625rem] font-semibold tracking-[-0.02em] text-fg">
          CultureBridge
        </span>
      )}
    </span>
  );
}
