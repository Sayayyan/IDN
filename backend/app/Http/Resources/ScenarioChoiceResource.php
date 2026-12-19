<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScenarioChoiceResource extends JsonResource
{
    private bool $revealFeedback = false;

    public function withFeedback(): self
    {
        $this->revealFeedback = true;

        return $this;
    }

    public function toArray(Request $request): array
    {
        $revealed = $this->revealFeedback
            || ($request->routeIs('api.scenarios.show') && $request->boolean('demo')
                && (int) $this->situation->scenario_id === 1);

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
            'relatedMaterial' => $this->when($this->revealFeedback === true, fn () => $this->resource->relatedMaterial()),
        ];
    }
}
