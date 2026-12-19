<?php

namespace App\Services;

use App\Models\CultureInsight;
use App\Models\Journey;
use App\Models\LessonPractice;
use App\Models\User;
use App\Models\UserPracticeProgress;
use App\Models\XpTransaction;
use Illuminate\Support\Facades\DB;

/**
 * Practice ("Latihan") engine.
 *
 * Exercises are authored in the database and graded on the server: the
 * learner only receives the shuffled tokens, never the correct order. The
 * first correct arrangement records evidence in `user_practice_progress`
 * (idempotent, XP awarded once per required exercise) and can complete the
 * journey's practice stage, which in turn unlocks the Culture Mission.
 *
 * Cultural context is never invented here: situations, "why this works"
 * explanations, retry hints and culture notes are read from the authored
 * lesson / expression / culture-insight content.
 */
class PracticeService
{
    /** Wrong attempts before the correct answer is shown as a learning aid. */
    public const REVEAL_AFTER_ATTEMPTS = 2;

    public function __construct(
        private readonly ProgressionService $progression,
        private readonly XpService $xp,
    ) {}

    /**
     * Learner payload for a journey's practice player. Contains no solution
     * and no explanation (those arrive only after an answer is graded).
     *
     * @return array<string, mixed>
     */
    public function forJourney(User $user, Journey $journey): array
    {
        $practices = LessonPractice::with(['lesson', 'expression', 'options.expression'])
            ->published()
            ->whereIn('lesson_id', $journey->lessons()->pluck('id'))
            ->ordered()
            ->get();

        $completedIds = UserPracticeProgress::where('user_id', $user->id)
            ->whereNotNull('completed_at')
            ->whereIn('lesson_practice_id', $practices->pluck('id'))
            ->pluck('lesson_practice_id')
            ->all();

        $items = $practices->map(function (LessonPractice $practice) use ($completedIds): ?array {
            // Exercises a learner cannot answer (a single token, or a choice
            // without exactly one correct option) are not part of the payload.
            if (! $practice->isPlayable()) {
                return null;
            }

            $choice = $practice->isChoice();

            return [
                'id' => $practice->id,
                'lessonId' => $practice->lesson_id,
                'lessonTitle' => $practice->lesson?->title,
                'lessonOrder' => $practice->lesson?->order,
                'type' => $practice->type,
                'interaction' => $choice ? 'choose' : 'build',
                'situation' => $practice->situation,
                'prompt' => $this->promptFor($practice, $choice),
                'sourceText' => $practice->source_text,
                'meaning' => $practice->expression?->translation,
                // Exactly one interaction payload is filled: a choice never
                // ships tokens, a word builder never ships options.
                'tokens' => $choice ? [] : $this->shuffled($practice->answerTokens(), $practice->id),
                'options' => $choice ? $this->optionsPayload($practice) : [],
                'required' => (bool) $practice->is_required,
                'completed' => in_array($practice->id, $completedIds, true),
            ];
        })->filter()->values();

        $progress = $this->progression->practiceItemProgress($user, $journey);

        return [
            'journey' => [
                'id' => $journey->id,
                'slug' => $journey->slug,
                'title' => $journey->title,
                'description' => $journey->description,
                'xpReward' => $journey->xp_reward,
                'country' => $journey->country ? [
                    'name' => $journey->country->name,
                    'flagEmoji' => $journey->country->flag_emoji,
                ] : null,
                'category' => $journey->category?->name,
            ],
            'items' => $items,
            'progress' => $progress,
            'stages' => $this->progression->journeyStages($user, $journey),
            'practiceCompleted' => $this->progression->practiceCompleted($user, $journey),
            'mission' => $this->missionFor($journey),
            'learner' => [
                'xpTotal' => (int) $user->xp_total,
                'level' => (int) $user->level,
                'levelProgress' => $this->xp->levelProgress((int) $user->xp_total),
            ],
        ];
    }

    /**
     * The Culture Mission that practice unlocks, so the next action after the
     * final exercise is concrete instead of a dead end.
     *
     * @return array{id:int, title:string, url:string}|null
     */
    private function missionFor(Journey $journey): ?array
    {
        $scenario = $journey->scenarios()
            ->where('is_published', true)
            ->orderBy('id')
            ->first();

        return $scenario === null ? null : [
            'id' => $scenario->id,
            'title' => $scenario->title,
            'url' => "/scenarios/{$scenario->id}",
        ];
    }

    /**
     * Grade a submitted answer for one exercise.
     *
     * A word builder submits the arranged tokens; a choice submits the
     * expression id of the picked option. The solution is returned only
     * after the answer is right (or after enough wrong attempts to reveal it
     * as a learning aid).
     *
     * @param  list<string>  $submitted
     * @return array<string, mixed>
     */
    public function grade(User $user, LessonPractice $practice, array $submitted, ?int $optionId = null): array
    {
        $choice = $practice->isChoice();
        $correctOption = $choice ? $practice->correctOption() : null;

        if ($choice) {
            $correct = $correctOption !== null && $optionId !== null && (int) $correctOption->expression_id === $optionId;
            $canonical = $correctOption !== null
                ? array_values(array_filter([
                    (string) $correctOption->expression?->original_text,
                ]))
                : $practice->answerTokens();
        } else {
            $canonical = $practice->answerTokens();
            $answer = array_values(array_map(
                fn ($token): string => trim((string) $token),
                $submitted
            ));

            $correct = count($canonical) >= 2 && $answer === $canonical;
        }

        return DB::transaction(function () use ($user, $practice, $correct, $canonical, $choice, $optionId): array {
            $progress = UserPracticeProgress::firstOrNew([
                'user_id' => $user->id,
                'lesson_practice_id' => $practice->id,
            ]);

            $alreadyCompleted = $progress->completed_at !== null;
            $progress->attempts = (int) $progress->attempts + 1;

            $newlyCompleted = false;
            $xpAwarded = 0;

            if ($correct && ! $alreadyCompleted) {
                $progress->completed_at = now();
                $newlyCompleted = true;
            }

            $progress->save();

            if ($newlyCompleted && $practice->is_required) {
                $amount = (int) config('gamification.practice_item_xp', 10);

                if ($amount > 0 && $this->xp->award(
                    $user,
                    $amount,
                    XpService::REASON_PRACTICE_ITEM_COMPLETED,
                    'lesson_practice',
                    $practice->id,
                )) {
                    $xpAwarded = $amount;
                }
            }

            $journey = $practice->lesson?->journey;
            $stage = [
                'stageCompleted' => false,
                'alreadyCompleted' => false,
                'xpAwarded' => 0,
            ];

            if ($newlyCompleted && $journey !== null && $journey->is_published) {
                $stage = $this->progression->syncPracticeStage($user, $journey);
            }

            $reveal = ! $correct && $progress->attempts >= self::REVEAL_AFTER_ATTEMPTS;

            return [
                'practiceId' => $practice->id,
                'correct' => $correct,
                'attempts' => (int) $progress->attempts,
                'alreadyCompleted' => $alreadyCompleted,
                'newlyCompleted' => $newlyCompleted,
                'xpAwarded' => $xpAwarded,
                'stageXpAwarded' => $stage['xpAwarded'],
                'stageCompleted' => $stage['stageCompleted'],
                'revealedAnswer' => ($correct || $reveal)
                    ? implode(' ', array_filter($canonical, fn ($part) => trim((string) $part) !== ''))
                    : null,
                'correctOptionId' => ($correct || $reveal) ? ($practice->correctOption()?->expression_id) : null,
                'selectedOptionId' => $choice ? $optionId : null,
                'feedback' => $correct
                    ? ($practice->feedback_correct ?: $practice->expression?->usage_explanation)
                    : $practice->feedback_retry,
                'cultureNote' => ($correct || $reveal) ? $this->cultureNote($practice) : null,
                'explanation' => ($correct || $reveal) ? $this->explanation($practice) : null,
            ];
        });
    }

    /**
     * Authored instruction. Falls back to a type-based template, which the
     * UI localizes; the meaning is never included when it would give the
     * answer away.
     *
     * @return array{override:?string, template:string, meaning:?string}
     */
    private function promptFor(LessonPractice $practice, bool $choice = false): array
    {
        // A choice asks which expression fits: naming the meaning of the
        // correct expression would answer the question for the learner.
        if ($choice) {
            return [
                'override' => $practice->prompt,
                'template' => $practice->type.'_choice',
                'meaning' => null,
            ];
        }

        $meaning = $practice->expression?->translation;
        $leaks = $meaning !== null
            && $this->normalize($meaning) === $this->normalize((string) $practice->expected_answer);

        return [
            'override' => $practice->prompt,
            'template' => $practice->type,
            'meaning' => $leaks ? null : $meaning,
        ];
    }

    /**
     * Answer options for a choice exercise, shuffled deterministically.
     *
     * Only the option text and its transliteration travel to the learner:
     * `is_correct` stays on the server so the answer is graded, never read.
     *
     * @return list<array{id:int, label:string, transliteration:?string}>
     */
    private function optionsPayload(LessonPractice $practice): array
    {
        $expressions = $practice->options
            ->map(fn ($option) => $option->expression)
            ->filter()
            ->values();

        $labels = $expressions->map(fn ($expression) => (string) $expression->original_text)->all();

        $shuffled = $this->shuffled($labels, $practice->id);

        // Re-attach the full expressions through their label so the payload
        // keeps the transliteration that belongs to each option.
        $payload = [];

        foreach ($shuffled as $label) {
            $expression = $expressions->firstWhere('original_text', $label);

            if ($expression === null) {
                continue;
            }

            $payload[] = [
                'id' => $expression->id,
                'label' => (string) $expression->original_text,
                'transliteration' => $expression->transliteration,
            ];
        }

        return $payload;
    }

    /** Meaning metadata shown only after the exercise is understood. */
    private function explanation(LessonPractice $practice): array
    {
        $expression = $practice->expression;

        return [
            'original' => $expression?->original_text,
            'transliteration' => $expression?->transliteration,
            'meaning' => $expression?->translation,
            'formality' => $expression?->formality,
            'commonContext' => $expression?->example_situation,
            'why' => $practice->feedback_correct ?: $expression?->usage_explanation,
        ];
    }

    /**
     * Culture note: authored on the exercise, else the lesson's own insight.
     *
     * Insights that quote the expected answer are skipped, so a culture note
     * can never reveal the arrangement a learner still has to solve.
     */
    private function cultureNote(LessonPractice $practice): ?array
    {
        if ($practice->culture_note) {
            return ['body' => $practice->culture_note, 'title' => null];
        }

        $answer = $this->normalize((string) $practice->expected_answer);

        $insight = $practice->lesson?->cultureInsights()->get()->first(function (CultureInsight $insight) use ($answer): bool {
            if ($answer === '') {
                return true;
            }

            return ! str_contains($this->normalize($insight->title.' '.$insight->body), $answer);
        });

        return $insight ? ['title' => $insight->title, 'body' => $insight->body] : null;
    }

    /**
     * Deterministic shuffle (identical for every request, so the learner does
     * not see the board jump around on retry) that never starts solved.
     *
     * @param  list<string>  $tokens
     * @return list<string>
     */
    private function shuffled(array $tokens, int $seed): array
    {
        $items = array_values($tokens);
        $count = count($items);

        if ($count < 2) {
            return $items;
        }

        $state = ($seed * 2654435761) % 2147483647;

        if ($state <= 0) {
            $state += 2147483646;
        }

        $next = function () use (&$state): int {
            $state = (int) (($state * 16807) % 2147483647);

            return $state;
        };

        for ($i = $count - 1; $i > 0; $i--) {
            $j = $next() % ($i + 1);
            [$items[$i], $items[$j]] = [$items[$j], $items[$i]];
        }

        if ($items === array_values($tokens)) {
            $first = array_shift($items);
            $items[] = $first;
        }

        return $items;
    }

    private function normalize(string $value): string
    {
        return mb_strtolower(trim(preg_replace('/\s+/u', ' ', $value) ?? $value));
    }

    /** Total XP awarded to a learner for practice exercises (for admin/diagnostics). */
    public function awardedItemXp(User $user): int
    {
        return (int) XpTransaction::where('user_id', $user->id)
            ->where('reason', XpService::REASON_PRACTICE_ITEM_COMPLETED)
            ->sum('amount');
    }
}
