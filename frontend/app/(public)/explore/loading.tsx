import { CountryCardSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-10 flex flex-col gap-3">
        <div className="skeleton-shimmer h-10 w-64 rounded-md" />
        <div className="skeleton-shimmer h-4 w-96 rounded-md" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <CountryCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
