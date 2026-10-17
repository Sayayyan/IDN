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
  const [pending, startTransition] = useTransition();
  const [submitting, setSubmitting] = useState(false);

  async function handleComplete() {
    setSubmitting(true);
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
    <Button onClick={handleComplete} disabled={submitting || pending}>
      {submitting || pending
        ? (isId ? "Menyimpan…" : "Saving…")
        : nextMaterialSlug
          ? (isId ? "Tandai Selesai & Lanjutkan →" : "Mark Complete & Continue →")
          : (isId ? "Tandai Selesai" : "Mark Complete")}
    </Button>
  );
}
