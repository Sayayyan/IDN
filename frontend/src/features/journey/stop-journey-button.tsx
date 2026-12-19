"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ApiError } from "@/services/api";
import { contentApi } from "@/services/content";
import { cn } from "@/lib/utils";

interface StopJourneyButtonProps {
  isId: boolean;
  journeyId: number;
  journeyTitle: string;
  className?: string;
}

/**
 * Pauses a journey without deleting any learning history.
 *
 * The backend only changes the journey status to `paused` (and clears the
 * matching active-culture pointer). Lessons, practice, simulations, quiz
 * results, XP, and achievements stay intact, so the learner can resume later.
 */
export function StopJourneyButton({
  isId,
  journeyId,
  journeyTitle,
  className,
}: StopJourneyButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleStop() {
    setLoading(true);
    setError("");

    try {
      await contentApi.stopJourney(journeyId);
      router.push("/explore");
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : isId
            ? "Perjalanan belum dapat dihentikan. Coba lagi."
            : "The journey could not be stopped. Please try again."
      );
      setLoading(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={cn("text-text-muted hover:text-fg", className)}
        aria-haspopup="dialog"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
      >
        {isId ? "Hentikan Perjalanan" : "Stop Journey"}
      </Button>

      <Dialog
        open={open}
        onClose={() => {
          if (!loading) setOpen(false);
        }}
        title={isId ? "Hentikan perjalanan ini?" : "Stop this journey?"}
        description={
          isId
            ? `Perjalanan "${journeyTitle}" akan dihentikan sementara. Semua progres belajarmu tetap tersimpan dan bisa dilanjutkan lagi kapan saja. Kamu bisa memulai perjalanan baru sekarang.`
            : `"${journeyTitle}" will be paused. All your learning progress stays saved, and you can continue it again later. You can start a new journey now.`
        }
      >
        {error && (
          <p
            role="alert"
            className="rounded-md border border-danger/30 bg-danger/5 p-3 text-sm text-danger"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={loading}
          >
            {isId ? "Tetap lanjut" : "Keep learning"}
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleStop}
            isLoading={loading}
          >
            {isId ? "Ya, hentikan" : "Yes, stop"}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
