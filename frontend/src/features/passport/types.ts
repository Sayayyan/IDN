import type { Country } from "@/types";

export interface PassportCountry {
  country: Pick<Country, "id" | "name" | "slug" | "flagEmoji">;
  status: "not_started" | "in_progress" | "completed";
  isActive: boolean;
  stamp: { earnedAt: string } | null;
  progress: { journeysTotal: number; journeysCompleted: number; percent: number; completed: boolean };
  counts: { journeysCompleted: number; materialsCompleted: number; missionsCompleted: number; quizzesPassed: number };
  reviewUrl: string;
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
}
