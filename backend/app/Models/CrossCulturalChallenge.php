<?php

namespace App\Models;

use Illuminate\Contracts\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'slug', 'title', 'title_id', 'description', 'description_id', 'category', 'difficulty',
    'country_a_id', 'country_b_id', 'estimated_minutes',
    'sort_order', 'is_published',
])]
class CrossCulturalChallenge extends Model
{
    /** Mission tracks from the Explorer Passport brief. */
    public const CATEGORIES = ['technology', 'language', 'leadership'];

    public const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];

    protected $table = 'cross_cultural_challenges';

    protected $casts = [
        'country_a_id' => 'integer',
        'country_b_id' => 'integer',
        'estimated_minutes' => 'integer',
        'sort_order' => 'integer',
        'is_published' => 'boolean',
    ];

    public function countryA(): BelongsTo
    {
        return $this->belongsTo(Country::class, 'country_a_id');
    }

    public function countryB(): BelongsTo
    {
        return $this->belongsTo(Country::class, 'country_b_id');
    }

    public function situations(): HasMany
    {
        return $this->hasMany(CrossCulturalSituation::class, 'challenge_id');
    }

    public function completions(): HasMany
    {
        return $this->hasMany(CrossCulturalCompletion::class, 'challenge_id');
    }

    #[Scope]
    protected function ordered(Builder $query): void
    {
        $query->orderBy($query->qualifyColumn('sort_order'))->orderBy($query->qualifyColumn('id'));
    }

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->where($query->qualifyColumn('is_published'), true);
    }
}
