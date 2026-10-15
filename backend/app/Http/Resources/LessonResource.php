<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LessonResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'journeyId' => $this->journey_id,
            'title' => $this->title,
            'order' => $this->order,
            'content' => $this->content,
            'expressions' => ExpressionResource::collection($this->whenLoaded('expressions')),
            'cultureInsights' => CultureInsightResource::collection($this->whenLoaded('cultureInsights')),
        ];
    }
}
