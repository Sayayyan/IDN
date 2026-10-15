<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['journey_id', 'title', 'description', 'cover_image', 'is_published'])]
class Scenario extends Model
{
    protected $casts = [
        'is_published' => 'boolean',
    ];

    public function journey(): BelongsTo
    {
        return $this->belongsTo(Journey::class);
    }

    public function situations(): HasMany
    {
        return $this->hasMany(ScenarioSituation::class)->orderBy('order');
    }

    public function entrySituation()
    {
        return $this->situations()->where('is_entry', true)->first();
    }

    public function entrySituationOrNull(): ?ScenarioSituation
    {
        return $this->situations()->where('is_entry', true)->first();
    }
}
