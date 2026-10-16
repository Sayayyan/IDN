<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\AchievementResource;
use App\Http\Resources\QuizAttemptResource;
use App\Http\Resources\UserJourneyProgressResource;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\QuizAttempt;
use App\Models\Scenario;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use App\Services\AchievementService;
use App\Services\ProgressService;
use App\Services\XpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class ProgressController extends Controller
{
    public function __construct(
        private readonly ProgressService $progress,
        private readonly AchievementService $achievements,
        private readonly XpService $xp,
    ) {}

    /** Aggregated progress for the dashboard and Cultural Progress pages. */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->xp->syncUserAggregate($user);
        $user->refresh();

        $journeyProgress = UserJourneyProgress::where('user_id', $user->id)
            ->with('journey.country')
            ->orderByDesc('updated_at')
            ->get();

        $completedLessonIds = UserLessonProgress::where('user_id', $user->id)
            ->pluck('lesson_id')
            ->all();

        $this->enrichJourneyRows($user, $journeyProgress, $completedLessonIds);

        return response()->json([
            'data' => [
                'summary' => $this->progress->summary($user),
                'levelProgress' => $this->xp->levelProgress($user->xp_total),
                'journeys' => UserJourneyProgressResource::collection($journeyProgress),
                'completedLessonIds' => $completedLessonIds,
            ],
        ]);
    }

    /** Mark a lesson complete. Idempotent — repeating the call is safe. */
    public function completeLesson(Request $request, Lesson $lesson): JsonResponse
    {
        $result = $this->progress->completeLesson($request->user(), $lesson);

        $newAchievements = $this->achievements->evaluate($request->user());
        $request->user()->refresh();

        return response()->json([
            'data' => [
                'lessonId' => $result['lessonId'],
                'alreadyCompleted' => $result['alreadyCompleted'],
                'xpAwarded' => $result['xpAwarded'],
                'journey' => (new UserJourneyProgressResource($result['journey']))->toArray($request),
                'xpTotal' => $request->user()->xp_total,
                'level' => $request->user()->level,
                'levelProgress' => $this->xp->levelProgress($request->user()->xp_total),
                'unlockedAchievements' => AchievementResource::collection($newAchievements),
            ],
        ]);
    }

    /** Journey-level detail including per-lesson completion. */
    public function journey(Request $request, Journey $journey): JsonResponse
    {
        $user = $request->user();

        $progress = UserJourneyProgress::where('user_id', $user->id)
            ->where('journey_id', $journey->id)
            ->first();

        $completedLessonIds = UserLessonProgress::where('user_id', $user->id)
            ->whereIn('lesson_id', $journey->lessons()->pluck('id'))
            ->pluck('lesson_id')
            ->all();

        return response()->json([
            'data' => [
                'journeyId' => $journey->id,
                'status' => $progress?->status ?? UserJourneyProgress::STATUS_NOT_STARTED,
                'progress' => $progress ? (new UserJourneyProgressResource($progress))->toArray($request) : null,
                'completedLessonIds' => $completedLessonIds,
            ],
        ]);
    }

    /** Recent quiz attempts for the signed-in learner. */
    public function quizAttempts(Request $request): JsonResponse
    {
        $attempts = QuizAttempt::where('user_id', $request->user()->id)
            ->whereNotNull('completed_at')
            ->latest('completed_at')
            ->limit(20)
            ->get();

        return response()->json([
            'data' => QuizAttemptResource::collection($attempts),
        ]);
    }

    /**
     * Attach real completion signals to journey progress rows so the client
     * never has to infer progress from score dimensions:
     * lesson counts, scenario completion, and quiz passes.
     *
     * @param  \Illuminate\Support\Collection<int, UserJourneyProgress>  $rows
     * @param  array<int>  $completedLessonIds
     */
    private function enrichJourneyRows($user, $rows, array $completedLessonIds): void
    {
        $journeyIds = $rows->pluck('journey_id')->all();
        if ($journeyIds === []) {
            return;
        }

        $lessonTotals = Lesson::whereIn('journey_id', $journeyIds)
            ->selectRaw('journey_id, count(*) as total')
            ->groupBy('journey_id')
            ->pluck('total', 'journey_id');
        $lessonIdsByJourney = Lesson::whereIn('journey_id', $journeyIds)
            ->pluck('journey_id', 'id');

        $completedSet = array_flip($completedLessonIds);

        $scenarioIdsByJourney = Scenario::whereIn('journey_id', $journeyIds)
            ->where('is_published', true)
            ->pluck('journey_id', 'id');
        $completedScenarioIds = UserScenarioAttempt::where('user_id', $user->id)
            ->whereIn('scenario_id', $scenarioIdsByJourney->keys()->all())
            ->where('is_completed', true)
            ->distinct()
            ->pluck('scenario_id')
            ->all();

        $quizJourneyById = [];
        foreach (Journey::whereIn('id', $journeyIds)->with('quizzes:id,journey_id')->get() as $journey) {
            foreach ($journey->quizzes as $quiz) {
                $quizJourneyById[$quiz->id] = $journey->id;
            }
        }
        $publishedQuizById = \App\Models\Quiz::whereIn('id', array_keys($quizJourneyById))
            ->where('is_published', true)
            ->pluck('id')
            ->all();
        $passedQuizIds = QuizAttempt::where('user_id', $user->id)
            ->whereIn('quiz_id', $publishedQuizById)
            ->where('is_passed', true)
            ->whereNotNull('completed_at')
            ->distinct()
            ->pluck('quiz_id')
            ->all();

        foreach ($rows as $row) {
            $journeyLessonIds = [];
            foreach ($lessonIdsByJourney as $lessonId => $journeyId) {
                if ($journeyId === $row->journey_id) {
                    $journeyLessonIds[] = $lessonId;
                }
            }
            $row->total_lessons = (int) ($lessonTotals[$row->journey_id] ?? 0);
            $row->completed_lessons = count(array_filter(
                $journeyLessonIds,
                fn ($id) => isset($completedSet[$id])
            ));

            $journeyScenarioIds = [];
            foreach ($scenarioIdsByJourney as $scenarioId => $journeyId) {
                if ($journeyId === $row->journey_id) {
                    $journeyScenarioIds[] = $scenarioId;
                }
            }
            $row->scenario_completed = $journeyScenarioIds !== []
                && count(array_intersect($journeyScenarioIds, $completedScenarioIds)) === count($journeyScenarioIds);

            $journeyQuizIds = [];
            foreach ($quizJourneyById as $quizId => $journeyId) {
                if ($journeyId === $row->journey_id && in_array($quizId, $publishedQuizById, true)) {
                    $journeyQuizIds[] = $quizId;
                }
            }
            $row->quiz_passed = $journeyQuizIds !== []
                && count(array_intersect($journeyQuizIds, $passedQuizIds)) === count($journeyQuizIds);
        }
    }
}
