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
  cultureInterestIds?: number[];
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
  scenarios?: Array<{ id: number; title: string; description: string }>;
}

export interface Lesson {
  id: number;
  journeyId: number;
  title: string;
  order: number;
  content: string;
  slug?: string | null;
  summary?: string | null;
  estimatedMinutes?: number;
  isRequired?: boolean;
  sections?: LessonSection[];
  expressions?: Expression[];
  cultureInsights?: CultureInsight[];
}

export type LessonSectionType =
  | "text"
  | "culture_note"
  | "expression"
  | "example"
  | "tip"
  | "warning"
  | "key_takeaway";

export interface LessonSection {
  id: number;
  lessonId: number;
  type: LessonSectionType;
  title: string | null;
  content: string | null;
  metadata: Record<string, unknown> | null;
  sortOrder: number;
}

export interface JourneyMaterialsProgress {
  requiredMaterialsTotal: number;
  requiredMaterialsCompleted: number;
  materialProgressPercent: number;
  materialsCompleted: number;
  materialsRemaining: number;
  allRequiredMaterialsCompleted: boolean;
}

export interface JourneyMaterialsIndex {
  journey: {
    id: number;
    slug: string;
    title: string;
    country: { name: string; slug: string; flagEmoji: string | null };
  };
  materials: Array<{
    id: number;
    slug: string | null;
    title: string;
    summary: string | null;
    estimatedMinutes: number;
    order: number;
    isRequired: boolean;
    status: "not_started" | "in_progress" | "completed";
  }>;
  progress: JourneyMaterialsProgress;
}

export interface CulturePathState {
  activeCulture: {
    id: number;
    name: string;
    slug: string;
    flagEmoji: string | null;
    progress: {
      journeysTotal: number;
      journeysCompleted: number;
      percent: number;
      completed: boolean;
    };
    journeys?: Array<{
      id: number;
      slug: string;
      title: string;
      difficulty: string;
      isCompleted: boolean;
      stageAccess: Record<string, boolean>;
    }>;
    canChooseNextCulture: boolean;
  } | null;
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
  journeySlug?: string;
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

export interface NextAction {
  type: string;
  journeySlug?: string;
  material?: string;
  url: string;
}

export interface LearnerProgress {
  summary: ProgressSummary;
  levelProgress: LevelProgress;
  journeys: JourneyProgress[];
  completedLessonIds: number[];
  activeCulture?: {
    id: number;
    name: string;
    slug: string;
    flagEmoji: string | null;
    journeysTotal: number;
    journeysCompleted: number;
    percent: number;
    completed: boolean;
  } | null;
  nextAction?: NextAction | null;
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
  lastActivityAt?: string | null;
  totalLessons?: number;
  completedLessons?: number;
  practiceCompleted?: boolean;
  scenarioCompleted?: boolean;
  quizPassed?: boolean;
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

// ---------------------------------------------------------------------------
// Admin CMS payloads
// ---------------------------------------------------------------------------

export interface AdminCountry extends Country {
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminJourney extends Journey {
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  scenarioCount?: number;
  lessons?: Lesson[];
}

export interface AdminLesson {
  id: number;
  journeyId: number;
  title: string;
  order: number;
  content: string | null;
  slug?: string | null;
  summary?: string | null;
  estimatedMinutes?: number;
  isRequired?: boolean;
  isPublished?: boolean;
  createdAt: string;
  updatedAt: string;
  expressionCount?: number;
  cultureInsightCount?: number;
  expressions?: Expression[];
  cultureInsights?: CultureInsight[];
  sections?: LessonSection[];
}

export interface AdminScenario extends Scenario {
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  situationCount?: number;
}

export interface AdminScenarioSituation extends ScenarioSituation {
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminScenarioChoice extends ScenarioChoice {
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminQuiz extends Quiz {
  createdAt: string;
  updatedAt: string;
}

export interface AdminQuizQuestion {
  id: number;
  quizId: number;
  questionText: string;
  type: string;
  audioUrl: string | null;
  order: number;
  options?: AdminQuizOption[];
}

export interface AdminQuizOption {
  id: number;
  questionId: number;
  optionText: string;
  sortOrder: number;
  isCorrect: boolean;
  explanation: string | null;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  xpTotal: number;
  level: number;
  emailVerifiedAt: string | null;
  createdAt: string;
  lessonsCompleted: number;
  journeysCompleted: number;
  scenarioAttempts: number;
  quizAttempts: number;
}

export interface AdminAnalyticsOverview {
  users: {
    total: number;
    newThisWeek: number;
    activeLearners: number;
  };
  content: {
    countries: number;
    journeys: number;
    publishedJourneys: number;
    achievements: number;
  };
  learning: {
    journeysStarted: number;
    journeysCompleted: number;
    lessonsCompleted: number;
    scenariosCompleted: number;
    quizzesPassed: number;
    quizPassRate: number;
  };
  gamification: {
    totalXp: number;
    achievementsUnlocked: number;
  };
}

export interface AnalyticsXpPoint {
  date: string;
  total: number;
}

export interface AnalyticsTopJourney {
  journeyId: number;
  journeyTitle: string | null;
  completions: number;
}

export interface AdminXpRules {
  lessonXp: number;
  scenarioXp: number;
  dailyCap: number;
  levelCurveFormula: string;
  levels: Array<{ level: number; cumulativeXp: number }>;
  sources: Array<{
    key: string;
    label: string;
    value: number | string;
    configurable: boolean;
  }>;
}

export interface AdminAchievementWithUnlocks {
  id: number;
  slug: string;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  requirementType: string;
  requirementValue: number;
  unlockCount: number;
}
