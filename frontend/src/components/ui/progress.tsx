import { cn } from "@/lib/utils";

export interface ProgressProps {
  value: number;
  max?: number;
  label?: string;
  className?: string;
  indicatorClassName?: string;
}

/**
 * A measuring rule: squared track, brick fill, tick marks fading behind the
 * fill. No rounded candy bar.
 */
export function Progress({
  value,
  max = 100,
  label,
  className,
  indicatorClassName,
}: ProgressProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs font-medium text-text-muted">{label}</span>
          <span className="num text-xs font-semibold text-fg">{Math.round(percent)}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        className={cn(
          "relative h-2 w-full overflow-hidden rounded-xs border border-border-strong bg-bg-deep",
          className
        )}
      >
        <div
          className={cn(
            "relative h-full rounded-xs bg-primary transition-[width] duration-500 ease-out",
            indicatorClassName
          )}
          style={{ width: `${percent}%` }}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to right, rgba(255,255,255,0.55) 0 1px, transparent 1px 5px)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
