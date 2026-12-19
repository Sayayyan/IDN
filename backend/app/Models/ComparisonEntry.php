<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'topic_id', 'country_id', 'content', 'content_id', 'context_note',
    'context_note_id', 'source_note', 'related_lesson_id', 'is_published',
])]
class ComparisonEntry extends Model
{
    protected $casts = ['is_published' => 'boolean'];

    public function topic(): BelongsTo
    {
        return $this->belongsTo(ComparisonTopic::class, 'topic_id');
    }

    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    public function relatedLesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class, 'related_lesson_id');
    }

    public function materialUrl(): ?string
    {
        $lesson = $this->relatedLesson;
        $journey = $lesson?->journey;
        if (! $lesson?->is_published || ! $journey?->is_published || $journey->country_id !== $this->country_id) {
            return null;
        }

        return '/journeys/'.rawurlencode($journey->slug).'/materials/'.rawurlencode($lesson->slug ?: (string) $lesson->id);
    }
}
