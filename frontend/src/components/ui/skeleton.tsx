import { cn } from "@/lib/utils";
import { getLocale } from "@/services/locale";

export interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

export function Skeleton({ className, style }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      style={style}
      className={cn("skeleton-shimmer rounded-md", className)}
    />
  );
}

export function CountryCardSkeleton() {
  return (
    <div className="border-t border-border pt-5">
      <div className="mb-5 flex items-center justify-between">
        <Skeleton className="h-7 w-9 rounded-none" />
        <Skeleton className="h-4 w-4 rounded-none" />
      </div>
      <Skeleton className="h-4 w-24 rounded-none" />
      <Skeleton className="mt-3 h-3 w-full rounded-none" />
      <Skeleton className="mt-2 h-3 w-5/6 rounded-none" />
      <Skeleton className="mt-6 h-2.5 w-20 rounded-none" />
    </div>
  );
}

export async function LandingPageSkeleton() {
  const isId = (await getLocale()) === "id";
  return (
    <div className="bg-white dark:bg-[#0c1220]" aria-busy="true" aria-live="polite">
      <span className="sr-only">{isId ? "Memuat CultureBridge" : "Loading CultureBridge"}</span>

      <section className="border-b border-border py-16 sm:py-24 lg:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-20">
          <div>
            <Skeleton className="h-3 w-52 rounded-none" />
            <div className="mt-7 space-y-3">
              <Skeleton className="h-12 w-full max-w-lg rounded-none sm:h-16" />
              <Skeleton className="h-12 w-11/12 max-w-lg rounded-none sm:h-16" />
              <Skeleton className="h-12 w-3/4 max-w-sm rounded-none sm:h-16" />
            </div>
            <Skeleton className="mt-8 h-4 w-full max-w-lg rounded-none" />
            <Skeleton className="mt-3 h-4 w-4/5 max-w-md rounded-none" />
            <div className="mt-8 flex gap-5">
              <Skeleton className="h-10 w-40 rounded-full" />
              <Skeleton className="h-10 w-36 rounded-full" />
            </div>
          </div>

          <div className="border border-border bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] dark:bg-[#111827]">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <Skeleton className="h-2.5 w-28 rounded-none" />
              <Skeleton className="h-2.5 w-10 rounded-none" />
            </div>
            <div className="mt-7 flex gap-3">
              <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-2.5 w-28 rounded-none" />
                <Skeleton className="mt-3 h-6 w-40 rounded-none" />
                <Skeleton className="mt-2 h-3 w-64 max-w-full rounded-none" />
              </div>
            </div>
            <Skeleton className="mt-7 h-12 w-full rounded-none" />
            <Skeleton className="mt-2 h-12 w-full rounded-none" />
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <Skeleton className="h-3 w-52 rounded-none" />
              <Skeleton className="h-3 w-20 rounded-none" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Skeleton className="h-3 w-40 rounded-none" />
          <Skeleton className="mt-4 h-8 w-96 max-w-full rounded-none" />
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => <CountryCardSkeleton key={index} />)}
          </div>
        </div>
      </section>

      <section className="border-t border-border py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Skeleton className="h-3 w-32 rounded-none" />
          <Skeleton className="mt-4 h-9 w-[34rem] max-w-full rounded-none" />
          <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="border-t border-border pt-4">
                <Skeleton className="h-2.5 w-5 rounded-none" />
                <Skeleton className="mt-5 h-4 w-24 rounded-none" />
                <Skeleton className="mt-3 h-3 w-full rounded-none" />
                <Skeleton className="mt-2 h-3 w-4/5 rounded-none" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Skeleton className="h-3 w-36 rounded-none" />
          <Skeleton className="mt-5 h-10 w-[32rem] max-w-full rounded-none" />
          <div className="mt-9 grid min-h-80 border border-border lg:grid-cols-[0.82fr_1.18fr]">
            <div className="border-b border-border p-8 lg:border-b-0 lg:border-r">
              <Skeleton className="h-8 w-10 rounded-none" />
              <Skeleton className="mt-12 h-3 w-40 rounded-none" />
              <div className="mt-6 space-y-5">
                {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-4 w-4/5 rounded-none" />)}
              </div>
            </div>
            <div className="bg-slate-50 p-8 dark:bg-slate-900/50">
              <div className="mx-auto max-w-lg border border-border bg-white p-7 dark:bg-[#111827]">
                <Skeleton className="h-4 w-44 rounded-none" />
                <Skeleton className="mt-8 h-1 w-full rounded-none" />
                <Skeleton className="mt-7 h-5 w-full rounded-none" />
                <Skeleton className="mt-3 h-5 w-4/5 rounded-none" />
                <div className="mt-6 grid gap-2 sm:grid-cols-2">
                  <Skeleton className="h-12 w-full rounded-none" />
                  <Skeleton className="h-12 w-full rounded-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function DashboardSectionSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-8 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3 p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-2 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
