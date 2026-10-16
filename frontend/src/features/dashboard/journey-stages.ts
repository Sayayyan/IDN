import type { JourneyProgress } from "@/types";

/**
 * Journey learning stages, in order. Display-only: the backend remains
 * authoritative for completion; this derives a coarse current stage from
 * progress signals available on the client.
 */
export const JOURNEY_STAGES = [
  { key: "language", id: "Bahasa", en: "Language" },
  { key: "practice", id: "Latihan", en: "Practice" },
  { key: "culture", id: "Wawasan Budaya", en: "Culture Insight" },
  { key: "scenario", id: "Skenario", en: "Scenario" },
  { key: "challenge", id: "Tantangan", en: "Challenge" },
] as const;

export type JourneyStageKey = (typeof JOURNEY_STAGES)[number]["key"];

/**
 * Derive the current stage index from journey progress.
 * Uses lesson completion ratio + quiz/scenario signals when available.
 */
export function currentStageIndex(
  progress: JourneyProgress,
  lessonCount: number
): number {
  if (progress.status === "completed") return JOURNEY_STAGES.length - 1;
  if (progress.status !== "in_progress") return 0;

  const lessonRatio = lessonCount > 0 ? Math.min(1, progress.languageScore / 100) : 0;
  if (lessonRatio <= 0) return 0;
  if (lessonRatio < 0.5) return 1;
  if (lessonRatio < 0.9) return 2;
  if (lessonRatio < 1) return 3;
  return 4;
}

/** Overall journey progress percent (display-only approximation). */
export function journeyPercent(progress: JourneyProgress): number {
  if (progress.status === "completed") return 100;
  if (progress.status !== "in_progress") return 0;
  // Average of the three server-reported score dimensions.
  return Math.round(
    (progress.languageScore + progress.cultureScore + progress.communicationScore) / 3
  );
}
