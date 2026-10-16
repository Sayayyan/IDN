import { Skeleton } from "@/components/ui/skeleton";

/**
 * Dashboard skeleton — mirrors the final layout:
 * header → continue-learning card → 4 stat tiles → two-column section →
 * recommendation cards. Prevents layout shift.
 */
export default function DashboardLoading() {
  return (
    <div className="w-full">
      {/* Header. */}
      <div className="mb-8">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="mt-3 h-8 w-48" />
        <Skeleton className="mt-2 h-4 w-56" />
      </div>

      {/* Continue Learning card. */}
      <div className="mb-6 overflow-hidden rounded-xl border border-border bg-surface">
        <Skeleton className="h-1 w-full rounded-none" />
        <div className="p-6">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="mt-3 h-6 w-72 max-w-full" />
          <div className="mt-4 flex flex-wrap gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-20" />
            ))}
          </div>
          <Skeleton className="mt-4 h-2.5 w-full max-w-sm" />
        </div>
      </div>

      {/* Stat tiles. */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-5">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <div className="flex-1">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="mt-2 h-6 w-10" />
            </div>
          </div>
        ))}
      </div>

      {/* Culture progress + activity. */}
      <div className="mb-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-xl border border-border bg-surface p-6">
          <Skeleton className="h-5 w-36" />
          <div className="mt-5 flex flex-col gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i}>
                <div className="mb-2 flex justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
                <Skeleton className="h-2 w-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-6">
          <Skeleton className="h-5 w-32" />
          <div className="mt-5 flex h-36 items-end gap-2 sm:gap-3">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="flex-1" style={{ height: `${30 + ((i * 23) % 60)}%` }} />
            ))}
          </div>
        </div>
      </div>

      {/* Recommendations. */}
      <div className="mb-6">
        <Skeleton className="h-5 w-40" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-surface p-5">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="mt-2 h-5 w-36" />
              <Skeleton className="mt-3 h-3.5 w-full" />
              <Skeleton className="mt-2 h-3.5 w-4/5" />
              <Skeleton className="mt-5 h-9 w-32 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
