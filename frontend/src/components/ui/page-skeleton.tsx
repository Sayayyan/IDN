import { cn } from "@/lib/utils";

/**
 * Shared route-level loading shell. Mirrors the `DashboardHeader` rhythm and
 * card spacing so the page does not jump when the real content replaces the
 * placeholder. Purely decorative blocks are hidden from assistive tech, which
 * only hears the status message.
 */
export function PageSkeleton({
  cards = 3,
  showHeader = true,
  className,
}: {
  cards?: number;
  showHeader?: boolean;
  className?: string;
}) {
  return (
    <div role="status" aria-live="polite" className={cn("w-full", className)}>
      <span className="sr-only">Memuat konten…</span>
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        {showHeader && (
          <div className="mb-7 border-b border-border pb-4">
            <div className="h-8 w-52 max-w-[70%] rounded-sm bg-surface-alt" />
            <div className="mt-3 h-4 w-80 max-w-full rounded-sm bg-surface-alt/70" />
          </div>
        )}
        <div className="flex flex-col gap-4">
          {Array.from({ length: cards }).map((_, index) => (
            <div key={index} className="surface-paper rounded-lg p-5 sm:p-6">
              <div className="h-4 w-36 max-w-[60%] rounded-sm bg-surface-alt" />
              <div className="mt-3 h-3 w-full rounded-sm bg-surface-alt/70" />
              <div className="mt-2 h-3 w-4/5 rounded-sm bg-surface-alt/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
