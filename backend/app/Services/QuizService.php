<?php

namespace App\Services;

use App\Models\Quiz;
use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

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
        $quiz = Quiz::published()->findOrFail($quiz->id);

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

        $questionIds = array_map(fn ($answer) => (int) $answer['questionId'], $answers);
        if (count($questionIds) !== count(array_unique($questionIds))) {
            throw ValidationException::withMessages(['answers' => 'Each question can be answered only once.']);
        }

        return DB::transaction(function () use ($user, $attempt, $answers): array {
            $user = User::whereKey($user->id)->lockForUpdate()->firstOrFail();
            $attempt = QuizAttempt::whereKey($attempt->id)->lockForUpdate()->firstOrFail();
            abort_unless($attempt->user_id === $user->id, 403);
            $quiz = $attempt->quiz()->published()->with('questions.options')->firstOrFail();
            abort_if($attempt->completed_at !== null, 422, 'This attempt has already been submitted.');
            $correctOptionByQuestion = [];
            foreach ($quiz->questions as $question) {
                $correctOptionByQuestion[$question->id] = $question->options->firstWhere('is_correct', true)?->id;
            }

            $review = [];
            $correct = 0;

            foreach ($answers as $answer) {
                $questionId = (int) $answer['questionId'];
                if (! array_key_exists($questionId, $correctOptionByQuestion)) {
                    throw ValidationException::withMessages(['answers' => 'The question must belong to this quiz.']);
                }

                $optionId = isset($answer['optionId']) ? (int) $answer['optionId'] : null;
                if ($optionId !== null && ! $quiz->questions->firstWhere('id', $questionId)->options->contains('id', $optionId)) {
                    throw ValidationException::withMessages(['answers' => 'The selected option must belong to its question.']);
                }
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
