"use client";

import { useState, useCallback } from "react";
import { ScenarioPlayer } from "@/features/journey/scenario-player";
import { apiConfig } from "@/config/site";
import type { Scenario, ScenarioSituation, ScenarioChoice } from "@/types";

interface ScenarioClientProps {
  scenario: Scenario;
  token: string;
}

export function ScenarioClient({ scenario, token }: ScenarioClientProps) {
  const [attemptId, setAttemptId] = useState<number | null>(null);

  const startAttempt = useCallback(async () => {
    const res = await fetch(`${apiConfig.baseUrl}/scenarios/${scenario.id}/attempts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) throw new Error("Failed to start attempt");
    const json = await res.json();
    setAttemptId(json.data.attemptId);
    return json.data as { attemptId: number; situation: ScenarioSituation };
  }, [scenario.id, token]);

  const submitChoice = useCallback(
    async (choiceId: number) => {
      if (!attemptId) throw new Error("No active attempt");
      const res = await fetch(`${apiConfig.baseUrl}/scenarios/attempts/${attemptId}/choices`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ choice_id: choiceId }),
      });
      if (!res.ok) throw new Error("Failed to submit choice");
      const json = await res.json();
      return json.data as {
        choice: ScenarioChoice;
        isLast: boolean;
        nextSituation?: ScenarioSituation;
      };
    },
    [attemptId, token]
  );

  const totalSituations = scenario.situations?.length ?? 0;

  return (
    <ScenarioPlayer
      startAttempt={startAttempt}
      submitChoice={submitChoice}
      totalSituations={totalSituations}
    />
  );
}
