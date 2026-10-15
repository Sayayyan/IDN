import { api, unwrap } from "./api";
import type { ApiResponse, Scenario } from "@/types";

export const scenarioApi = {
  get: (id: number) =>
    unwrap(api.get<ApiResponse<Scenario>>(`/scenarios/${id}`)),
  startAttempt: (scenarioId: number) =>
    api.post<{ data: { attemptId: number; situation: unknown } }>(`/scenarios/${scenarioId}/attempts`),
  submitChoice: (attemptId: number, choiceId: number) =>
    api.post<{ data: { choice: unknown; isLast: boolean; nextSituation?: unknown } }>(
      `/scenarios/attempts/${attemptId}/choices`,
      { choice_id: choiceId }
    ),
};
