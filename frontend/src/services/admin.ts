import { api, unwrap } from "./api";
import type {
  AdminAnalyticsOverview,
  AdminAchievementWithUnlocks,
  AdminCountry,
  AdminJourney,
  AdminLesson,
  AdminLessonPractice,
  AdminQuiz,
  AdminScenario,
  AdminUser,
  AdminXpRules,
  AnalyticsTopJourney,
  AnalyticsXpPoint,
  ApiResponse,
  Category,
  CultureInsight,
  Expression,
  ScenarioChoice,
  ScenarioSituation,
} from "@/types";

/**
 * Admin CMS client. All requests go through the Next.js BFF at /api/admin/*
 * so the bearer token never touches the browser.
 */

const base = "/api/admin";

function path(p: string): string {
  return `${base}${p}`;
}

export const adminApi = {
  // --- Analytics --------------------------------------------------------
  analyticsOverview: () =>
    unwrap(api.get<ApiResponse<AdminAnalyticsOverview>>(path("/analytics/overview"))),
  analyticsXpTrend: (days = 14) =>
    unwrap(
      api.get<ApiResponse<AnalyticsXpPoint[]>>(path("/analytics/xp-trend"), {
        params: { days },
      })
    ),
  analyticsTopJourneys: () =>
    unwrap(api.get<ApiResponse<AnalyticsTopJourney[]>>(path("/analytics/top-journeys"))),

  // --- XP rules (read-only) ---------------------------------------------
  xpRules: () =>
    unwrap(api.get<ApiResponse<AdminXpRules>>(path("/xp-rules"))),

  // --- Achievements (admin read-only with unlock counts) ---------------
  achievements: () =>
    unwrap(api.get<ApiResponse<AdminAchievementWithUnlocks[]>>(path("/achievements"))),

  // --- Countries --------------------------------------------------------
  countries: () =>
    unwrap(api.get<ApiResponse<AdminCountry[]>>(path("/countries"))),
  country: (id: number) =>
    unwrap(api.get<ApiResponse<AdminCountry>>(path(`/countries/${id}`))),
  createCountry: (body: Record<string, unknown>) =>
    unwrap(api.post<ApiResponse<AdminCountry>>(path("/countries"), body)),
  updateCountry: (id: number, body: Record<string, unknown>) =>
    unwrap(api.put<ApiResponse<AdminCountry>>(path(`/countries/${id}`), body)),
  deleteCountry: (id: number) =>
    api.delete(path(`/countries/${id}`)),

  // --- Categories -------------------------------------------------------
  categories: () =>
    unwrap(api.get<ApiResponse<Category[]>>(path("/categories"))),
  createCategory: (body: Record<string, unknown>) =>
    unwrap(api.post<ApiResponse<Category>>(path("/categories"), body)),
  updateCategory: (id: number, body: Record<string, unknown>) =>
    unwrap(api.put<ApiResponse<Category>>(path(`/categories/${id}`), body)),
  deleteCategory: (id: number) => api.delete(path(`/categories/${id}`)),

  // --- Journeys ---------------------------------------------------------
  journeys: () =>
    unwrap(api.get<ApiResponse<AdminJourney[]>>(path("/journeys"))),
  journey: (id: number) =>
    unwrap(api.get<ApiResponse<AdminJourney>>(path(`/journeys/${id}`))),
  createJourney: (body: Record<string, unknown>) =>
    unwrap(api.post<ApiResponse<AdminJourney>>(path("/journeys"), body)),
  updateJourney: (id: number, body: Record<string, unknown>) =>
    unwrap(api.put<ApiResponse<AdminJourney>>(path(`/journeys/${id}`), body)),
  deleteJourney: (id: number) => api.delete(path(`/journeys/${id}`)),

  // --- Lessons ----------------------------------------------------------
  lessons: (journeyId?: number) =>
    unwrap(
      api.get<ApiResponse<AdminLesson[]>>(path("/lessons"), {
        params: { journey_id: journeyId },
      })
    ),
  lesson: (id: number) =>
    unwrap(api.get<ApiResponse<AdminLesson>>(path(`/lessons/${id}`))),
  createLesson: (body: Record<string, unknown>) =>
    unwrap(api.post<ApiResponse<AdminLesson>>(path("/lessons"), body)),
  updateLesson: (id: number, body: Record<string, unknown>) =>
    unwrap(api.put<ApiResponse<AdminLesson>>(path(`/lessons/${id}`), body)),
  deleteLesson: (id: number) => api.delete(path(`/lessons/${id}`)),

  // --- Lesson expressions & insights ------------------------------------
  createExpression: (lessonId: number, body: Record<string, unknown>) =>
    unwrap(
      api.post<ApiResponse<Expression>>(
        path(`/lessons/${lessonId}/expressions`),
        body
      )
    ),
  updateExpression: (
    lessonId: number,
    expressionId: number,
    body: Record<string, unknown>
  ) =>
    unwrap(
      api.put<ApiResponse<Expression>>(
        path(`/lessons/${lessonId}/expressions/${expressionId}`),
        body
      )
    ),
  deleteExpression: (lessonId: number, expressionId: number) =>
    api.delete(path(`/lessons/${lessonId}/expressions/${expressionId}`)),

  // --- Lesson practices (Latihan) ---------------------------------------
  createPractice: (lessonId: number, body: Record<string, unknown>) =>
    unwrap(
      api.post<ApiResponse<AdminLessonPractice>>(
        path(`/lessons/${lessonId}/practices`),
        body
      )
    ),
  updatePractice: (
    lessonId: number,
    practiceId: number,
    body: Record<string, unknown>
  ) =>
    unwrap(
      api.put<ApiResponse<AdminLessonPractice>>(
        path(`/lessons/${lessonId}/practices/${practiceId}`),
        body
      )
    ),
  deletePractice: (lessonId: number, practiceId: number) =>
    api.delete(path(`/lessons/${lessonId}/practices/${practiceId}`)),

  createInsight: (lessonId: number, body: Record<string, unknown>) =>
    unwrap(
      api.post<ApiResponse<CultureInsight>>(
        path(`/lessons/${lessonId}/insights`),
        body
      )
    ),
  updateInsight: (
    lessonId: number,
    insightId: number,
    body: Record<string, unknown>
  ) =>
    unwrap(
      api.put<ApiResponse<CultureInsight>>(
        path(`/lessons/${lessonId}/insights/${insightId}`),
        body
      )
    ),
  deleteInsight: (lessonId: number, insightId: number) =>
    api.delete(path(`/lessons/${lessonId}/insights/${insightId}`)),
  // --- Learning material sections (Bahan Belajar builder) -----------------
  syncSections: (lessonId: number, sections: Array<Record<string, unknown>>) =>
    unwrap(api.put<ApiResponse<unknown>>(path(`/lessons/${lessonId}/sections`), { sections })),

  // --- Scenarios --------------------------------------------------------
  scenarios: () =>
    unwrap(api.get<ApiResponse<AdminScenario[]>>(path("/scenarios"))),
  scenario: (id: number) =>
    unwrap(api.get<ApiResponse<AdminScenario>>(path(`/scenarios/${id}`))),
  createScenario: (body: Record<string, unknown>) =>
    unwrap(api.post<ApiResponse<AdminScenario>>(path("/scenarios"), body)),
  updateScenario: (id: number, body: Record<string, unknown>) =>
    unwrap(api.put<ApiResponse<AdminScenario>>(path(`/scenarios/${id}`), body)),
  deleteScenario: (id: number) => api.delete(path(`/scenarios/${id}`)),

  createSituation: (scenarioId: number, body: Record<string, unknown>) =>
    unwrap(
      api.post<ApiResponse<ScenarioSituation>>(
        path(`/scenarios/${scenarioId}/situations`),
        body
      )
    ),
  updateSituation: (
    scenarioId: number,
    situationId: number,
    body: Record<string, unknown>
  ) =>
    unwrap(
      api.put<ApiResponse<ScenarioSituation>>(
        path(`/scenarios/${scenarioId}/situations/${situationId}`),
        body
      )
    ),
  deleteSituation: (scenarioId: number, situationId: number) =>
    api.delete(path(`/scenarios/${scenarioId}/situations/${situationId}`)),

  createChoice: (
    scenarioId: number,
    situationId: number,
    body: Record<string, unknown>
  ) =>
    unwrap(
      api.post<ApiResponse<ScenarioChoice>>(
        path(`/scenarios/${scenarioId}/situations/${situationId}/choices`),
        body
      )
    ),
  updateChoice: (
    scenarioId: number,
    situationId: number,
    choiceId: number,
    body: Record<string, unknown>
  ) =>
    unwrap(
      api.put<ApiResponse<ScenarioChoice>>(
        path(
          `/scenarios/${scenarioId}/situations/${situationId}/choices/${choiceId}`
        ),
        body
      )
    ),
  deleteChoice: (
    scenarioId: number,
    situationId: number,
    choiceId: number
  ) =>
    api.delete(
      path(
        `/scenarios/${scenarioId}/situations/${situationId}/choices/${choiceId}`
      )
    ),

  // --- Quizzes ----------------------------------------------------------
  quizzes: () =>
    unwrap(api.get<ApiResponse<AdminQuiz[]>>(path("/quizzes"))),
  quiz: (id: number) =>
    unwrap(api.get<ApiResponse<AdminQuiz>>(path(`/quizzes/${id}`))),
  createQuiz: (body: Record<string, unknown>) =>
    unwrap(api.post<ApiResponse<AdminQuiz>>(path("/quizzes"), body)),
  updateQuiz: (id: number, body: Record<string, unknown>) =>
    unwrap(api.put<ApiResponse<AdminQuiz>>(path(`/quizzes/${id}`), body)),
  deleteQuiz: (id: number) => api.delete(path(`/quizzes/${id}`)),

  createQuestion: (quizId: number, body: Record<string, unknown>) =>
    unwrap(
      api.post<ApiResponse<unknown>>(path(`/quizzes/${quizId}/questions`), body)
    ),
  updateQuestion: (quizId: number, questionId: number, body: Record<string, unknown>) =>
    unwrap(
      api.put<ApiResponse<unknown>>(
        path(`/quizzes/${quizId}/questions/${questionId}`),
        body
      )
    ),
  deleteQuestion: (quizId: number, questionId: number) =>
    api.delete(path(`/quizzes/${quizId}/questions/${questionId}`)),

  // --- Users ------------------------------------------------------------
  users: (search = "", page = 1) =>
    unwrap(
      api.get<ApiResponse<AdminUser[]>>(path("/users"), {
        params: { search, page },
      })
    ),
  user: (id: number) =>
    unwrap(api.get<ApiResponse<AdminUser>>(path(`/users/${id}`))),
  updateUser: (id: number, body: Record<string, unknown>) =>
    unwrap(api.patch<ApiResponse<AdminUser>>(path(`/users/${id}`), body)),
  deleteUser: (id: number) => api.delete(path(`/users/${id}`)),
  recalculateXp: (id: number) =>
    unwrap(
      api.post<ApiResponse<{ xpTotal: number; level: number }>>(
        path(`/users/${id}/recalculate-xp`)
      )
    ),
};
