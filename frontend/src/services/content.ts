import { api, unwrap } from "./api";
import type {
  ApiResponse,
  Country,
  Journey,
  JourneyMaterialsIndex,
  CulturePathState,
  Lesson,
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
    api.post<ApiResponse<{ started: boolean }>>(`/materials/${materialId}/start`),
  completeMaterial: (materialId: number) =>
    api.post<
      ApiResponse<{
        alreadyCompleted: boolean;
        xpAwarded: number;
        xpTotal: number;
        practiceUnlocked: boolean;
      }>
    >(`/materials/${materialId}/complete`),
  completePractice: (journeySlug: string) =>
    api.post<ApiResponse<{ practiceCompleted: boolean; alreadyCompleted: boolean }>>(
      `/journeys/${journeySlug}/practice/complete`
    ),
  culturePath: () => unwrap(api.get<ApiResponse<CulturePathState>>("/me/culture-path")),
  startCulture: (countryId: number) =>
    api.post<ApiResponse<{ started: boolean; alreadyActive: boolean }>>(
      `/cultures/${countryId}/start`
    ),
};
