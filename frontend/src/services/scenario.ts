import { api, unwrap, ApiError } from "./api";
import type { ApiResponse, MissionChoiceFeedback, Scenario, ScenarioSituation } from "@/types";

async function missionPost<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api/progress/scenarios/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json();
  if (!response.ok) throw new ApiError(json.message ?? "Mission request failed", response.status, json.errors);
  return json.data as T;
}

export const scenarioApi = {
  get: (id: number) => unwrap(api.get<ApiResponse<Scenario>>(`/scenarios/${id}`)),
  startAttempt: (scenarioId: number) =>
    missionPost<{ attemptId: number; situation: ScenarioSituation }>(`${scenarioId}/attempts`),
  submitChoice: (attemptId: number, choiceId: number, requestKey: string) =>
    missionPost<MissionChoiceFeedback>(`attempts/${attemptId}/choices`, { choice_id: choiceId, request_key: requestKey }),
};
