"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useLocale } from "@/components/locale-provider";

interface CompleteLessonButtonProps {
  lessonId: number;
  journeySlug: string;
  initiallyCompleted: boolean;
  nextLessonId: number | null;
  hasQuiz: boolean;
}

interface CompleteResponse {
  data: {
    alreadyCompleted: boolean;
    xpAwarded: number;
    xpTotal: number;
    level: number;
    journey: { status: string };
  };
}

/**
 * Marks a lesson complete through the BFF proxy. The server owns the
 * resulting state, XP, and journey status — this button only requests it.
 */
export function CompleteLessonButton({
  lessonId,
  journeySlug,
  initiallyCompleted,
  nextLessonId,
  hasQuiz,
}: CompleteLessonButtonProps) {
  const { locale } = useLocale();
  const isId = locale === "id";

  const [completed, setCompleted] = useState(initiallyCompleted);
  const [xpAwarded, setXpAwarded] = useState(0);
  const [journeyStatus, setJourneyStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function complete() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/progress/lessons/${lessonId}/complete`, {
        method: "POST",
      });
      const json = (await res.json().catch(() => ({}))) as Partial<CompleteResponse> & {
        message?: string;
      };
      if (!res.ok || !json.data) {
        throw new Error(json.message ?? "failed");
      }
      setCompleted(true);
      setXpAwarded(json.data.xpAwarded);
      setJourneyStatus(json.data.journey.status);
    } catch {
      setError(
        isId
          ? "Kami belum bisa menandai bahan belajar ini selesai. Coba lagi."
          : "We could not mark this learning material complete. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const journeyCompleted = journeyStatus === "completed";

  return (
    <div className="flex flex-col items-end gap-3">
      {error && (
        <Alert variant="danger" className="w-full">
          {error}
        </Alert>
      )}

      {completed ? (
        <div className="flex flex-col items-end gap-2 text-right">
          <p className="text-sm font-medium text-primary">
            ✓ {isId ? "Pelajaran selesai" : "Lesson complete"}
            {xpAwarded > 0 && (
              <span className="ml-2 font-normal text-text-muted">
                +{xpAwarded} XP
              </span>
            )}
          </p>
          {journeyCompleted && (
            <p className="text-xs text-text-muted">
              {isId
                ? "Kamu menyelesaikan seluruh perjalanan ini."
                : "You completed this entire journey."}
            </p>
          )}
        </div>
      ) : (
        <Button onClick={complete} isLoading={loading}>
          {isId ? "Tandai selesai" : "Mark complete"}
        </Button>
      )}

      {completed && nextLessonId ? (
        <Link href={`/journeys/${journeySlug}/lessons/${nextLessonId}`}>
          <Button variant="outline">
            {isId ? "Pelajaran berikutnya" : "Next lesson"}
          </Button>
        </Link>
      ) : completed && hasQuiz ? (
        <Link href={`/journeys/${journeySlug}`}>
          <Button variant="outline">
            {isId ? "Lihat tahap berikutnya" : "View next stage"}
          </Button>
        </Link>
      ) : null}
    </div>
  );
}
