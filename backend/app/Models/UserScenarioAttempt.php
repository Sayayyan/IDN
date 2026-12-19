<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'user_id', 'scenario_id', 'started_at', 'completed_at',
    'communication_score', 'respect_score', 'adaptability_score',
    'cultural_knowledge_score', 'is_completed',
])]
class UserScenarioAttempt extends Model
{
    protected $casts = [
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'communication_score' => 'integer',
        'respect_score' => 'integer',
        'adaptability_score' => 'integer',
        'cultural_knowledge_score' => 'integer',
        'is_completed' => 'boolean',
    ];

    /** @return array{communication: int, respect: int, adaptability: int, culturalKnowledge: int} */
    public function scores(): array
    {
        return [
            'communication' => $this->communication_score,
            'respect' => $this->respect_score,
            'adaptability' => $this->adaptability_score,
            'culturalKnowledge' => $this->cultural_knowledge_score,
        ];
    }

    public function currentSituation(): ?ScenarioSituation
    {
        if ($this->is_completed) {
            return null;
        }

        $last = $this->choices()->orderByDesc('selected_at')->orderByDesc('id')->with('choice')->first();
        $id = $last ? $last->choice?->next_situation_id : $this->scenario->entrySituationOrNull()?->id;

        return $id ? $this->scenario->situations()->with('choices')->find($id) : null;
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function scenario(): BelongsTo
    {
        return $this->belongsTo(Scenario::class);
    }

    public function choices(): HasMany
    {
        return $this->hasMany(UserScenarioChoice::class, 'attempt_id');
    }
}
