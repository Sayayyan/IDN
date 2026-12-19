<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScenarioResource extends JsonResource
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
            'journeySlug' => $this->whenLoaded('journey', fn () => $this->journey->slug),
            'situations' => $this->whenLoaded('situations', fn () => ScenarioSituationResource::collection($this->situations)),
        ];
    }
}
