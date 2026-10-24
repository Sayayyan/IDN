"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { contentApi } from "@/services/content";

interface Props {
  materialId: number;
  journeySlug: string;
  nextMaterialSlug: string | null;
  locale: "id" | "en";
}

/**
 * Explicit completion ("Tandai Selesai & Lanjutkan"). Completion is recorded
 * by the backend only when the user presses this — opening the page never
 * marks a material complete. Idempotent.
 */
export function CompleteMaterialButton({
  materialId,
  journeySlug,
  nextMaterialSlug,
  locale,
}: Props) {
  const isId = locale === "id";
  const router = useRouter();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [submitting, setSubmitting] = useState(false);

  async function handleComplete() {
    setSubmitting(true);
    setError(null);
    try {
      await contentApi.completeMaterial(materialId);
      setDone(true);
      startTransition(() => {
        if (nextMaterialSlug) {
          router.push(`/journeys/${journeySlug}/materials/${nextMaterialSlug}`);
        } else {
          router.push(`/journeys/${journeySlug}/materials`);
        }
        router.refresh();
      });
    } catch {
      setError(isId ? "Bahan belajar belum tersimpan. Periksa koneksi atau masuk kembali, lalu coba lagi." : "Your completion was not saved. Check your connection or sign in again, then retry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <p className="text-sm font-medium text-success" role="status">
        {isId ? "✓ Materi ditandai selesai" : "✓ Material marked complete"}
      </p>
    );
  }

  return (
    <div>
      <Button onClick={handleComplete} disabled={submitting || pending}>
        {submitting || pending
          ? (isId ? "Menyimpan…" : "Saving…")
          : nextMaterialSlug
            ? (isId ? "Tandai Selesai & Lanjutkan" : "Mark Complete & Continue")
            : (isId ? "Tandai Selesai" : "Mark Complete")}
      </Button>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
