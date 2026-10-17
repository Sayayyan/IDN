import type { JourneyProgress } from "@/types";

/**
 * Journey learning stages, in order: Bahan Belajar → Latihan → Simulasi →
 * Kuis. Completion is backend-authoritative (/me/progress journey detail
 * `stages`); this module only maps server-reported signals onto display.
 */
export const JOURNEY_STAGES = [
  { key: "materials", id: "Bahan Belajar", en: "Materials" },
  { key: "practice", id: "Latihan", en: "Practice" },
  { key: "scenario", id: "Simulasi", en: "Simulation" },
  { key: "quiz", id: "Kuis", en: "Quiz" },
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

  const ratio = lessonRatio(progress);
  if (ratio < 1) return 0;
  const practiceDone =
    (progress as JourneyProgress & { practiceCompleted?: boolean })
      .practiceCompleted ?? false;
  if (!practiceDone) return 1;
  if (!progress.scenarioCompleted) return 2;
  if (!progress.quizPassed) return 3;
  return 3;
}

/** Materials-based share of progress; completion always reports 100%. */
export function journeyPercent(progress: JourneyProgress): number {
  if (progress.status === "completed") return 100;
  if (progress.status !== "in_progress") return 0;
  return Math.round(lessonRatio(progress) * 100);
}
