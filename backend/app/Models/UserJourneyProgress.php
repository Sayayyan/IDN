<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id', 'journey_id', 'status', 'language_score', 'culture_score',
    'communication_score', 'practice_completed_at', 'started_at', 'completed_at',
])]
class UserJourneyProgress extends Model
{
    public const STATUS_NOT_STARTED = 'not_started';

    public const STATUS_IN_PROGRESS = 'in_progress';

    /** Learner stopped the journey; progress is kept and can be resumed. */
    public const STATUS_PAUSED = 'paused';

    public const STATUS_COMPLETED = 'completed';

    protected $casts = [
        'language_score' => 'float',
        'culture_score' => 'float',
        'communication_score' => 'float',
        'started_at' => 'datetime',
        'practice_completed_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function journey(): BelongsTo
    {
        return $this->belongsTo(Journey::class);
    }
}
