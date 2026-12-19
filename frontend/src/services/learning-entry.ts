import { contentApi } from "@/services/content";
import { serverFetch } from "@/services/server";
import type { Journey, LearnerProgress } from "@/types";

/**
 * Resolve the journey a learner last touched. The sidebar shortcuts for
 * Bahan Belajar and Latihan use this so they open the same journey the
 * dashboard would continue, instead of asking the learner to pick again.
 */
export async function getLatestLearningJourney(): Promise<Journey | null> {
  const response = await serverFetch<{ data: LearnerProgress }>("/me/progress");
  if (!response) return null;

  const catalog = await contentApi.journeys().catch(() => [] as Journey[]);
  const latest = (rows: LearnerProgress["journeys"]) =>
    rows
      .slice()
      .sort(
        (a, b) =>
          new Date(b.lastActivityAt ?? b.startedAt ?? 0).getTime() -
          new Date(a.lastActivityAt ?? a.startedAt ?? 0).getTime()
      )
      .map((row) => catalog.find((journey) => journey.id === row.journeyId))
      .find((journey): journey is Journey => !!journey);

  return (
    latest(response.data.journeys.filter((row) => row.status === "in_progress")) ??
    latest(response.data.journeys.filter((row) => row.status === "paused")) ??
    latest(response.data.journeys.filter((row) => row.status === "completed")) ??
    null
  );
}
