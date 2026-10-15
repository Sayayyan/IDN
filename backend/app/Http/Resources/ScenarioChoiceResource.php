<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScenarioChoiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // Reveal feedback only when:
        // 1. Submitting a choice (attempt flow — backend authoritative)
        // 2. Demo mode (?demo=1) — guest can play scenario client-side without saving
        $revealed = $request->routeIs('api.scenarios.attempts.choices')
            || $request->boolean('demo');

        return [
            'id' => $this->id,
            'situationId' => $this->situation_id,
            'choiceText' => $this->choice_text,
            'feedbackTitle' => $this->when($revealed, $this->feedback_title),
            'feedbackBody' => $this->when($revealed, $this->feedback_body),
            'feedbackCategory' => $this->when($revealed, $this->feedback_category),
            'communicationImpact' => $this->when($revealed, $this->communication_impact),
            'respectImpact' => $this->when($revealed, $this->respect_impact),
            'adaptabilityImpact' => $this->when($revealed, $this->adaptability_impact),
            'culturalKnowledgeImpact' => $this->when($revealed, $this->cultural_knowledge_impact),
            'nextSituationId' => $this->when($revealed, $this->next_situation_id),
        ];
    }
}
