import { api, unwrap } from "./api";
import type { ApiResponse, Country, Journey, Lesson, Quiz } from "@/types";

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
};
