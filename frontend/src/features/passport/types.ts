import type { Country } from "@/types";

export interface PassportCountry {
  country: Pick<Country, "id" | "name" | "slug" | "flagEmoji">;
  status: "not_started" | "in_progress" | "completed";
  isActive: boolean;
  stamp: { earnedAt: string } | null;
  startedAt: string | null;
  progress: { journeysTotal: number; journeysCompleted: number; percent: number; completed: boolean };
  counts: { journeysCompleted: number; materialsCompleted: number; missionsCompleted: number; quizzesPassed: number };
  reviewUrl: string;
}

export interface PassportCrossCulturalPair {
  id: number;
  slug: string;
  title: string;
  titleId: string | null;
  countryA: Pick<Country, "id" | "name" | "slug" | "flagEmoji"> | null;
  countryB: Pick<Country, "id" | "name" | "slug" | "flagEmoji"> | null;
}

export interface PassportCrossCultural {
  /** Completed challenges, each of which has earned one cross-cultural stamp. */
  stamps: Array<PassportCrossCulturalPair & { completedAt: string }>;
  /** Unlocked challenges whose pair has not been completed yet. */
  available: PassportCrossCulturalPair[];
  /** Countries whose required Culture Paths are completed (map nodes). */
  nodes: Array<Pick<Country, "id" | "name" | "slug" | "flagEmoji">>;
}

export interface PassportData {
  summary: {
    culturesExplored: number;
    culturePathsCompleted: number;
    journeysCompleted: number;
    materialsCompleted: number;
    missionsCompleted: number;
    quizzesPassed: number;
    totalXp: number;
  };
  countries: PassportCountry[];
  crossCultural: PassportCrossCultural;
}
