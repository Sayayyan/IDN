<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'scenario_id', 'order', 'story_text', 'character_name',
    'character_avatar', 'illustration_url', 'is_entry',
])]
class ScenarioSituation extends Model
{
    protected $casts = [
        'order' => 'integer',
        'is_entry' => 'boolean',
    ];

    public function scenario(): BelongsTo
    {
        return $this->belongsTo(Scenario::class);
    }

    public function choices(): HasMany
    {
        return $this->hasMany(ScenarioChoice::class, 'situation_id');
    }
}
