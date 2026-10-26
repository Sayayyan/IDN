<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\AchievementResource;
use App\Http\Resources\QuizAttemptResource;
use App\Http\Resources\UserJourneyProgressResource;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\Scenario;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use App\Services\AchievementService;
use App\Services\ProgressionService;
use App\Services\ProgressService;
use App\Services\XpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Collection;

class ProgressController extends Controller
{
    public function __construct(
        private readonly ProgressService $progress,
        private readonly AchievementService $achievements,
        private readonly XpService $xp,
        private readonly ProgressionService $progression,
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
            ->whereNotNull('completed_at')
            ->pluck('lesson_id')
            ->all();

        $this->enrichJourneyRows($user, $journeyProgress, $completedLessonIds);

        // Authoritative Culture Path + semantic next action for the UI.
        $activeCountry = $this->progression->activeCountry($user);
        $culturePath = null;
        $nextAction = null;

        if ($activeCountry !== null) {
            $cultureProgress = $this->progression->culturePathProgress($user, $activeCountry);
            $culturePath = [
                'id' => $activeCountry->id,
                'name' => $activeCountry->name,
                'slug' => $activeCountry->slug,
                'flagEmoji' => $activeCountry->flag_emoji,
                'journeysTotal' => $cultureProgress['journeysTotal'],
                'journeysCompleted' => $cultureProgress['journeysCompleted'],
                'percent' => $cultureProgress['percent'],
                'completed' => $cultureProgress['completed'],
            ];

            $nextAction = $this->nextAction($user, $cultureProgress);
        }

        return response()->json([
            'data' => [
                'summary' => $this->progress->summary($user),
                'levelProgress' => $this->xp->levelProgress($user->xp_total),
                'journeys' => UserJourneyProgressResource::collection($journeyProgress),
                'completedLessonIds' => $completedLessonIds,
                'activeCulture' => $culturePath,
                'nextAction' => $nextAction,
            ],
        ]);
    }

    /**
     * Learner-facing progress summary for the Perkembangan Belajar page.
     *
     * Completion is reported separately from quiz scores. Every number comes
     * from the progression engine or the learner's own records; the frontend
     * only presents it.
     */
    public function learningProgress(Request $request): JsonResponse
    {
        $user = $request->user();
        $country = $this->progression->activeCountry($user);

        if ($country === null) {
            return response()->json([
                'data' => [
                    'activeCulture' => null,
                    'journey' => null,
                    'nextAction' => ['type' => 'choose_culture', 'url' => '/explore'],
                ],
            ]);
        }

        $culture = $this->progression->culturePathProgress($user, $country);
        $journey = $culture['currentJourney'];

        $activeCulture = [
            'id' => $country->id,
            'name' => $country->name,
            'slug' => $country->slug,
            'flagEmoji' => $country->flag_emoji,
            'journeysTotal' => $culture['journeysTotal'],
            'journeysCompleted' => $culture['journeysCompleted'],
            'percent' => $culture['percent'],
            'completed' => $culture['completed'],
        ];

        if ($journey === null) {
            return response()->json([
                'data' => [
                    'activeCulture' => $activeCulture,
                    'journey' => null,
                    'nextAction' => ['type' => 'choose_next_culture', 'url' => '/explore'],
                ],
            ]);
        }

        $journey->loadMissing('country');
        $materials = $this->progression->materialProgress($user, $journey);
        $practice = $this->progression->practiceItemProgress($user, $journey);
        $stages = $this->progression->journeyStages($user, $journey);
        $access = $this->progression->stageAccess($user, $journey);

        $publishedLessonIds = $journey->lessons()->published()->pluck('id');
        $completedLessonIds = UserLessonProgress::where('user_id', $user->id)
            ->whereIn('lesson_id', $publishedLessonIds)
            ->whereNotNull('completed_at')
            ->pluck('lesson_id')
            ->all();
        $materialsTotal = $publishedLessonIds->count();
        $materialsCompleted = count($completedLessonIds);

        $scenario = $this->scenarioProgress($user, $journey);
        $quiz = $this->quizProgress($user, $journey);

        return response()->json([
            'data' => [
                'activeCulture' => $activeCulture,
                'journey' => [
                    'id' => $journey->id,
                    'slug' => $journey->slug,
                    'title' => $journey->title,
                    'countryName' => $journey->country?->name,
                    'countrySlug' => $journey->country?->slug,
                    'flagEmoji' => $journey->country?->flag_emoji,
                    'currentStage' => $stages['current'],
                    'materials' => [
                        'completed' => $materialsCompleted,
                        'total' => $materialsTotal,
                        'requiredCompleted' => $materials['requiredCompleted'],
                        'requiredTotal' => $materials['requiredTotal'],
                        'percent' => $materialsTotal > 0
                            ? (int) floor(($materialsCompleted / $materialsTotal) * 100)
                            : 0,
                        'status' => $this->completionStatus(
                            $materials['requiredTotal'] > 0 && $materials['allRequiredCompleted'],
                            true,
                            $materialsCompleted,
                        ),
                    ],
                    'practice' => [
                        'completed' => $practice['completed'],
                        'total' => $practice['total'],
                        'percent' => $practice['percent'],
                        'status' => $this->completionStatus(
                            $this->progression->practiceCompleted($user, $journey),
                            $access['practice'],
                            $practice['completed'],
                        ),
                    ],
                    'scenario' => $scenario,
                    'quiz' => $quiz,
                ],
                'nextAction' => $this->nextAction($user, $culture),
            ],
        ]);
    }

    /** @return array{completed:int, total:int, status:string} */
    private function scenarioProgress(User $user, Journey $journey): array
    {
        $scenarios = $journey->scenarios()
            ->where('is_published', true)
            ->withCount('situations')
            ->get();
        $scenarioIds = $scenarios->pluck('id');
        $total = (int) $scenarios->sum('situations_count');

        $attempt = UserScenarioAttempt::where('user_id', $user->id)
            ->whereIn('scenario_id', $scenarioIds)
            ->orderByDesc('started_at')
            ->orderByDesc('id')
            ->first();

        $completed = 0;
        if ($attempt !== null) {
            $completed = $attempt->is_completed
                ? $total
                : $attempt->choices()->distinct()->count('situation_id');
        }

        $done = $this->progression->scenarioCompleted($user, $journey);
        $access = $this->progression->stageAccess($user, $journey);

        return [
            'completed' => $done ? $total : $completed,
            'total' => $total,
            'status' => $this->completionStatus($done, $access['scenario'], $completed),
        ];
    }

    /**
     * @return array{
     *     score:int|null, total:int|null, bestScore:int|null, bestTotal:int|null,
     *     passed:bool, attempts:int, passThreshold:int, status:string
     * }
     */
    private function quizProgress(User $user, Journey $journey): array
    {
        $quizzes = $journey->quizzes()->where('is_published', true)->get();
        $quizIds = $quizzes->pluck('id');
        $passThreshold = (int) ($quizzes->first()?->pass_threshold ?? 70);

        $attempts = QuizAttempt::where('user_id', $user->id)
            ->whereIn('quiz_id', $quizIds)
            ->whereNotNull('completed_at')
            ->orderByDesc('completed_at')
            ->orderByDesc('id')
            ->get();

        $latest = $attempts->first();
        $best = $attempts
            ->sortByDesc(fn (QuizAttempt $attempt): float => $attempt->total > 0
                ? $attempt->score / $attempt->total
                : 0)
            ->first();

        $passed = $this->progression->quizPassed($user, $journey);
        $access = $this->progression->stageAccess($user, $journey);

        return [
            'score' => $latest?->score,
            'total' => $latest?->total,
            'bestScore' => $best?->score,
            'bestTotal' => $best?->total,
            'passed' => $passed,
            'attempts' => $attempts->count(),
            'passThreshold' => $passThreshold,
            'status' => $passed
                ? 'done'
                : (! $access['quiz'] ? 'locked' : ($latest === null ? 'not_started' : 'failed')),
        ];
    }

    private function completionStatus(bool $done, bool $unlocked, int $completed): string
    {
        if ($done) {
            return 'done';
        }

        if (! $unlocked) {
            return 'locked';
        }

        return $completed > 0 ? 'in_progress' : 'not_started';
    }

    /**
     * Semantic next action derived from the stage engine: the first stage of
     * the current journey that is not yet done. Lets the dashboard, My
     * Learning, and journey pages share one authoritative "continue" target.
     */
    private function nextAction(User $user, array $cultureProgress): ?array
    {
        $journey = $cultureProgress['currentJourney'] ?? null;
        if ($journey === null) {
            return $cultureProgress['completed'] ? [
                'type' => 'choose_next_culture',
                'url' => '/explore',
            ] : null;
        }

        $stages = $this->progression->journeyStages($user, $journey);

        return match ($stages['current']) {
            'materials' => ['type' => 'learning_material', 'journeySlug' => $journey->slug, 'url' => "/journeys/{$journey->slug}/materials"],
            'practice' => ['type' => 'practice', 'journeySlug' => $journey->slug, 'url' => "/journeys/{$journey->slug}/practice"],
            'scenario' => ['type' => 'scenario', 'journeySlug' => $journey->slug, 'url' => "/journeys/{$journey->slug}"],
            'quiz' => ['type' => 'quiz', 'journeySlug' => $journey->slug, 'url' => "/journeys/{$journey->slug}/quiz"],
            default => ['type' => 'choose_next_culture', 'url' => '/explore'],
        };
    }

    /** Mark a lesson complete. Idempotent — repeating the call is safe. */
    public function completeLesson(Request $request, Lesson $lesson): JsonResponse
    {
        $result = $this->progress->completeLesson($request->user(), $lesson);

        $newAchievements = $this->achievements->evaluate($request->user());
        $request->user()->refresh();

        // Keep the returned row as complete as the index payload (required
        // material counts and the authoritative materials gate).
        $completedIds = UserLessonProgress::where('user_id', $request->user()->id)
            ->whereNotNull('completed_at')
            ->pluck('lesson_id')
            ->all();
        $this->enrichJourneyRows($request->user(), collect([$result['journey']]), $completedIds);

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
        $journey = Journey::published()->findOrFail($journey->id);
        $user = $request->user();

        $progress = UserJourneyProgress::where('user_id', $user->id)
            ->where('journey_id', $journey->id)
            ->first();

        $completedLessonIds = UserLessonProgress::where('user_id', $user->id)
            ->whereNotNull('completed_at')
            ->whereIn('lesson_id', $journey->lessons()->pluck('id'))
            ->pluck('lesson_id')
            ->all();

        if ($progress) {
            $this->enrichJourneyRows($user, collect([$progress]), $completedLessonIds);
        }

        return response()->json([
            'data' => [
                'journeyId' => $journey->id,
                'status' => $progress?->status ?? UserJourneyProgress::STATUS_NOT_STARTED,
                'progress' => $progress ? (new UserJourneyProgressResource($progress))->toArray($request) : null,
                'completedLessonIds' => $completedLessonIds,
                'stages' => $this->progression->journeyStages($user, $journey),
                'practiceCompleted' => $this->progression->practiceCompleted($user, $journey),
            ],
        ]);
    }

    /**
     * Stop a journey without resetting its progress.
     *
     * The journey disappears from the dashboard's active card but remains in
     * My Learning and can be resumed later. Stopping a journey in the active
     * culture also frees the learner to choose another culture.
     */
    public function stopJourney(Request $request, Journey $journey): JsonResponse
    {
        return response()->json([
            'data' => $this->progression->stopJourney($request->user(), $journey),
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
     * never has to infer progress from score dimensions: published lesson
     * counts, the required-material gate, scenario completion, and quiz
     * passes.
     *
     * @param  Collection<int, UserJourneyProgress>  $rows
     * @param  array<int>  $completedLessonIds
     */
    private function enrichJourneyRows($user, $rows, array $completedLessonIds): void
    {
        $journeyIds = $rows->pluck('journey_id')->all();
        if ($journeyIds === []) {
            return;
        }

        $lessonTotals = Lesson::whereIn('journey_id', $journeyIds)
            ->where('is_published', true)
            ->selectRaw('journey_id, count(*) as total')
            ->groupBy('journey_id')
            ->pluck('total', 'journey_id');
        $lessonIdsByJourney = Lesson::whereIn('journey_id', $journeyIds)
            ->where('is_published', true)
            ->pluck('journey_id', 'id');

        // The materials stage is gated by required materials only; optional
        // context materials must not hold it open or closed.
        $requiredTotals = Lesson::whereIn('journey_id', $journeyIds)
            ->where('is_published', true)
            ->where('is_required', true)
            ->selectRaw('journey_id, count(*) as total')
            ->groupBy('journey_id')
            ->pluck('total', 'journey_id');
        $requiredIdsByJourney = Lesson::whereIn('journey_id', $journeyIds)
            ->where('is_published', true)
            ->where('is_required', true)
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
        $publishedQuizById = Quiz::whereIn('id', array_keys($quizJourneyById))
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
            $journeyRequiredIds = [];
            foreach ($requiredIdsByJourney as $lessonId => $journeyId) {
                if ($journeyId === $row->journey_id) {
                    $journeyRequiredIds[] = $lessonId;
                }
            }

            $row->total_lessons = (int) ($lessonTotals[$row->journey_id] ?? 0);
            $row->completed_lessons = count(array_filter(
                $journeyLessonIds,
                fn ($id) => isset($completedSet[$id])
            ));
            $row->required_lessons = (int) ($requiredTotals[$row->journey_id] ?? 0);
            $row->required_completed = count(array_filter(
                $journeyRequiredIds,
                fn ($id) => isset($completedSet[$id])
            ));
            $row->materials_completed = $row->required_lessons > 0
                && $row->required_completed >= $row->required_lessons;

            $journeyScenarioIds = [];
            foreach ($scenarioIdsByJourney as $scenarioId => $journeyId) {
                if ($journeyId === $row->journey_id) {
                    $journeyScenarioIds[] = $scenarioId;
                }
            }
            $row->scenario_completed = array_intersect($journeyScenarioIds, $completedScenarioIds) !== [];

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
