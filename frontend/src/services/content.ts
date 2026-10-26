import { api, unwrap } from "./api";
import type {
  ApiResponse,
  Country,
  Journey,
  JourneyMaterialsIndex,
  CulturePathState,
  Lesson,
  PracticeAttemptResult,
  Quiz,
} from "@/types";

export const contentApi = {
  countries: (withJourneys = false) =>
    unwrap(
      api.get<ApiResponse<Country[]>>("/countries", {
        params: { with_journeys: withJourneys },
      })
    ),
  country: (slug: string) =>
    unwrap(api.get<ApiResponse<Country>>(`/countries/${slug}`)),
  journeys: (filters?: { countrySlug?: string }) =>
    unwrap(api.get<ApiResponse<Journey[]>>("/journeys", { params: filters })),
  journey: (slug: string) =>
    unwrap(api.get<ApiResponse<Journey>>(`/journeys/${slug}`)),
  journeyLessons: (journeySlug: string) =>
    unwrap(api.get<ApiResponse<Lesson[]>>(`/journeys/${journeySlug}/lessons`)),
  lesson: (journeySlug: string, lessonId: number) =>
    unwrap(api.get<ApiResponse<Lesson>>(`/journeys/${journeySlug}/lessons/${lessonId}`)),
  journeyQuiz: (journeySlug: string) =>
    unwrap(api.get<ApiResponse<Quiz | null>>(`/journeys/${journeySlug}/quiz`)),
  // Bahan Belajar (learning materials)
  journeyMaterials: (journeySlug: string) =>
    unwrap(api.get<ApiResponse<JourneyMaterialsIndex>>(`/journeys/${journeySlug}/materials`)),
  material: (journeySlug: string, material: string | number) =>
    unwrap(
      api.get<
        ApiResponse<{
          material: Lesson;
          status: "not_started" | "in_progress" | "completed";
          progress: {
            requiredMaterialsTotal: number;
            requiredMaterialsCompleted: number;
            materialProgressPercent: number;
            allRequiredMaterialsCompleted: boolean;
          };
        }>
      >(`/journeys/${journeySlug}/materials/${material}`)
    ),
  startMaterial: (materialId: number) =>
    api.post<ApiResponse<{ started: boolean }>>(`/api/progress/materials/${materialId}/start`),
  completeMaterial: (materialId: number) =>
    api.post<
      ApiResponse<{
        alreadyCompleted: boolean;
        xpAwarded: number;
        xpTotal: number;
        practiceUnlocked: boolean;
      }>
    >(`/api/progress/materials/${materialId}/complete`),
  completePractice: (journeyId: number) =>
    api.post<ApiResponse<{ practiceCompleted: boolean; alreadyCompleted: boolean }>>(
      `/api/progress/journeys/${journeyId}/practice/complete`
    ),
  // Latihan (Practice) — the backend grades the answer and owns the XP. A
  // word builder submits tokens, a choice submits the picked option id.
  submitPracticeAttempt: (
    practiceId: number,
    answer: { tokens?: string[]; optionId?: number }
  ) =>
    unwrap(
      api.post<ApiResponse<PracticeAttemptResult>>(
        `/api/progress/practices/${practiceId}/attempts`,
        answer
      )
    ),
  culturePath: () => unwrap(api.get<ApiResponse<CulturePathState>>("/me/culture-path")),
  startCulture: (countryId: number) =>
    api.post<ApiResponse<{ started: boolean; alreadyActive: boolean }>>(
      `/api/progress/cultures/${countryId}/start`
    ),
  cancelCulture: () =>
    api.delete<
      ApiResponse<{
        cancelled: boolean;
        previousCulture: {
          id: number;
          slug: string;
          name: string;
          flagEmoji: string | null;
        } | null;
      }>
    >("/api/progress/cultures/active"),
  stopJourney: (journeyId: number) =>
    api.delete<
      ApiResponse<{
        stopped: boolean;
        alreadyCompleted: boolean;
        journeyId: number;
        status: string | null;
        activeCultureCleared: boolean;
      }>
    >(`/api/progress/journeys/${journeyId}/stop`),
};
