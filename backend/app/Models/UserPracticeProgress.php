<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Evidence that a learner actually completed one Practice exercise.
 *
 * `completed_at` is only set after the backend graded a submitted answer as
 * correct, and `attempts` counts graded submissions. Replays update
 * `attempts` but never reset `completed_at`.
 */
#[Fillable(['user_id', 'lesson_practice_id', 'completed_at', 'attempts'])]
class UserPracticeProgress extends Model
{
    protected $table = 'user_practice_progress';

    protected $casts = [
        'completed_at' => 'datetime',
        'attempts' => 'integer',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function practice(): BelongsTo
    {
        return $this->belongsTo(LessonPractice::class, 'lesson_practice_id');
    }
}
