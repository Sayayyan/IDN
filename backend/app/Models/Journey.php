<?php

namespace App\Models;

use Illuminate\Contracts\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

#[Fillable([
    'country_id', 'category_id', 'title', 'slug', 'description',
    'cover_image', 'difficulty', 'sort_order', 'is_published', 'is_required', 'xp_reward',
])]
class Journey extends Model
{
    protected $casts = [
        'is_published' => 'boolean',
        'is_required' => 'boolean',
        'sort_order' => 'integer',
        'xp_reward' => 'integer',
    ];

    protected static function booted(): void
    {
        static::creating(function (Journey $journey) {
            $journey->slug ??= Str::slug($journey->title);
        });
    }

    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function lessons(): HasMany
    {
        return $this->hasMany(Lesson::class)->orderBy('order');
    }

    public function scenarios(): HasMany
    {
        return $this->hasMany(Scenario::class);
    }

    public function quizzes(): HasMany
    {
        return $this->hasMany(Quiz::class);
    }

    #[Scope]
    protected function ordered(Builder $query): void
    {
        $query->orderBy($query->qualifyColumn('sort_order'))->orderBy($query->qualifyColumn('id'));
    }

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->where($query->qualifyColumn('is_published'), true)
            ->whereHas('country', fn (Builder $country) => $country->where('is_published', true))
            ->orderBy($query->qualifyColumn('sort_order'));
    }
}
