import type { JourneyProgress } from "@/types";

/**
 * Journey learning stages, in order: Bahan Belajar, Latihan, Simulasi Budaya,
 * Kuis Akhir. Completion is backend-authoritative (/me/progress journey detail
 * `stages`); this module only maps server-reported signals onto display.
 */
export const JOURNEY_STAGES = [
  { key: "materials", id: "Bahan Belajar", en: "Learning Materials" },
  { key: "practice", id: "Latihan", en: "Practice" },
  { key: "scenario", id: "Simulasi Budaya", en: "Culture Simulation" },
  { key: "quiz", id: "Kuis Akhir", en: "Final Quiz" },
] as const;

export type JourneyStageKey = (typeof JOURNEY_STAGES)[number]["key"];

function lessonRatio(progress: JourneyProgress): number {
  const total = progress.totalLessons ?? 0;
  if (total <= 0) return 0;
  return Math.min(1, (progress.completedLessons ?? 0) / total);
}

/**
 * Index of the current stage. Materials completion (lesson ratio) covers the
 * first stage; practice/scenario/quiz use their real server-reported
 * completion flags. Practice completion is carried in `practiceCompleted`
 * when the API provides it; otherwise ratio-based fallbacks apply.
 */
export function currentStageIndex(progress: JourneyProgress): number {
  if (progress.status === "completed") return JOURNEY_STAGES.length - 1;
  if (progress.status !== "in_progress") return 0;

  // The materials stage is gated by the *required* materials only. Optional
  // context materials (school, home, climate, ...) count toward the lesson
  // list but must never hold the stage back, so prefer the backend's
  // authoritative gate and fall back to the lesson ratio for older payloads.
  const materialsDone =
    progress.materialsCompleted ?? lessonRatio(progress) >= 1;
  if (!materialsDone) return 0;
  const practiceDone =
    (progress as JourneyProgress & { practiceCompleted?: boolean })
      .practiceCompleted ?? false;
  if (!practiceDone) return 1;
  if (!progress.scenarioCompleted) return 2;
  if (!progress.quizPassed) return 3;
  return 3;
}

/** Number of finished learning stages (0-4), used by labels and bars. */
export function completedStageCount(progress: JourneyProgress): number {
  if (progress.status === "completed") return JOURNEY_STAGES.length;
  if (progress.status !== "in_progress") return 0;

  return currentStageIndex(progress);
}

/**
 * Overall journey percentage: finished stages out of four. Derived from the
 * same stage count the label shows, so "1 of 4 stages" can never read 100%.
 * Per-lesson completion is reported separately ("% lessons complete").
 */
export function journeyStagePercent(progress: JourneyProgress): number {
  return Math.round((completedStageCount(progress) / JOURNEY_STAGES.length) * 100);
}

/** Materials-based share of progress; completion always reports 100%. */
export function journeyPercent(progress: JourneyProgress): number {
  if (progress.status === "completed") return 100;
  if (progress.status !== "in_progress") return 0;
  return Math.round(lessonRatio(progress) * 100);
}
