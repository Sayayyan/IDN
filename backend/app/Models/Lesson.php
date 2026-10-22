<?php

namespace App\Models;

use Illuminate\Contracts\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

/**
 * A Learning Material ("Bahan Belajar") — a structured, reading-first
 * lesson within a Journey. Backed by the existing lessons table so
 * user_lesson_progress stays the single source of progress truth.
 */
#[Fillable([
    'journey_id', 'title', 'slug', 'order', 'content', 'summary',
    'estimated_minutes', 'topic', 'is_required', 'is_published',
])]
class Lesson extends Model
{
    /**
     * Topic of a reading material, used by the Bahan Belajar filter. `basics`
     * covers communication and greetings; the rest are context materials.
     *
     * @var array<int, string>
     */
    public const TOPICS = [
        'basics', 'school', 'home', 'community', 'climate', 'unique',
    ];

    protected $casts = [
        'order' => 'integer',
        'estimated_minutes' => 'integer',
        'is_required' => 'boolean',
        'is_published' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (Lesson $lesson) {
            if ($lesson->slug) {
                return;
            }
            $base = Str::slug($lesson->title);
            $slug = $base;
            $i = 2;
            while (self::where('slug', $slug)->exists()) {
                $slug = $base.'-'.$i++;
            }
            $lesson->slug = $slug;
        });
    }

    public function journey(): BelongsTo
    {
        return $this->belongsTo(Journey::class);
    }

    public function sections(): HasMany
    {
        return $this->hasMany(LessonSection::class)->orderBy('sort_order');
    }

    public function expressions(): HasMany
    {
        return $this->hasMany(Expression::class)->orderBy('sort_order');
    }

    public function cultureInsights(): HasMany
    {
        return $this->hasMany(CultureInsight::class)->orderBy('sort_order');
    }

    public function practices(): HasMany
    {
        return $this->hasMany(LessonPractice::class)->orderBy('sort_order')->orderBy('id');
    }

    public function userProgress(): HasMany
    {
        return $this->hasMany(UserLessonProgress::class);
    }

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->where($query->qualifyColumn('is_published'), true)
            ->whereHas('journey', fn (Builder $journey) => $journey->published());
    }

    #[Scope]
    protected function ordered(Builder $query): void
    {
        $query->orderBy('order')->orderBy('id');
    }
}
