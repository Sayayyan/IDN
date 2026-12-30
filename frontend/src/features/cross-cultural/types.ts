/** Shared shapes for the Cross-Cultural Challenge learner UI. */

export interface PairCountry {
  id: number;
  name: string;
  slug: string;
  flagEmoji: string | null;
}

export interface ChallengeChoice {
  id: number;
  text: string;
  suitability: "highly_appropriate" | "acceptable" | "less_appropriate";
  feedback: string | null;
  culturalReason: string | null;
}

export interface ChallengeSituation {
  id: number;
  title: string | null;
  situation: string;
  learningObjective: string | null;
  relatedTopic: string | null;
  cultureAContext: string | null;
  cultureBContext: string | null;
  note: string | null;
  choices: ChallengeChoice[];
}

export interface CrossCulturalChallenge {
  id: number;
  slug: string;
  title: string | null;
  description: string | null;
  category?: MissionCategory;
  difficulty?: MissionDifficulty;
  countryA: PairCountry | null;
  countryB: PairCountry | null;
  estimatedMinutes: number;
  completedAt: string | null;
  situations: ChallengeSituation[];
}

/** One graded situation row inside the completion result. */
export interface ResultSituation {
  id: number;
  title: string | null;
  relatedTopic: string | null;
  choiceId: number;
  choiceText: string | null;
  suitability: "highly_appropriate" | "acceptable" | "less_appropriate";
  feedback: string | null;
  culturalReason: string | null;
  cultureAContext: string | null;
  cultureBContext: string | null;
  note: string | null;
}

export interface CrossCulturalResult {
  challengeId: number;
  slug: string;
  title: string | null;
  countryA: PairCountry | null;
  countryB: PairCountry | null;
  mastered: string[];
  revisit: string[];
  situations: ResultSituation[];
  alreadyCompleted: boolean;
  completedAt: string | null;
  xpAwarded: number;
  xpTotal: number;
  level: number;
  unlockedAchievements: Array<{ id: number; name: string; description?: string }>;
}

export type MissionCategory = "technology" | "language" | "leadership";
export type MissionDifficulty = "beginner" | "intermediate" | "advanced";

export interface ChallengeCatalogueItem {
  id: number;
  slug: string;
  title: string | null;
  description: string | null;
  category: MissionCategory;
  difficulty: MissionDifficulty;
  xpReward: number;
  countryA: PairCountry | null;
  countryB: PairCountry | null;
  countryAComplete: boolean;
  countryBComplete: boolean;
  unlocked: boolean;
  status: "available" | "locked" | "completed";
  estimatedMinutes: number;
  situationCount: number;
}

export type Suitability = "highly_appropriate" | "acceptable" | "less_appropriate";
