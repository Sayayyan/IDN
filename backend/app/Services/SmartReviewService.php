<?php

namespace App\Services;

use App\Models\Journey;
use App\Models\QuizAttempt;
use App\Models\ScenarioChoice;
use App\Models\User;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class SmartReviewService
{
    private const LIMIT = 12;

    /** @return array{items: array<int, array{key: string, title: string, reason: string, weakCount: int, url: string, journeyTitle: string, countryName: string}>, total: int} */
    public function forUser(User $user): array
    {
        $items = [...$this->quizItems($user), ...$this->missionItems($user)];

        if ($items === []) {
            return $this->unfinishedMaterials($user);
        }

        usort($items, fn (array $a, array $b): int => ($b['weakCount'] <=> $a['weakCount'])
            ?: strcmp($b['_completedAt'], $a['_completedAt'])
            ?: strcmp($a['key'], $b['key']));

        $total = count($items);
        $items = array_slice($items, 0, self::LIMIT);
        foreach ($items as &$item) {
            unset($item['_completedAt']);
        }

        return ['items' => $items, 'total' => $total];
    }

    private function publishedJourney(Builder $query): void
    {
        $query->where('is_published', true)
            ->whereHas('country', fn (Builder $country) => $country->where('is_published', true));
    }

    /** @return array<int, array<string, mixed>> */
    private function quizItems(User $user): array
    {
        $attempts = QuizAttempt::query()
            ->select(['id', 'quiz_id', 'completed_at'])
            ->where('user_id', $user->id)
            ->whereNotNull('completed_at')
            ->where('id', DB::table('quiz_attempts as latest')
                ->select('latest.id')
                ->where('latest.user_id', $user->id)
                ->whereColumn('latest.quiz_id', 'quiz_attempts.quiz_id')
                ->whereNotNull('latest.completed_at')
                ->orderByDesc('latest.completed_at')->orderByDesc('latest.id')->limit(1))
            ->whereHas('quiz', fn (Builder $quiz) => $quiz->where('is_published', true)
                ->whereHas('journey', fn (Builder $journey) => $this->publishedJourney($journey)))
            ->with('quiz.journey.country')
            ->withCount(['answers as weak_count' => fn (Builder $answers) => $answers
                ->where('is_correct', false)
                ->whereNotNull('option_id')
                ->whereHas('question', fn (Builder $question) => $question
                    ->whereColumn('quiz_questions.quiz_id', 'quiz_attempts.quiz_id'))])
            ->get();

        $items = [];
        foreach ($attempts as $attempt) {
            if ((int) $attempt->weak_count === 0) {
                continue;
            }

            $journey = $attempt->quiz->journey;
            $items[] = [
                'key' => 'quiz:'.$attempt->quiz_id,
                'title' => $attempt->quiz->title,
                'reason' => 'quiz_mistakes',
                'weakCount' => (int) $attempt->weak_count,
                'url' => $this->materialsUrl($journey),
                'journeyTitle' => $journey->title,
                'countryName' => $journey->country->name,
                '_completedAt' => $attempt->completed_at->format('Y-m-d H:i:s.u'),
            ];
        }

        return $items;
    }

    /** @return array<int, array<string, mixed>> */
    private function missionItems(User $user): array
    {
        $attempts = UserScenarioAttempt::query()
            ->select(['id', 'scenario_id', 'completed_at'])
            ->where('user_id', $user->id)
            ->where('is_completed', true)
            ->whereNotNull('completed_at')
            ->where('id', DB::table('user_scenario_attempts as latest')
                ->select('latest.id')
                ->where('latest.user_id', $user->id)
                ->whereColumn('latest.scenario_id', 'user_scenario_attempts.scenario_id')
                ->where('latest.is_completed', true)
                ->whereNotNull('latest.completed_at')
                ->orderByDesc('latest.completed_at')->orderByDesc('latest.id')->limit(1))
            ->whereHas('scenario', fn (Builder $scenario) => $scenario->where('is_published', true)
                ->whereHas('journey', fn (Builder $journey) => $this->publishedJourney($journey)))
            ->with([
                'scenario.journey.country',
                'choices' => fn (HasMany $choices) => $choices->whereHas('choice', fn (Builder $choice) => $choice
                    ->where('feedback_category', ScenarioChoice::CATEGORY_COULD_BE_BETTER)),
                'choices.choice.relatedLesson:id,journey_id,title,slug,is_published',
                'choices.choice.situation',
            ])
            ->get();

        $items = [];
        foreach ($attempts as $attempt) {
            $journey = $attempt->scenario->journey;
            foreach ($attempt->choices as $log) {
                $choice = $log->choice;
                if (! $choice || ! $choice->situation
                    || $choice->situation->scenario_id !== $attempt->scenario_id
                    || $log->situation_id !== $choice->situation_id) {
                    continue;
                }

                $choice->situation->setRelation('scenario', $attempt->scenario);
                $material = $choice->relatedMaterial();
                if ($material && ! $choice->relatedLesson->slug) {
                    $material['url'] = $this->materialsUrl($journey).'/'.$choice->relatedLesson->id;
                }
                $key = 'mission:'.$attempt->scenario_id.($material ? ':lesson:'.$choice->related_lesson_id : ':materials');
                if (isset($items[$key])) {
                    $items[$key]['weakCount']++;

                    continue;
                }

                $items[$key] = [
                    'key' => $key,
                    'title' => $material['title'] ?? $attempt->scenario->title,
                    'reason' => 'mission_feedback',
                    'weakCount' => 1,
                    'url' => $material['url'] ?? $this->materialsUrl($journey),
                    'journeyTitle' => $journey->title,
                    'countryName' => $journey->country->name,
                    '_completedAt' => $attempt->completed_at->format('Y-m-d H:i:s.u'),
                ];
            }
        }

        return array_values($items);
    }

    /** @return array{items: array<int, array<string, mixed>>, total: int} */
    private function unfinishedMaterials(User $user): array
    {
        $query = UserLessonProgress::query()
            ->where('user_id', $user->id)
            ->whereNotNull('started_at')
            ->whereNull('completed_at')
            ->whereHas('lesson', fn (Builder $lesson) => $lesson->where('is_published', true)
                ->whereHas('journey', fn (Builder $journey) => $this->publishedJourney($journey)));
        $total = (clone $query)->count();
        $rows = $query->with(['lesson:id,journey_id,title,slug', 'lesson.journey.country'])
            ->orderByDesc('started_at')->orderBy('id')->limit(self::LIMIT)->get();
        $items = [];
        foreach ($rows as $row) {
            $lesson = $row->lesson;
            $journey = $lesson->journey;
            $items[] = [
                'key' => 'material:'.$lesson->id,
                'title' => $lesson->title,
                'reason' => 'unfinished_material',
                'weakCount' => 0,
                'url' => $this->materialsUrl($journey).'/'.rawurlencode($lesson->slug ?: (string) $lesson->id),
                'journeyTitle' => $journey->title,
                'countryName' => $journey->country->name,
            ];
        }

        return ['items' => $items, 'total' => $total];
    }

    private function materialsUrl(Journey $journey): string
    {
        return '/journeys/'.rawurlencode($journey->slug).'/materials';
    }
}
