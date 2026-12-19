<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Idempotent completion ledger for the Cross-Cultural Challenge.
 * A learner earns at most one completion per challenge; the cross-cultural
 * stamp and connection data are derived from this table.
 */
#[Fillable(['user_id', 'challenge_id', 'completed_at'])]
class CrossCulturalCompletion extends Model
{
    protected $table = 'cross_cultural_completions';

    protected $casts = [
        'user_id' => 'integer',
        'challenge_id' => 'integer',
        'completed_at' => 'datetime',
    ];

    public function challenge(): BelongsTo
    {
        return $this->belongsTo(CrossCulturalChallenge::class, 'challenge_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
