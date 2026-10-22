import { Skeleton } from "@/components/ui/skeleton";
import { getLocale } from "@/services/locale";

export default async function Loading() {
  const isId = (await getLocale()) === "id";
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">{isId ? "Memuat halaman" : "Loading page"}</span>
      <Skeleton className="h-3 w-28 rounded-none" />
      <Skeleton className="mt-5 h-10 w-80 max-w-full rounded-none" />
      <Skeleton className="mt-4 h-4 w-[34rem] max-w-full rounded-none" />
      <div className="mt-10 border-y border-border">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-border px-1 py-5 last:border-b-0">
            <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-4 w-48 max-w-1/2 rounded-none" />
              <Skeleton className="mt-2 h-3 w-80 max-w-4/5 rounded-none" />
            </div>
            <Skeleton className="h-3 w-16 shrink-0 rounded-none" />
          </div>
        ))}
      </div>
    </div>
  );
}
