<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserJourneyProgressResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'userId' => $this->user_id,
            'journeyId' => $this->journey_id,
            'status' => $this->status,
            'languageScore' => $this->language_score,
            'cultureScore' => $this->culture_score,
            'communicationScore' => $this->communication_score,
            'startedAt' => $this->started_at,
            'completedAt' => $this->completed_at,
            'lastActivityAt' => $this->updated_at,
            'totalLessons' => $this->total_lessons ?? 0,
            'completedLessons' => $this->completed_lessons ?? 0,
            'requiredLessons' => $this->required_lessons ?? 0,
            'requiredCompleted' => $this->required_completed ?? 0,
            'materialsCompleted' => (bool) ($this->materials_completed ?? false),
            'practiceCompleted' => $this->practice_completed_at !== null,
            'scenarioCompleted' => (bool) ($this->scenario_completed ?? false),
            'quizPassed' => (bool) ($this->quiz_passed ?? false),
        ];
    }
}
