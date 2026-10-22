"use client";

import { useRef, useState } from "react";
import { ScenarioPlayer } from "@/features/journey/scenario-player";
import { scenarioApi } from "@/services/scenario";
import type { Scenario } from "@/types";

export function ScenarioClient({ scenario }: { scenario: Scenario }) {
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const pending = useRef<{ choiceId: number; key: string } | null>(null);

  const startAttempt = async () => {
    const data = await scenarioApi.startAttempt(scenario.id);
    setAttemptId(data.attemptId);
    pending.current = null;
    return data;
  };

  const submitChoice = async (choiceId: number) => {
    if (!attemptId) throw new Error("No active attempt");
    // Keep the same key after a lost response so retry cannot record a second decision.
    pending.current ??= { choiceId, key: crypto.randomUUID() };
    const data = await scenarioApi.submitChoice(attemptId, pending.current.choiceId, pending.current.key);
    pending.current = null;
    return data;
  };

  return <ScenarioPlayer scenario={scenario} attemptId={attemptId} startAttempt={startAttempt} submitChoice={submitChoice} />;
}
