<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'challenge_id', 'order', 'title', 'title_id',
    'situation', 'situation_id',
    'learning_objective', 'related_topic',
    'culture_a_context', 'culture_a_context_id',
    'culture_b_context', 'culture_b_context_id',
    'note', 'note_id',
])]
class CrossCulturalSituation extends Model
{
    protected $table = 'cross_cultural_situations';

    protected $casts = [
        'challenge_id' => 'integer',
        'order' => 'integer',
    ];

    public function challenge(): BelongsTo
    {
        return $this->belongsTo(CrossCulturalChallenge::class, 'challenge_id');
    }

    public function choices(): HasMany
    {
        return $this->hasMany(CrossCulturalChoice::class, 'situation_id')->orderBy('sort_order')->orderBy('id');
    }
}
