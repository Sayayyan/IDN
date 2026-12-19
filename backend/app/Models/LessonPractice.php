<?php

namespace App\Models;

use Illuminate\Contracts\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * A single Practice ("Latihan") exercise inside a Learning Material.
 *
 * The exercise is graded server-side, so the learner never receives the
 * solution up front. Two interactions are supported and the authored data
 * decides which one applies:
 *
 *  - word builder: the learner arranges `tokens` (the correct order is the
 *    server's `expected_answer`) when word order is worth practising;
 *  - choice: the learner picks one authored option for a situation or a
 *    level of formality, used for short expressions where arranging two
 *    chips teaches nothing.
 */
#[Fillable([
    'lesson_id', 'expression_id', 'type', 'situation', 'prompt', 'source_text',
    'expected_answer', 'tokens', 'feedback_correct', 'feedback_retry',
    'culture_note', 'sort_order', 'is_required', 'is_published',
])]
class LessonPractice extends Model
{
    /** Supported exercise types. Keep in sync with the Admin form and UI labels. */
    public const TYPES = ['translation', 'situation_response', 'formality'];

    public const TYPE_TRANSLATION = 'translation';

    public const TYPE_SITUATION_RESPONSE = 'situation_response';

    public const TYPE_FORMALITY = 'formality';

    /**
     * Types that ask a contextual question. They render as a choice when
     * authored options exist and fall back to the word builder otherwise
     * (legacy exercises authored before options were introduced).
     */
    public const CHOICE_TYPES = [self::TYPE_SITUATION_RESPONSE, self::TYPE_FORMALITY];

    protected $casts = [
        'tokens' => 'array',
        'sort_order' => 'integer',
        'is_required' => 'boolean',
        'is_published' => 'boolean',
    ];

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function expression(): BelongsTo
    {
        return $this->belongsTo(Expression::class);
    }

    public function userProgress(): HasMany
    {
        return $this->hasMany(UserPracticeProgress::class);
    }

    public function options(): HasMany
    {
        return $this->hasMany(LessonPracticeOption::class)->orderBy('sort_order')->orderBy('id');
    }

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->where($query->qualifyColumn('is_published'), true)
            ->whereHas('lesson', fn (Builder $lesson) => $lesson->published());
    }

    #[Scope]
    protected function ordered(Builder $query): void
    {
        $query->orderBy('sort_order')->orderBy('id');
    }

    /**
     * Ordered tokens the learner arranges. Authored `tokens` win; otherwise
     * the expected answer is split on whitespace.
     *
     * @return list<string>
     */
    public function answerTokens(): array
    {
        $authored = is_array($this->tokens) ? $this->tokens : null;

        if ($authored !== null && $authored !== []) {
            return array_values(array_map('strval', $authored));
        }

        $words = preg_split('/\s+/u', trim((string) $this->expected_answer), -1, PREG_SPLIT_NO_EMPTY);

        return $words === false ? [] : array_values($words);
    }

    /**
     * The correct option of a choice exercise, or null for a word builder.
     * Only meaningful when the options relation is loaded.
     */
    public function correctOption(): ?LessonPracticeOption
    {
        if (! $this->isChoiceType()) {
            return null;
        }

        $correct = $this->relationLoaded('options')
            ? $this->options->where('is_correct', true)
            : $this->options()->where('is_correct', true)->get();

        return $correct->count() === 1 ? $correct->first() : null;
    }

    /** The type asks a contextual question (it may still lack options). */
    public function isChoiceType(): bool
    {
        return in_array($this->type, self::CHOICE_TYPES, true);
    }

    /** A choice exercise with exactly one correct option. */
    public function isChoice(): bool
    {
        return $this->correctOption() !== null
            && $this->optionCount() >= 2;
    }

    /** Answer options were authored, so the choice interaction is expected. */
    public function hasOptions(): bool
    {
        return $this->optionCount() > 0;
    }

    /** Number of authored answer options (0 for word builders). */
    public function optionCount(): int
    {
        return $this->relationLoaded('options')
            ? $this->options->count()
            : $this->options()->count();
    }

    /**
     * Whether the learner can actually answer this exercise. A choice needs at
     * least two options and exactly one correct answer; a word builder needs
     * at least two tokens. Unplayable exercises are excluded from the learner
     * payload and from stage progress so a mis-authored exercise can never
     * block a stage.
     */
    public function isPlayable(): bool
    {
        if ($this->isChoice()) {
            return true;
        }

        // Options that cannot be graded (too few, or more than one correct)
        // are an authoring mistake rather than a word builder. Changing what
        // the exercise teaches would be worse than skipping it, so it is
        // reported as not playable to the content editor.
        if ($this->isChoiceType() && $this->hasOptions()) {
            return false;
        }

        return count($this->answerTokens()) >= 2;
    }
}
