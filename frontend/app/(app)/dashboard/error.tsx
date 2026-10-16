"use client";

import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/locale-provider";

/**
 * Route-level error boundary. A failed load shows a contextual retry
 * instead of a blank page.
 */
export default function DashboardError({
  reset,
}: {
  reset: () => void;
}) {
  const { locale } = useLocale();
  const isId = locale === "id";

  return (
    <div className="flex min-h-[50vh] w-full flex-col items-center justify-center rounded-xl border border-border bg-surface p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-danger">
        {isId ? "Terjadi kesalahan" : "Something went wrong"}
      </p>
      <h2 className="mt-2 font-heading text-lg font-semibold text-fg">
        {isId
          ? "Dashboard belum dapat dimuat."
          : "The dashboard could not be loaded."}
      </h2>
      <p className="mt-1.5 max-w-sm text-sm text-text-muted">
        {isId
          ? "Periksa koneksi atau layanan backend, lalu coba lagi."
          : "Check your connection or the backend service, then try again."}
      </p>
      <Button className="mt-5" onClick={reset}>
        {isId ? "Coba Lagi" : "Try again"}
      </Button>
    </div>
  );
}
