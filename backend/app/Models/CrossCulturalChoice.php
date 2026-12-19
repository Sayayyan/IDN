<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'situation_id', 'sort_order', 'text', 'text_id',
    'suitability', 'feedback', 'feedback_id',
    'cultural_reason', 'cultural_reason_id',
])]
class CrossCulturalChoice extends Model
{
    public const SUITABILITY_HIGHLY = 'highly_appropriate';

    public const SUITABILITY_ACCEPTABLE = 'acceptable';

    public const SUITABILITY_LESS = 'less_appropriate';

    protected $table = 'cross_cultural_choices';

    protected $casts = [
        'situation_id' => 'integer',
        'sort_order' => 'integer',
    ];

    public function situation(): BelongsTo
    {
        return $this->belongsTo(CrossCulturalSituation::class, 'situation_id');
    }
}
