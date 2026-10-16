<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['journey_id', 'title', 'order', 'content'])]
class Lesson extends Model
{
    protected $casts = [
        'order' => 'integer',
    ];

    public function journey(): BelongsTo
    {
        return $this->belongsTo(Journey::class);
    }

    public function expressions(): HasMany
    {
        return $this->hasMany(Expression::class)->orderBy('sort_order');
    }

    public function cultureInsights(): HasMany
    {
        return $this->hasMany(CultureInsight::class)->orderBy('sort_order');
    }

    public function userProgress(): HasMany
    {
        return $this->hasMany(UserLessonProgress::class);
    }
}
