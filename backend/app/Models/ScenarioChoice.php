<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'situation_id', 'choice_text', 'feedback_title', 'feedback_body',
    'feedback_category', 'communication_impact', 'respect_impact',
    'adaptability_impact', 'cultural_knowledge_impact', 'next_situation_id', 'related_lesson_id',
])]
class ScenarioChoice extends Model
{
    public const CATEGORY_GREAT = 'great';

    public const CATEGORY_GOOD = 'good';

    public const CATEGORY_COULD_BE_BETTER = 'could_be_better';

    protected $casts = [
        'communication_impact' => 'integer',
        'respect_impact' => 'integer',
        'adaptability_impact' => 'integer',
        'cultural_knowledge_impact' => 'integer',
    ];

    public function situation(): BelongsTo
    {
        return $this->belongsTo(ScenarioSituation::class, 'situation_id');
    }

    public function relatedLesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class, 'related_lesson_id');
    }

    /** @return array{title: string, url: string}|null */
    public function relatedMaterial(): ?array
    {
        $lesson = $this->relatedLesson;
        $journey = $this->situation->scenario->journey;

        if (! $lesson || ! $lesson->is_published || ! $journey || $lesson->journey_id !== $journey->id) {
            return null;
        }

        return [
            'title' => $lesson->title,
            'url' => '/journeys/'.rawurlencode($journey->slug).'/materials/'.rawurlencode($lesson->slug),
        ];
    }

    public function nextSituation(): BelongsTo
    {
        return $this->belongsTo(ScenarioSituation::class, 'next_situation_id');
    }
}
