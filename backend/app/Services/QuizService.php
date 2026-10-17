<?php

namespace App\Services;

use App\Models\Quiz;
use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Quiz scoring is performed entirely on the server. Correct answers are
 * never sent to the client before submission.
 */
class QuizService
{
    public function __construct(
        private readonly XpService $xp,
        private readonly ProgressionService $progression,
    ) {}

    public function startAttempt(User $user, Quiz $quiz): QuizAttempt
    {
        return QuizAttempt::create([
            'user_id' => $user->id,
            'quiz_id' => $quiz->id,
            'total' => $quiz->questions()->count(),
        ]);
    }

    /**
     * Submit answers and compute the result server-side.
     *
     * @param  array<int, array{questionId: int, optionId: int|null}>  $answers
     * @return array{attempt: QuizAttempt, correct: int, total: int, percent: int, passed: bool, xpAwarded: int, review: array<int, array<string, mixed>>}
     */
    public function submit(User $user, QuizAttempt $attempt, array $answers): array
    {
        if ($attempt->user_id !== $user->id) {
            abort(403);
        }

        if ($attempt->completed_at !== null) {
            abort(422, 'This attempt has already been submitted.');
        }

        return DB::transaction(function () use ($user, $attempt, $answers): array {
            $quiz = $attempt->quiz()->with('questions.options')->firstOrFail();
            $correctOptionByQuestion = [];
            foreach ($quiz->questions as $question) {
                $correctOptionByQuestion[$question->id] = $question->options->firstWhere('is_correct', true)?->id;
            }

            $review = [];
            $correct = 0;

            foreach ($answers as $answer) {
                $questionId = (int) $answer['questionId'];
                if (! array_key_exists($questionId, $correctOptionByQuestion)) {
                    continue;
                }

                $optionId = isset($answer['optionId']) ? (int) $answer['optionId'] : null;
                $isCorrect = $optionId !== null && $optionId === $correctOptionByQuestion[$questionId];

                if ($isCorrect) {
                    $correct++;
                }

                QuizAnswer::updateOrCreate(
                    ['attempt_id' => $attempt->id, 'question_id' => $questionId],
                    ['option_id' => $optionId, 'is_correct' => $isCorrect],
                );

                $question = $quiz->questions->firstWhere('id', $questionId);
                $chosen = $optionId !== null
                    ? $question?->options->firstWhere('id', $optionId)
                    : null;

                $review[] = [
                    'questionId' => $questionId,
                    'isCorrect' => $isCorrect,
                    'correctOptionId' => $correctOptionByQuestion[$questionId],
                    'explanation' => $chosen?->explanation,
                ];
            }

            $total = $quiz->questions->count();
            $percent = $total > 0 ? (int) round(($correct / $total) * 100) : 0;
            $passed = $percent >= $quiz->pass_threshold;

            $attempt->update([
                'score' => $correct,
                'total' => $total,
                'is_passed' => $passed,
                'completed_at' => now(),
            ]);

            $xpAwarded = 0;
            if ($passed && $quiz->xp_reward > 0) {
                if ($this->xp->award($user, $quiz->xp_reward, XpService::REASON_QUIZ_PASSED, 'quiz', $quiz->id)) {
                    $xpAwarded = $quiz->xp_reward;
                }
            }

            // Quiz passed ⇒ every mandatory stage may now be complete;
            // the progression engine owns the journey completion transition.
            if ($passed && $quiz->journey) {
                $this->progression->refreshJourneyCompletion($user, $quiz->journey);
            }

            return [
                'attempt' => $attempt->refresh(),
                'correct' => $correct,
                'total' => $total,
                'percent' => $percent,
                'passed' => $passed,
                'xpAwarded' => $xpAwarded,
                'review' => $review,
            ];
        });
    }
}
