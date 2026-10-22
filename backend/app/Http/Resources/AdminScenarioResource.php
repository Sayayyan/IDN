<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminScenarioResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'journeyId' => $this->journey_id,
            'title' => $this->title,
            'description' => $this->description,
            'coverImage' => $this->cover_image,
            'estimatedDurationMinutes' => $this->estimated_duration_minutes,
            'isPublished' => $this->is_published,
            'createdAt' => $this->created_at,
            'updatedAt' => $this->updated_at,
            'situationCount' => $this->whenCounted('situations'),
            'situations' => $this->whenLoaded('situations', fn () => AdminScenarioSituationResource::collection($this->situations)),
        ];
    }
}
