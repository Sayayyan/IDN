import type { JourneyProgress } from "@/types";

/**
 * Journey learning stages, in order. Completion is backend-authoritative;
 * this module only maps the server-reported completion signals
 * (lesson counts, scenario completion, quiz pass) onto the display.
 */
export const JOURNEY_STAGES = [
  { key: "language", id: "Bahasa", en: "Language" },
  { key: "practice", id: "Latihan", en: "Practice" },
  { key: "culture", id: "Wawasan Budaya", en: "Culture Insight" },
  { key: "scenario", id: "Skenario", en: "Scenario" },
  { key: "challenge", id: "Tantangan", en: "Challenge" },
] as const;

export type JourneyStageKey = (typeof JOURNEY_STAGES)[number]["key"];

function lessonRatio(progress: JourneyProgress): number {
  const total = progress.totalLessons ?? 0;
  if (total <= 0) return 0;
  return Math.min(1, (progress.completedLessons ?? 0) / total);
}

/**
 * Index of the current stage. Lessons cover the first three stages
 * (by thirds of completion); scenario and challenge use their real
 * server-reported completion flags.
 */
export function currentStageIndex(progress: JourneyProgress): number {
  if (progress.status === "completed") return JOURNEY_STAGES.length - 1;
  if (progress.status !== "in_progress") return 0;

  const ratio = lessonRatio(progress);
  if (ratio < 1 / 3) return 0;
  if (ratio < 2 / 3) return 1;
  if (ratio < 1) return 2;
  if (!progress.scenarioCompleted) return 3;
  if (!progress.quizPassed) return 4;
  return 4;
}

/** Share of lessons completed — labeled as lessons, never as a score. */
export function journeyPercent(progress: JourneyProgress): number {
  if (progress.status === "completed") return 100;
  if (progress.status !== "in_progress") return 0;
  return Math.round(lessonRatio(progress) * 100);
}
