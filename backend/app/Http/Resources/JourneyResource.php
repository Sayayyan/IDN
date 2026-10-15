<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class JourneyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'countryId' => $this->country_id,
            'categoryId' => $this->category_id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'coverImage' => $this->cover_image,
            'difficulty' => $this->difficulty,
            'sortOrder' => $this->sort_order,
            'xpReward' => $this->xp_reward,
            'country' => new CountryResource($this->whenLoaded('country')),
            'category' => $this->whenLoaded('category', fn () => [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ]),
            'lessonCount' => $this->whenCounted('lessons'),
            'lessons' => LessonResource::collection($this->whenLoaded('lessons')),
        ];
    }
}
