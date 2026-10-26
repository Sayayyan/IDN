import { ApiError } from "./api";
import type { CrossCulturalChallenge, CrossCulturalResult } from "@/features/cross-cultural/types";

/**
 * BFF-native client for the Cross-Cultural Challenge. The browser never
 * holds a bearer token, so the only mutation (challenge completion) is
 * proxied through /api/progress using the httpOnly session cookie.
 */
export async function completeChallenge(
  slug: string,
  answers: number[]
): Promise<CrossCulturalResult> {
  const response = await fetch(
    `/api/progress/cross-cultural-challenges/${encodeURIComponent(slug)}/complete`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers }),
    }
  );
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(json.message ?? "Completion request failed", response.status, json.errors);
  }

  return json.data as CrossCulturalResult;
}

export type { CrossCulturalChallenge };
