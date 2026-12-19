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
            'country' => $this->whenLoaded('country', fn () => new CountryResource($this->country)),
            'category' => $this->whenLoaded('category', fn () => [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ]),
            'lessonCount' => $this->whenCounted('lessons'),
            'lessons' => $this->whenLoaded('lessons', fn () => LessonResource::collection($this->lessons)),
            'scenarios' => $this->whenLoaded('scenarios', fn () => $this->scenarios->map(
                fn ($scenario) => ['id' => $scenario->id, 'title' => $scenario->title, 'description' => $scenario->description]
            )),
        ];
    }
}
