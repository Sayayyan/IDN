<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CountryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'flagEmoji' => $this->flag_emoji,
            'flagImage' => $this->flag_image,
            'introduction' => $this->introduction,
            'keyTopics' => $this->key_topics ?? [],
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'sortOrder' => $this->sort_order,
            'journeyCount' => $this->whenCounted('journeys'),
            'journeys' => $this->whenLoaded('journeys', fn () => JourneyResource::collection($this->journeys)),
        ];
    }
}
