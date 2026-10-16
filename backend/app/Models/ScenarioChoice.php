<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'situation_id', 'choice_text', 'feedback_title', 'feedback_body',
    'feedback_category', 'communication_impact', 'respect_impact',
    'adaptability_impact', 'cultural_knowledge_impact', 'next_situation_id',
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

    public function nextSituation(): BelongsTo
    {
        return $this->belongsTo(ScenarioSituation::class, 'next_situation_id');
    }
}
