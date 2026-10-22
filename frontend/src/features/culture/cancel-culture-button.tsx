"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ApiError } from "@/services/api";
import { contentApi } from "@/services/content";

interface CancelCultureButtonProps {
  isId: boolean;
  countryName: string;
  className?: string;
}

/**
 * Leaves the active culture path without touching learning history.
 *
 * The backend only clears the active-culture pointer, so every completed
 * lesson, practice, mission and quiz remains in the learner's passport. After
 * confirmation the learner is taken back to Explore to choose another culture.
 */
export function CancelCultureButton({
  isId,
  countryName,
  className,
}: CancelCultureButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCancel() {
    setLoading(true);
    setError("");

    try {
      await contentApi.cancelCulture();
      router.push("/explore");
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : isId
            ? "Perjalanan budaya belum dapat dibatalkan. Coba lagi."
            : "The culture journey could not be cancelled. Please try again."
      );
      setLoading(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={className}
        aria-haspopup="dialog"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
      >
        {isId ? "Batalkan perjalanan budaya" : "Cancel culture journey"}
      </Button>

      <Dialog
        open={open}
        onClose={() => {
          if (!loading) setOpen(false);
        }}
        title={isId ? "Batalkan perjalanan budaya?" : "Cancel culture journey?"}
        description={
          isId
            ? `Perjalanan budaya ${countryName} akan dihentikan. Progres belajarmu tetap tersimpan di Jejak Budaya, dan kamu bisa memilih budaya lain.`
            : `Your ${countryName} culture journey will be stopped. Your learning progress stays in your Culture Passport, and you can choose another culture.`
        }
      >
        {error && (
          <p role="alert" className="rounded-md border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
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
            onClick={handleCancel}
            isLoading={loading}
          >
            {isId ? "Ya, batalkan" : "Yes, cancel"}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
