<?php

namespace Database\Seeders;

use App\Models\Lesson;
use App\Models\LessonPractice;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;

/**
 * Seeds Practice ("Latihan") exercises from the bundled lesson content.
 *
 * Nothing is invented here: the answer comes from the expression's own text
 * (or its romanisation when the script has no word spacing), the situation
 * from its authored example situation, the "why" from its usage
 * explanation, and the culture note from the lesson's own culture insight
 * (applied automatically when a practice has none of its own).
 *
 * Practice type follows the learning objective instead of forcing every
 * expression into a word builder:
 *
 *  - word builder ("translation"): only when the answer has at least
 *    `MIN_WORD_BUILDER_TOKENS` tokens, so word order is genuinely worth
 *    practising;
 *  - situational / formality choice: for short expressions such as
 *    "Apa kabar?", because knowing *when* an expression fits teaches more
 *    than arranging two chips.
 *
 * Choice questions are authored in `AUTHORED` (a situation cannot be derived
 * from an expression), and their answer options are expressions from the
 * same material, so option text, meaning and formality stay catalog-driven.
 *
 * Re-running is safe and idempotent. Exercises are matched by
 * (expression, type) and updated in place, so learner progress on exercises
 * that survive a content change is preserved. Exercises that no longer
 * belong to the derived set are unpublished rather than deleted, so neither
 * learner evidence nor an Admin's own exercise is ever destroyed. Run this
 * seeder when refreshing the bundled content.
 */
class PracticeSeeder extends Seeder
{
    /** Word order is only worth arranging from this many tokens up. */
    private const MIN_WORD_BUILDER_TOKENS = 3;

    /** Keep an auto-derived exercise set short enough to finish in one sitting. */
    private const MAX_WORD_BUILDERS = 3;

    /**
     * Authored contextual exercises, keyed by journey slug.
     *
     * `expression` is the correct answer (and the exercise's anchor in the
     * catalog); `distractors` are other expressions from the same material.
     * Situations and prompts are content, so they are localized in the
     * frontend content catalog like every other seeded string.
     */
    private const AUTHORED = [
        'meeting-new-people-indonesia' => [
            [
                'expression' => 'Apa kabar?',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You run into a classmate you have not seen for a few days.',
                'prompt' => 'Which expression fits to ask how they are doing?',
                'distractors' => ['Terima kasih', 'Selamat pagi'],
                // Cultural context, kept separate from the "why this works"
                // explanation: the why answers "why this answer", the note
                // answers "what should I understand about the culture".
                'culture_note' => 'In Indonesian conversation, "Apa kabar?" can work as a greeting and as a real question about how someone is doing. The reply is not fixed: a short answer is common, and it can be adjusted to the situation and to how well you know the person.',
            ],
            [
                'expression' => 'Senang bertemu dengan Anda',
                'type' => LessonPractice::TYPE_FORMALITY,
                'situation' => 'You are being introduced to a teacher in a formal setting.',
                'prompt' => 'Which opening fits this situation best?',
                'distractors' => ['Halo'],
            ],
            [
                'expression' => 'Selamat pagi',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You arrive at school in the morning and greet your teacher.',
                'prompt' => 'Which greeting fits this moment?',
                'distractors' => ['Apa kabar?', 'Terima kasih'],
            ],
            [
                'expression' => 'Selamat sore',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You arrive at a friend\'s home in the late afternoon.',
                'prompt' => 'Which greeting fits this time of day?',
                'distractors' => ['Selamat siang', 'Selamat malam'],
            ],
            [
                'expression' => 'Sampai jumpa',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You are leaving a classmate after school.',
                'prompt' => 'Which goodbye fits a friendly, informal departure?',
                'distractors' => ['Permisi', 'Sama-sama'],
            ],
        ],
        'meeting-new-people-japan' => [
            [
                'expression' => 'はじめまして',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You are introduced to someone for the first time.',
                'prompt' => 'Which expression fits a first meeting?',
                'distractors' => ['こんにちは', 'すみません'],
            ],
            [
                'expression' => 'すみません',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You need a stranger\'s attention to ask for directions.',
                'prompt' => 'Which expression fits this situation?',
                'distractors' => ['こんにちは', 'おはようございます'],
            ],
            [
                'expression' => 'おはよう',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You greet a close classmate before the first lesson.',
                'prompt' => 'Which greeting fits a casual morning moment?',
                'distractors' => ['こんばんは', 'またね'],
            ],
            [
                'expression' => 'こんばんは',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You meet a neighbour after dark.',
                'prompt' => 'Which greeting fits this time of day?',
                'distractors' => ['おはよう', 'さようなら'],
            ],
            [
                'expression' => 'またね',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You leave your friends after school.',
                'prompt' => 'Which goodbye fits close friends?',
                'distractors' => ['さようなら', 'おやすみなさい'],
            ],
            [
                'expression' => '失礼します',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You leave the classroom while the teacher is still there.',
                'prompt' => 'Which phrase politely excuses your departure?',
                'distractors' => ['お願いします', 'ごめんなさい'],
            ],
            [
                'expression' => 'お願いします',
                'type' => LessonPractice::TYPE_FORMALITY,
                'situation' => 'You ask a teacher for help after class.',
                'prompt' => 'Which phrase makes a polite request?',
                'distractors' => ['ごめんなさい', '失礼します'],
            ],
            [
                'expression' => 'お名前は何ですか',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You have just met a classmate and want to know their name.',
                'prompt' => 'Which question asks for a name politely?',
                'distractors' => ['お会いできてうれしいです', 'どうぞよろしく'],
            ],
            [
                'expression' => 'お会いできてうれしいです',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You meet a host family for the first time.',
                'prompt' => 'Which phrase warmly says you are glad to meet them?',
                'distractors' => ['お名前は何ですか', 'お世話になります'],
            ],
        ],
        'school-social-life-south-korea' => [
            [
                'expression' => '처음 뵙겠습니다',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You are introduced to someone for the first time.',
                'prompt' => 'Which expression fits a first meeting?',
                'distractors' => ['안녕하세요', '감사합니다'],
            ],
            [
                'expression' => '안녕하세요',
                'type' => LessonPractice::TYPE_FORMALITY,
                'situation' => 'You greet your teacher at school.',
                'prompt' => 'Which greeting fits this situation?',
                'distractors' => ['안녕'],
            ],
        ],
    ];

    public function run(): void
    {
        $lessons = Lesson::query()
            ->with([
                'journey',
                'expressions' => fn ($q) => $q->orderBy('sort_order')->orderBy('id'),
            ])
            ->orderBy('journey_id')
            ->orderBy('order')
            ->get();

        $created = 0;
        $updated = 0;
        $retired = 0;

        foreach ($lessons as $lesson) {
            if ($lesson->expressions->isEmpty()) {
                continue;
            }

            $desired = $this->desiredExercises($lesson);

            if ($desired === []) {
                continue;
            }

            $existing = LessonPractice::with('options')
                ->where('lesson_id', $lesson->id)
                ->orderBy('id')
                ->get();

            $consumed = $this->apply($lesson, $desired, $existing, $created, $updated);

            foreach ($existing as $practice) {
                if (in_array($practice->id, $consumed, true)) {
                    continue;
                }

                // No longer part of the derived set: retire it instead of
                // deleting, so learner evidence and Admin work survive.
                if ($practice->is_published) {
                    $practice->update(['is_published' => false]);
                    $retired++;
                }
            }
        }

        $this->command?->info("Practice exercises: {$created} created, {$updated} updated, {$retired} retired.");
    }

    /**
     * Write the desired exercises, reusing existing rows where possible.
     *
     * Matching happens in two passes so a redesign of an exercise keeps its
     * learner progress: first an exercise with the same expression *and*
     * type, then an exercise with the same expression (this is what turns a
     * trivial word builder into a contextual question without losing the
     * learner's completion).
     *
     * @param  list<array<string, mixed>>  $desired
     * @param  Collection<int, LessonPractice>  $existing
     * @return list<int> ids of the exercises that were written
     */
    private function apply(Lesson $lesson, array $desired, $existing, int &$created, int &$updated): array
    {
        $available = $existing->all();

        // Pass 1: exact (expression, type) matches, so an exercise keeps its
        // identity (and the learner's progress) when the set is unchanged.
        $matches = [];

        foreach ($desired as $index => $spec) {
            $matches[$index] = $this->takeMatch($available, $spec['expression_id'], $spec['type']);
        }

        // Pass 2: a redesigned exercise keeps its progress on the same
        // expression (e.g. a trivial word builder becomes a contextual
        // question without the learner having to answer it twice).
        foreach ($desired as $index => $spec) {
            if ($matches[$index] === null) {
                $matches[$index] = $this->takeMatch($available, $spec['expression_id'], null);
            }
        }

        $matched = [];

        foreach ($desired as $index => $spec) {
            $match = $matches[$index];
            $attributes = $this->attributes($spec, $index + 1);

            if ($match === null) {
                $practice = LessonPractice::create(['lesson_id' => $lesson->id] + $attributes);
                $created++;
            } else {
                $match->update($attributes);
                $practice = $match;
                $updated++;
            }

            $this->syncOptions($practice, $spec);
            $matched[] = $practice->id;
        }

        return $matched;
    }

    /**
     * Take the first unused existing exercise for an expression.
     *
     * @param  list<LessonPractice>  $available
     *
     * @param-out list<LessonPractice>  $available
     */
    private function takeMatch(array &$available, int $expressionId, ?string $type): ?LessonPractice
    {
        foreach ($available as $index => $practice) {
            if ($practice->expression_id !== $expressionId) {
                continue;
            }

            if ($type !== null && $practice->type !== $type) {
                continue;
            }

            unset($available[$index]);

            return $practice;
        }

        return null;
    }

    /**
     * Replace an exercise's answer options with the authored ones.
     *
     * @param  array<string, mixed>  $spec
     */
    private function syncOptions(LessonPractice $practice, array $spec): void
    {
        $practice->options()->delete();

        foreach ($spec['option_ids'] as $index => $expressionId) {
            $practice->options()->create([
                'expression_id' => $expressionId,
                'is_correct' => $expressionId === $spec['correct_option_id'],
                'sort_order' => $index,
            ]);
        }
    }

    /**
     * @param  array<string, mixed>  $spec
     * @return array<string, mixed>
     */
    private function attributes(array $spec, int $sortOrder): array
    {
        return [
            'expression_id' => $spec['expression_id'],
            'type' => $spec['type'],
            'situation' => $spec['situation'],
            'prompt' => $spec['prompt'],
            'expected_answer' => $spec['expected_answer'],
            'tokens' => $spec['tokens'],
            'feedback_correct' => $spec['feedback_correct'],
            'culture_note' => $spec['culture_note'],
            'sort_order' => $sortOrder,
            'is_required' => true,
            'is_published' => true,
        ];
    }

    /**
     * Every exercise a lesson should have.
     *
     * Authored exercises are keyed by journey, but they belong to the lesson
     * that holds their expression: a journey may have a second material whose
     * expressions are not mentioned in the authored set, and that material
     * still needs its derived contextual question.
     *
     * @return list<array<string, mixed>>
     */
    private function desiredExercises(Lesson $lesson): array
    {
        $byText = $lesson->expressions->keyBy(fn ($expression) => (string) $expression->original_text);
        $authored = self::AUTHORED[(string) $lesson->journey?->slug] ?? [];
        $desired = [];

        foreach ($authored as $spec) {
            $expression = $byText->get($spec['expression']);

            if ($expression === null) {
                continue;
            }

            $optionTexts = array_values(array_unique(array_merge(
                [$spec['expression']],
                $spec['distractors'] ?? []
            )));

            $optionIds = collect($optionTexts)
                ->map(fn (string $text) => $byText->get($text)?->id)
                ->filter()
                ->values()
                ->all();

            if (count($optionIds) < 2) {
                continue;
            }

            $desired[] = $this->spec(
                expression: $expression,
                type: $spec['type'],
                situation: $spec['situation'] ?? null,
                prompt: $spec['prompt'] ?? null,
                optionIds: $optionIds,
                correctOptionId: $expression->id,
                cultureNote: $spec['culture_note'] ?? null,
            );
        }

        // One derived situational question for every material without an
        // authored exercise: the situation is the expression's own authored
        // one, so the expression is the fitting answer by construction.
        if ($desired === [] && $lesson->expressions->count() >= 2) {
            $flagship = $lesson->expressions->first(fn ($expression) => filled($expression->example_situation))
                ?? $lesson->expressions->first();

            $optionIds = $lesson->expressions
                ->where('id', '!=', $flagship->id)
                ->take(2)
                ->pluck('id')
                ->prepend($flagship->id)
                ->values()
                ->all();

            $desired[] = $this->spec(
                expression: $flagship,
                type: LessonPractice::TYPE_SITUATION_RESPONSE,
                situation: $flagship->example_situation,
                prompt: null,
                optionIds: $optionIds,
                correctOptionId: $flagship->id,
            );
        }

        foreach ($this->wordBuilders($lesson, $desired) as $builder) {
            $desired[] = $builder;
        }

        return $desired;
    }

    /**
     * Word builders for expressions whose order is worth arranging.
     *
     * @param  list<array<string, mixed>>  $desired
     * @return list<array<string, mixed>>
     */
    private function wordBuilders(Lesson $lesson, array $desired): array
    {
        $taken = [];

        foreach ($desired as $spec) {
            if ($spec['type'] === LessonPractice::TYPE_TRANSLATION) {
                $taken[] = $spec['expression_id'];
            }
        }

        $builders = [];

        foreach ($lesson->expressions as $expression) {
            if (count($builders) >= self::MAX_WORD_BUILDERS) {
                break;
            }

            if (in_array($expression->id, $taken, true)) {
                continue;
            }

            [$expected, $tokens] = $this->arrangeableAnswer($expression->original_text, $expression->transliteration);

            if ($expected === null || count($tokens) < self::MIN_WORD_BUILDER_TOKENS) {
                continue;
            }

            $builders[] = $this->spec(
                expression: $expression,
                type: LessonPractice::TYPE_TRANSLATION,
                // The authored situation gives the sentence a context to
                // translate for, exactly as the previous content did.
                situation: $expression->example_situation,
                prompt: null,
                optionIds: [],
                correctOptionId: null,
                expected: $expected,
                tokens: $tokens,
            );
        }

        return $builders;
    }

    /**
     * @param  list<int>  $optionIds
     * @return array<string, mixed>
     */
    private function spec(
        $expression,
        string $type,
        ?string $situation,
        ?string $prompt,
        array $optionIds,
        ?int $correctOptionId,
        ?string $expected = null,
        ?array $tokens = null,
        ?string $cultureNote = null,
    ): array {
        $isChoice = $optionIds !== [];

        return [
            'expression_id' => $expression->id,
            'type' => $type,
            'situation' => $situation,
            'prompt' => $prompt,
            // A choice answer is the correct option's own text, never a copy.
            'expected_answer' => $isChoice ? (string) $expression->original_text : (string) $expected,
            'tokens' => $isChoice ? null : $tokens,
            'feedback_correct' => $expression->usage_explanation,
            'culture_note' => $cultureNote,
            'option_ids' => $optionIds,
            'correct_option_id' => $correctOptionId,
        ];
    }

    /**
     * The sentence a learner arranges: the expression in its own language,
     * falling back to the authored romanisation when the script is written
     * without spaces (Japanese, Korean).
     *
     * @return array{0:?string, 1:list<string>}
     */
    private function arrangeableAnswer(?string $original, ?string $transliteration): array
    {
        foreach ([$original, $transliteration] as $candidate) {
            $tokens = $this->tokenize($candidate);

            if ($tokens !== []) {
                return [implode(' ', $tokens), $tokens];
            }
        }

        return [null, []];
    }

    /** @return list<string> */
    private function tokenize(?string $value): array
    {
        if ($value === null || trim($value) === '') {
            return [];
        }

        $words = preg_split('/\s+/u', trim($value), -1, PREG_SPLIT_NO_EMPTY);

        return $words === false ? [] : array_values($words);
    }
}
