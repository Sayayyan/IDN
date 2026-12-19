<?php

namespace App\Models;

use Illuminate\Contracts\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

#[Fillable([
    'name', 'slug', 'flag_emoji', 'flag_image', 'introduction',
    'key_topics', 'latitude', 'longitude', 'sort_order', 'is_published',
])]
class Country extends Model
{
    protected $casts = [
        'is_published' => 'boolean',
        'sort_order' => 'integer',
        'key_topics' => 'array',
        'latitude' => 'float',
        'longitude' => 'float',
    ];

    protected static function booted(): void
    {
        static::creating(function (Country $country) {
            $country->slug ??= Str::slug($country->name);
        });

        static::updating(function (Country $country) {
            if ($country->isDirty('name') && empty($country->slug)) {
                $country->slug = Str::slug($country->name);
            }
        });
    }

    public function journeys(): HasMany
    {
        return $this->hasMany(Journey::class);
    }

    #[Scope]
    protected function ordered(Builder $query): void
    {
        $query->orderBy('sort_order')->orderBy('id');
    }

    public function interestedUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_culture_interests');
    }

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->where('is_published', true)->orderBy('sort_order');
    }
}
