<?php

namespace App\Models;

use Illuminate\Contracts\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['journey_id', 'title', 'description', 'cover_image', 'is_published', 'estimated_duration_minutes'])]
class Scenario extends Model
{
    protected $casts = [
        'is_published' => 'boolean',
        'estimated_duration_minutes' => 'integer',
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

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->where($query->qualifyColumn('is_published'), true)
            ->whereHas('journey', fn (Builder $journey) => $journey->published());
    }

    public function entrySituationOrNull(): ?ScenarioSituation
    {
        return $this->situations()->where('is_entry', true)->first();
    }
}
