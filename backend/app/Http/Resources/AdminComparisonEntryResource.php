<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminComparisonEntryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'topicId' => $this->topic_id,
            'countryId' => $this->country_id,
            'content' => $this->content,
            'contentId' => $this->content_id,
            'contextNote' => $this->context_note,
            'contextNoteId' => $this->context_note_id,
            'sourceNote' => $this->source_note,
            'relatedLessonId' => $this->related_lesson_id,
            'isPublished' => $this->is_published,
        ];
    }
}
