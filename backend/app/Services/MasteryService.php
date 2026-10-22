<?php

namespace App\Services;

use App\Models\Journey;
use App\Models\Lesson;
use App\Models\QuizAttempt;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserScenarioAttempt;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class MasteryService
{
    public const DISCLAIMER = 'These indicators describe in-app learning coverage and observed performance across all currently published cultures, not just your active culture. They are not scientific or psychometric measures of cultural competence. Limited evidence and different content affect comparability.';

    /** @return array{disclaimer: string, dimensions: array<int, array<string, mixed>>, evidence: array<string, int>} */
    public function forUser(User $user): array
    {
        $materials = Lesson::query()->where('is_published', true)
            ->whereHas('journey', fn (Builder $journey) => $this->publishedJourney($journey));
        $completedMaterials = (clone $materials)->whereHas('userProgress', fn (Builder $progress) => $progress
            ->where('user_id', $user->id)->whereNotNull('completed_at'));
        $materialTotal = (clone $materials)->where('is_required', true)->count();
        $materialCompleted = (clone $completedMaterials)->where('is_required', true)->count();

        $practiceJourneys = Journey::query();
        $this->publishedJourney($practiceJourneys);
        $practiceJourneys->where('is_required', true)
            ->whereHas('lessons', fn (Builder $lesson) => $lesson->where('is_published', true));
        $practiceTotal = (clone $practiceJourneys)->count();
        $practiceCompleted = (clone $practiceJourneys)->whereIn('id', UserJourneyProgress::query()
            ->select('journey_id')->where('user_id', $user->id)->whereNotNull('practice_completed_at'))->count();

        $missions = UserScenarioAttempt::query()->where('user_id', $user->id)
            ->where('is_completed', true)->whereNotNull('completed_at')
            ->whereHas('scenario', fn (Builder $scenario) => $scenario->where('is_published', true)
                ->whereHas('journey', fn (Builder $journey) => $this->publishedJourney($journey)))
            ->where('id', DB::table('user_scenario_attempts as latest')->select('latest.id')
                ->where('latest.user_id', $user->id)
                ->whereColumn('latest.scenario_id', 'user_scenario_attempts.scenario_id')
                ->where('latest.is_completed', true)->whereNotNull('latest.completed_at')
                ->orderByDesc('latest.completed_at')->orderByDesc('latest.id')->limit(1))
            ->select(['id', 'scenario_id'])
            ->with([
                'choices:id,attempt_id,situation_id,choice_id',
                'choices.choice:id,situation_id,feedback_category',
                'choices.choice.situation:id,scenario_id',
            ])->get();

        $points = ['great' => 100, 'good' => 65, 'could_be_better' => 30];
        $missionPoints = 0;
        $decisions = 0;
        foreach ($missions as $attempt) {
            foreach ($attempt->choices as $log) {
                $choice = $log->choice;
                if (! $choice || ! $choice->situation
                    || $log->situation_id !== $choice->situation_id
                    || $choice->situation->scenario_id !== $attempt->scenario_id
                    || ! isset($points[$choice->feedback_category])) {
                    continue;
                }

                $missionPoints += $points[$choice->feedback_category];
                $decisions++;
            }
        }

        $quizAttempts = QuizAttempt::query()->where('user_id', $user->id)->whereNotNull('completed_at')
            ->whereHas('quiz', fn (Builder $quiz) => $quiz->where('is_published', true)
                ->whereHas('journey', fn (Builder $journey) => $this->publishedJourney($journey)));
        $quizAttemptsCompleted = (clone $quizAttempts)->count();
        $latestQuizzes = $quizAttempts
            ->where('id', DB::table('quiz_attempts as latest')->select('latest.id')
                ->where('latest.user_id', $user->id)
                ->whereColumn('latest.quiz_id', 'quiz_attempts.quiz_id')->whereNotNull('latest.completed_at')
                ->orderByDesc('latest.completed_at')->orderByDesc('latest.id')->limit(1))
            ->get(['id', 'score', 'total']);
        $quizPercentSum = 0.0;
        $validQuizzes = 0;
        foreach ($latestQuizzes as $attempt) {
            if ($attempt->total === null || $attempt->score === null
                || $attempt->total <= 0 || $attempt->score < 0 || $attempt->score > $attempt->total) {
                continue;
            }

            $quizPercentSum += 100 * $attempt->score / $attempt->total;
            $validQuizzes++;
        }

        return [
            'disclaimer' => self::DISCLAIMER,
            'dimensions' => [
                $this->dimension('learningFoundation', $materialCompleted, $materialTotal, $materialCompleted,
                    '100 × completed required published materials / all required published materials. Coverage, not ability.', 100),
                $this->dimension('practiceCoverage', $practiceCompleted, $practiceTotal, $practiceCompleted,
                    '100 × practice-completed eligible journeys / eligible journeys. Eligible = required published journeys with at least one published lesson. Coverage, not accuracy.', 100),
                $this->dimension('missionApplication', $missionPoints, $decisions, $decisions,
                    'Sum of selected decision points / valid decisions in the latest completed attempt per mission. great = 100, good = 65, could_be_better = 30. Decision-weighted, not mission-total based.'),
                $this->dimension('finalChallenge', $quizPercentSum, $validQuizzes, $validQuizzes,
                    'Mean of 100 × score / total from the latest completed attempt per quiz. Each quiz has equal weight. Invalid totals or scores are excluded after selecting the latest attempt.'),
            ],
            'evidence' => [
                'materialsCompleted' => $completedMaterials->count(),
                'practiceJourneysCompleted' => $practiceCompleted,
                'missionsCompleted' => $missions->count(),
                'quizAttemptsCompleted' => $quizAttemptsCompleted,
            ],
        ];
    }

    private function publishedJourney(Builder $query): void
    {
        $query->where('is_published', true)
            ->whereHas('country', fn (Builder $country) => $country->where('is_published', true));
    }

    /** @return array{key: string, score: float|null, evidenceCount: int, numerator: float, denominator: int, method: string} */
    private function dimension(string $key, float $numerator, int $denominator, int $evidenceCount, string $method, int $scale = 1): array
    {
        return [
            'key' => $key,
            'score' => $denominator > 0 ? round($scale * $numerator / $denominator, 1) : null,
            'evidenceCount' => $evidenceCount,
            'numerator' => round($numerator, 6),
            'denominator' => $denominator,
            'method' => $method,
        ];
    }
}
