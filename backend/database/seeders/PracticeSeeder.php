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
                'culture_note' => 'In Indonesian conversation, "Apa kabar?" can work as a greeting and as a real question about how someone is doing. The reply is not fixed. A short answer is common, and it can be adjusted to the situation and to how well you know the person.',
            ],
            [
                'expression' => 'Senang bertemu dengan Anda',
                'type' => LessonPractice::TYPE_FORMALITY,
                'situation' => 'You are being introduced to a teacher in a formal setting.',
                'prompt' => 'Which opening fits this situation best?',
                'distractors' => ['Halo'],
                'culture_note' => '"Senang bertemu dengan Anda" is a polite first-meeting phrase. "Anda" keeps the tone formal, while "kamu" or "Senang kenal" is more natural with friends and classmates.',
            ],
            [
                'expression' => 'Selamat pagi',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You arrive at school in the morning and greet your teacher.',
                'prompt' => 'Which greeting fits this moment?',
                'distractors' => ['Apa kabar?', 'Terima kasih'],
                'culture_note' => '"Selamat pagi" is used in the morning. Later in the day, "Selamat siang" or "Selamat sore" fits better. A friendly "Halo" works in many informal situations.',
            ],
            [
                'expression' => 'Selamat sore',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You arrive at a friend\'s home in the late afternoon.',
                'prompt' => 'Which greeting fits this time of day?',
                'distractors' => ['Selamat siang', 'Selamat malam'],
                'culture_note' => '"Selamat sore" is a late-afternoon greeting, roughly from mid-afternoon until the sky begins to darken. If you are unsure about the time, "Halo" is a safe, friendly choice.',
            ],
            [
                'expression' => 'Sampai jumpa',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You are leaving a classmate after school.',
                'prompt' => 'Which goodbye fits a friendly, informal departure?',
                'distractors' => ['Permisi', 'Sama-sama'],
                'culture_note' => '"Sampai jumpa" means "see you later" and works in many friendly goodbyes. When leaving someone\'s home, "Permisi dulu" is another polite way to announce that you are going.',
            ],
        ],
        'meeting-new-people-japan' => [
            [
                'expression' => 'はじめまして',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You are introduced to someone for the first time.',
                'prompt' => 'Which expression fits a first meeting?',
                'distractors' => ['こんにちは', 'すみません'],
                'culture_note' => '"はじめまして" (hajimemashite) is used when you meet someone for the first time. A light bow and your name usually follow, and "よろしくお願いします" can close the introduction.',
            ],
            [
                'expression' => 'すみません',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You need a stranger\'s attention to ask for directions.',
                'prompt' => 'Which expression fits this situation?',
                'distractors' => ['こんにちは', 'おはようございます'],
                'culture_note' => '"すみません" (sumimasen) can get someone\'s attention, offer a light apology, or thank someone for a favor. The situation and your tone decide which meaning is heard.',
            ],
            [
                'expression' => 'おはよう',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You greet a close classmate before the first lesson.',
                'prompt' => 'Which greeting fits a casual morning moment?',
                'distractors' => ['こんばんは', 'またね'],
                'culture_note' => '"おはよう" is a casual morning greeting for friends, family, and classmates you know well. With a teacher or someone older, use the polite form "おはようございます".',
            ],
            [
                'expression' => 'こんばんは',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You meet a neighbour after dark.',
                'prompt' => 'Which greeting fits this time of day?',
                'distractors' => ['おはよう', 'さようなら'],
                'culture_note' => '"こんばんは" is an evening greeting used after dark. It is not a goodbye, so use it when you meet someone rather than when you leave.',
            ],
            [
                'expression' => 'またね',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You leave your friends after school.',
                'prompt' => 'Which goodbye fits close friends?',
                'distractors' => ['さようなら', 'おやすみなさい'],
                'culture_note' => '"またね" is a casual goodbye between friends and classmates. "さようなら" can sound more formal or final, so it is less common in everyday chats among close friends.',
            ],
            [
                'expression' => '失礼します',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You leave the classroom while the teacher is still there.',
                'prompt' => 'Which phrase politely excuses your departure?',
                'distractors' => ['お願いします', 'ごめんなさい'],
                'culture_note' => '"失礼します" (shitsurei shimasu) is often said when entering or leaving a room, especially when others are still there. It politely acknowledges the people you are passing or leaving.',
            ],
            [
                'expression' => 'お願いします',
                'type' => LessonPractice::TYPE_FORMALITY,
                'situation' => 'You ask a teacher for help after class.',
                'prompt' => 'Which phrase makes a polite request?',
                'distractors' => ['ごめんなさい', '失礼します'],
                'culture_note' => '"お願いします" (onegaishimasu) is a polite way to make a request or ask for help. It can stand alone or follow what you need, and it softens the request.',
            ],
            [
                'expression' => 'お名前は何ですか',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You have just met a classmate and want to know their name.',
                'prompt' => 'Which question asks for a name politely?',
                'distractors' => ['お会いできてうれしいです', 'どうぞよろしく'],
                'culture_note' => '"お名前は何ですか" (onamae wa nan desu ka) asks for someone\'s name politely. In many situations, using a family name plus "-san" is a safe way to address them until they invite you to use something else.',
            ],
            [
                'expression' => 'お会いできてうれしいです',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You meet a host family for the first time.',
                'prompt' => 'Which phrase warmly says you are glad to meet them?',
                'distractors' => ['お名前は何ですか', 'お世話になります'],
                'culture_note' => '"お会いできてうれしいです" (oai dekite ureshii desu) means you are glad to meet someone. It fits a first meeting or a formal introduction, and a light bow often accompanies it.',
            ],
        ],
        'school-social-life-south-korea' => [
            [
                'expression' => '처음 뵙겠습니다',
                'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
                'situation' => 'You are introduced to someone for the first time.',
                'prompt' => 'Which expression fits a first meeting?',
                'distractors' => ['안녕하세요', '감사합니다'],
                'culture_note' => '"처음 뵙겠습니다" (cheoeum boepgesseumnida) is a formal first-meeting greeting. A slight bow and a clear introduction help, and it is a safe choice with teachers, elders, or new adults.',
            ],
            [
                'expression' => '안녕하세요',
                'type' => LessonPractice::TYPE_FORMALITY,
                'situation' => 'You greet your teacher at school.',
                'prompt' => 'Which greeting fits this situation?',
                'distractors' => ['안녕'],
                'culture_note' => '"안녕하세요" (annyeonghaseyo) is the polite everyday greeting. Use it with teachers, older students, and people you have just met. "안녕" is casual and better saved for close friends.',
            ],
        ],
    ];

    /**
     * A few lessons repeat an expression that also appears in a newer material.
     * These lesson-specific notes keep every question distinct while staying
     * relevant to the lesson the learner is reading.
     */
    private const LESSON_CULTURE_NOTES = [
        'meeting-new-people-japan|greetings-self-introduction|はじめまして|situation_response' => '"はじめまして" is the first line of a self-introduction. In a school setting, say it clearly, give your name, and finish with "よろしくお願いします" so the other person knows how to continue.',
        'meeting-new-people-japan|greetings-self-introduction|すみません|situation_response' => '"すみません" is a useful word to have ready in class. It can call a teacher\'s attention, excuse a small mistake, or thank someone for helping you.',
        'meeting-new-people-indonesia|greetings-introductions|Apa kabar?|situation_response' => '"Apa kabar?" is a friendly opener in many Indonesian conversations. It can be a real question or a light greeting, so a short answer and a return question usually keep the exchange comfortable.',
        'meeting-new-people-indonesia|greetings-introductions|Senang bertemu dengan Anda|formality' => '"Senang bertemu dengan Anda" is a formal way to say you are pleased to meet someone. In a classroom or office, it pairs well with a clear name and a polite tone.',
        'meeting-new-people-indonesia|greetings-introductions|Selamat pagi|situation_response' => '"Selamat pagi" is a morning greeting. If you meet the same person later, "Selamat siang" or "Selamat sore" shows that you noticed the time of day.',
        'meeting-new-people-indonesia|greetings-introductions|Senang bertemu dengan Anda|translation' => 'A polite first meeting often includes a smile, a clear name, and this phrase. The exact gesture can vary, so follow the other person\'s lead.',
    ];

    /**
     * Culture notes for exercises generated from the catalog rather than
     * authored one by one. Keyed by journey slug, expression text, and type so
     * every generated question still gets its own note.
     */
    private const DERIVED_CULTURE_NOTES = [
        'meeting-new-people-indonesia|Permisi|situation_response' => '"Permisi" is a flexible polite word. It can mean "excuse me" when passing someone, "may I come in?" at a door, or "goodbye, I am leaving" when you step away. The situation makes the meaning clear.',
        'meeting-new-people-indonesia|Senang bertemu dengan Anda|translation' => 'When you say this phrase, a smile and a light nod are usually enough. A handshake is welcome in many settings, but follow the other person\'s cue rather than assuming.',
        'meeting-new-people-indonesia|Senang berkenalan dengan Anda|translation' => '"Senang berkenalan dengan Anda" is a warm, polite way to close an introduction. With classmates or new friends, "Senang kenal!" sounds more relaxed and is often enough.',
        'everyday-communication-united-kingdom|How do you do?|situation_response' => '"How do you do?" is a formal greeting used at introductions. It is not really a question about your health, and the traditional reply is simply "How do you do?" back.',
        'everyday-communication-united-kingdom|How do you do?|translation' => 'This phrase can sound quite formal and is less common among younger people. "Nice to meet you" is a friendly, modern choice for most introductions.',
        'everyday-communication-united-kingdom|Lovely weather we\'re having|translation' => 'Weather comments are a low-pressure way to start a conversation. The exact weather matters less than the friendly signal, and a short reply such as "It\'s lovely, isn\'t it?" keeps it going.',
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
                cultureNote: $this->cultureNoteFor($lesson, $expression, $spec['type'], $spec['culture_note'] ?? null),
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
                cultureNote: $this->cultureNoteFor($lesson, $flagship, LessonPractice::TYPE_SITUATION_RESPONSE),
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
                cultureNote: $this->cultureNoteFor($lesson, $expression, LessonPractice::TYPE_TRANSLATION),
            );
        }

        return $builders;
    }

    private function cultureNoteFor(Lesson $lesson, $expression, string $type, ?string $fallback = null): ?string
    {
        $key = ($lesson->journey?->slug ?? '').'|'.($lesson->slug ?? '').'|'.(string) $expression->original_text.'|'.$type;

        return self::LESSON_CULTURE_NOTES[$key]
            ?? $fallback
            ?? $this->derivedCultureNote($lesson, $expression, $type);
    }

    private function derivedCultureNote(Lesson $lesson, $expression, string $type): ?string
    {
        $key = ($lesson->journey?->slug ?? '').'|'.(string) $expression->original_text.'|'.$type;

        return self::DERIVED_CULTURE_NOTES[$key] ?? null;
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
