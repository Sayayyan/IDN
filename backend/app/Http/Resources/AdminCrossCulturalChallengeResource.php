<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminCrossCulturalChallengeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'titleId' => $this->title_id,
            'description' => $this->description,
            'descriptionId' => $this->description_id,
            'countryAId' => $this->country_a_id,
            'countryBId' => $this->country_b_id,
            'countryA' => $this->whenLoaded('countryA', fn () => new AdminCountryResource($this->countryA)),
            'countryB' => $this->whenLoaded('countryB', fn () => new AdminCountryResource($this->countryB)),
            'category' => $this->category,
            'difficulty' => $this->difficulty,
            'estimatedMinutes' => $this->estimated_minutes,
            'sortOrder' => $this->sort_order,
            'isPublished' => $this->is_published,
            'createdAt' => $this->created_at,
            'updatedAt' => $this->updated_at,
            'situationCount' => $this->whenCounted('situations'),
            'situations' => $this->whenLoaded('situations', fn () => AdminCrossCulturalSituationResource::collection($this->situations)),
            'completionCount' => $this->whenCounted('completions'),
        ];
    }
}
