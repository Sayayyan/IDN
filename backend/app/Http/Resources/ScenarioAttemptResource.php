<?php

namespace App\Http\Resources;

use App\Models\UserScenarioChoice;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScenarioAttemptResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $next = $this->resource->currentSituation();

        return [
            'attemptId' => $this->id,
            'scenarioId' => $this->scenario_id,
            'scenarioTitle' => $this->scenario->title,
            'journeySlug' => $this->scenario->journey?->slug,
            'isCompleted' => $this->is_completed,
            'completedAt' => $this->completed_at,
            'scores' => $this->resource->scores(),
            'decisions' => $this->choices->map(fn (UserScenarioChoice $decision) => [
                'id' => $decision->id,
                'situationId' => $decision->situation_id,
                'storyText' => $decision->situation->story_text,
                'characterName' => $decision->situation->character_name,
                'choice' => [
                    'id' => $decision->choice_id,
                    'choiceText' => $decision->choice->choice_text,
                    'feedbackTitle' => $decision->choice->feedback_title,
                    'feedbackBody' => $decision->choice->feedback_body,
                    'feedbackCategory' => $decision->choice->feedback_category,
                ],
                'relatedMaterial' => $decision->choice->relatedMaterial(),
            ])->values(),
            'nextSituation' => $next ? new ScenarioSituationResource($next) : null,
        ];
    }
}
