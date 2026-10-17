"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { contentApi } from "@/services/content";

/**
 * Completes the practice (Word Builder) stage for a journey. The backend
 * rejects the call with 403 PREREQUISITE_NOT_COMPLETED when required
 * materials are still incomplete.
 */
export function CompletePracticeButton({
  journeySlug,
  locked,
  locale,
}: {
  journeySlug: string;
  locked: boolean;
  locale: "id" | "en";
}) {
  const isId = locale === "id";
  const router = useRouter();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [, startTransition] = useTransition();

  async function handleComplete() {
    setSubmitting(true);
    setError(null);
    try {
      await contentApi.completePractice(journeySlug);
      setDone(true);
      startTransition(() => router.refresh());
    } catch (err) {
      const code = (err as { response?: { data?: { code?: string } } })?.response?.data?.code;
      setError(
        code === "PREREQUISITE_NOT_COMPLETED"
          ? (isId
            ? "Selesaikan bahan belajar wajib terlebih dahulu."
            : "Complete the required materials first.")
          : (isId ? "Terjadi kesalahan. Coba lagi." : "Something went wrong. Try again.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (locked || done) {
    return (
      <p className="text-sm font-medium text-success" role="status">
        {isId ? "✓ Latihan selesai" : "✓ Practice complete"}
      </p>
    );
  }

  return (
    <div>
      <Button onClick={handleComplete} disabled={submitting}>
        {submitting
          ? (isId ? "Menyimpan…" : "Saving…")
          : (isId ? "Tandai Latihan Selesai →" : "Mark Practice Complete →")}
      </Button>
      {error && (
        <p className="mt-2 text-sm text-coral" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
