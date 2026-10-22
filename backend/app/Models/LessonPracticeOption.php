<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One answer option of a Practice ("Latihan") choice exercise.
 *
 * The option text is never stored here: it is read from the referenced
 * expression, so a translation or formality edit in the catalog is picked
 * up everywhere at once.
 */
#[Fillable(['lesson_practice_id', 'expression_id', 'is_correct', 'sort_order'])]
class LessonPracticeOption extends Model
{
    protected $casts = [
        'is_correct' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function practice(): BelongsTo
    {
        return $this->belongsTo(LessonPractice::class, 'lesson_practice_id');
    }

    public function expression(): BelongsTo
    {
        return $this->belongsTo(Expression::class);
    }
}
