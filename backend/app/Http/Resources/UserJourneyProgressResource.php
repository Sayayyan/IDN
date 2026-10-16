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
        ];
    }
}
