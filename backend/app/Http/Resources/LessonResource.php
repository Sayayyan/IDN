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
            'slug' => $this->slug,
            'summary' => $this->summary,
            'topic' => $this->topic,
            'estimatedMinutes' => $this->estimated_minutes,
            'isRequired' => $this->is_required,
            'sections' => $this->whenLoaded('sections', fn () => LessonSectionResource::collection($this->sections)),
            'expressions' => $this->whenLoaded('expressions', fn () => ExpressionResource::collection($this->expressions)),
            'cultureInsights' => $this->whenLoaded('cultureInsights', fn () => CultureInsightResource::collection($this->cultureInsights)),
        ];
    }
}
