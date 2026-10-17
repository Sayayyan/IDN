<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LessonSectionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'lessonId' => $this->lesson_id,
            'type' => $this->type,
            'title' => $this->title,
            'content' => $this->content,
            'metadata' => $this->metadata,
            'sortOrder' => $this->sort_order,
        ];
    }
}
