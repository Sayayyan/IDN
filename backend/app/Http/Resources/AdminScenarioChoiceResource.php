<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Admin choice payload — exposes feedback and impacts for editors. */
class AdminScenarioChoiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'situationId' => $this->situation_id,
            'choiceText' => $this->choice_text,
            'feedbackTitle' => $this->feedback_title,
            'feedbackBody' => $this->feedback_body,
            'feedbackCategory' => $this->feedback_category,
            'communicationImpact' => $this->communication_impact,
            'respectImpact' => $this->respect_impact,
            'adaptabilityImpact' => $this->adaptability_impact,
            'culturalKnowledgeImpact' => $this->cultural_knowledge_impact,
            'nextSituationId' => $this->next_situation_id,
            'relatedLessonId' => $this->related_lesson_id,
        ];
    }
}
