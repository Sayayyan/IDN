export type UserRole = "guest" | "user" | "admin";

export type LearningGoal = "study" | "travel" | "friends" | "cultural_exploration";

export type JourneyStatus = "not_started" | "in_progress" | "completed";

export type ScenarioFeedback = "great" | "good" | "could_be_better";

export type ThemePreference = "light" | "dark" | "system";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  xpTotal: number;
  level: number;
  profile?: UserProfile;
}

export interface UserProfile {
  displayName: string;
  avatarUrl: string | null;
  originCountryId: number | null;
  learningGoal: LearningGoal | null;
  preferredTheme: ThemePreference;
  onboardingCompleted: boolean;
}

export interface Country {
  id: number;
  name: string;
  slug: string;
  flagEmoji: string;
  flagImage: string | null;
  introduction: string;
  sortOrder: number;
  isPublished: boolean;
  journeyCount?: number;
  progress?: number;
  keyTopics?: string[];
  journeys?: Journey[];
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface Journey {
  id: number;
  countryId: number;
  categoryId: number;
  title: string;
  slug: string;
  description: string;
  coverImage: string | null;
  difficulty: string;
  sortOrder: number;
  isPublished: boolean;
  xpReward: number;
  country?: Country;
  category?: Category;
  progress?: JourneyProgress;
  lessonCount?: number;
}

export interface Lesson {
  id: number;
  journeyId: number;
  title: string;
  order: number;
  content: string;
  expressions?: Expression[];
  cultureInsights?: CultureInsight[];
}

export interface Expression {
  id: number;
  lessonId: number;
  originalText: string;
  transliteration: string | null;
  translation: string;
  audioUrl: string | null;
  usageExplanation: string;
  formality: string;
  exampleSituation: string;
  sortOrder: number;
}

export interface CultureInsight {
  id: number;
  lessonId: number;
  title: string;
  body: string;
  sortOrder: number;
}

export interface Scenario {
  id: number;
  journeyId: number;
  title: string;
  description: string;
  coverImage: string | null;
  isPublished: boolean;
  situations?: ScenarioSituation[];
}

export interface ScenarioSituation {
  id: number;
  scenarioId: number;
  order: number;
  storyText: string;
  characterName: string;
  characterAvatar: string | null;
  illustrationUrl: string | null;
  isEntry: boolean;
  choices?: ScenarioChoice[];
}

export interface ScenarioChoice {
  id: number;
  situationId: number;
  choiceText: string;
  feedbackTitle: string;
  feedbackBody: string;
  feedbackCategory: ScenarioFeedback;
  communicationImpact: number;
  respectImpact: number;
  adaptabilityImpact: number;
  culturalKnowledgeImpact: number;
  nextSituationId: number | null;
}

export interface Quiz {
  id: number;
  journeyId: number;
  title: string;
  description: string | null;
  xpReward: number;
  passThreshold: number;
  isPublished: boolean;
  questionCount?: number;
  questions?: QuizQuestion[];
}

export interface QuizQuestion {
  id: number;
  quizId: number;
  questionText: string;
  type: string;
  audioUrl: string | null;
  order: number;
  options?: QuizOption[];
}

export interface QuizOption {
  id: number;
  questionId: number;
  optionText: string;
  sortOrder: number;
  /** Only present after submitting an attempt (server-side review). */
  isCorrect?: boolean;
  explanation?: string;
}

export interface QuizReviewItem {
  questionId: number;
  isCorrect: boolean;
  correctOptionId: number;
  explanation: string | null;
}

export interface QuizAttemptResult {
  attempt: {
    id: number;
    quizId: number;
    score: number;
    total: number;
    isPassed: boolean;
    startedAt: string | null;
    completedAt: string | null;
  };
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
  xpAwarded: number;
  review: QuizReviewItem[];
  xpTotal: number;
  level: number;
  levelProgress: LevelProgress;
  unlockedAchievements: Achievement[];
}

export interface LevelProgress {
  level: number;
  current: number;
  required: number;
  percent: number;
}

export interface ProgressSummary {
  culturesExplored: number;
  journeysCompleted: number;
  journeysInProgress: number;
  lessonsCompleted: number;
  totalXp: number;
  level: number;
}

export interface LearnerProgress {
  summary: ProgressSummary;
  levelProgress: LevelProgress;
  journeys: JourneyProgress[];
  completedLessonIds: number[];
}

export interface JourneyProgress {
  userId: number;
  journeyId: number;
  status: JourneyStatus;
  languageScore: number;
  cultureScore: number;
  communicationScore: number;
  startedAt: string | null;
  completedAt: string | null;
  journey?: Journey;
}


export interface CulturalScore {
  communication: number;
  respect: number;
  adaptability: number;
  culturalKnowledge: number;
}

export interface Achievement {
  id: number;
  slug: string;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  requirementType: string;
  requirementValue: number;
  unlockedAt?: string | null;
}

export interface CulturalMilestone {
  id: number;
  userId: number;
  countryId: number;
  milestoneType: string;
  milestoneName: string;
  unlockedAt: string;
  country?: Country;
}

export interface CulturalProgress {
  user: User;
  explorerLevel: number;
  totalXp: number;
  countriesExplored: number;
  journeysCompleted: number;
  milestones: CulturalMilestone[];
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  meta?: {
    page?: number;
    perPage?: number;
    total?: number;
    lastPage?: number;
  };
}

export interface ApiErrorResponse {
  message: string;
  errors?: Record<string, string[]>;
}
