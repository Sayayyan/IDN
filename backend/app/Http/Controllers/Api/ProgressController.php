<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\AchievementResource;
use App\Http\Resources\QuizAttemptResource;
use App\Http\Resources\UserJourneyProgressResource;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\QuizAttempt;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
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
            ->get();

        $completedLessonIds = UserLessonProgress::where('user_id', $user->id)
            ->pluck('lesson_id')
            ->all();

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
}
