<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminLessonResource extends JsonResource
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
            'isRequired' => (bool) $this->is_required,
            'isPublished' => (bool) $this->is_published,
            'createdAt' => $this->created_at,
            'updatedAt' => $this->updated_at,
            'expressionCount' => $this->whenCounted('expressions'),
            'cultureInsightCount' => $this->whenCounted('cultureInsights'),
            'practiceCount' => $this->whenCounted('practices'),
            'expressions' => $this->whenLoaded('expressions', fn () => ExpressionResource::collection($this->expressions)),
            'cultureInsights' => $this->whenLoaded('cultureInsights', fn () => CultureInsightResource::collection($this->cultureInsights)),
            'practices' => $this->whenLoaded('practices', fn () => LessonPracticeResource::collection($this->practices)),
            'sections' => $this->whenLoaded('sections', fn () => LessonSectionResource::collection($this->sections)),
        ];
    }
}
