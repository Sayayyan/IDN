<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Quiz\SubmitQuizRequest;
use App\Http\Resources\AchievementResource;
use App\Http\Resources\QuizAttemptResource;
use App\Http\Resources\QuizResource;
use App\Models\Journey;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Services\AchievementService;
use App\Services\ProgressionService;
use App\Services\QuizService;
use App\Services\XpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class QuizController extends Controller
{
    public function __construct(
        private readonly QuizService $quizzes,
        private readonly AchievementService $achievements,
        private readonly XpService $xp,
        private readonly ProgressionService $progression,
    ) {}

    /** The published quiz attached to a journey, if any. */
    public function forJourney(Request $request, string $slug): JsonResponse
    {
        $journey = Journey::where('slug', $slug)->published()->firstOrFail();

        $quiz = Quiz::where('journey_id', $journey->id)
            ->published()
            ->with(['questions.options'])
            ->first();

        if (! $quiz) {
            return response()->json(['data' => null]);
        }

        return response()->json([
            'data' => (new QuizResource($quiz))->toArray($request),
        ]);
    }

    public function show(Request $request, Quiz $quiz): JsonResponse
    {
        $quiz = Quiz::published()->findOrFail($quiz->id);

        $quiz->load(['questions.options']);

        return response()->json([
            'data' => (new QuizResource($quiz))->toArray($request),
        ]);
    }

    public function startAttempt(Request $request, Quiz $quiz): JsonResponse
    {
        $quiz = Quiz::published()->findOrFail($quiz->id);

        // Server-side prerequisite gate: quiz requires materials + practice + scenario.
        $quiz->load('journey');
        if ($quiz->journey) {
            $this->progression->assertStageUnlocked($request->user(), $quiz->journey, 'quiz');
        }

        $quiz->load('questions.options');
        abort_if($quiz->questions->isEmpty(), 422, 'This quiz has no questions yet.');

        $attempt = $this->quizzes->startAttempt($request->user(), $quiz);

        return response()->json([
            'data' => [
                'attemptId' => $attempt->id,
                'quiz' => (new QuizResource($quiz))->toArray($request),
            ],
        ], 201);
    }

    public function submit(SubmitQuizRequest $request, QuizAttempt $attempt): JsonResponse
    {
        $result = $this->quizzes->submit(
            $request->user(),
            $attempt,
            $request->validated('answers'),
        );

        $unlocked = $this->achievements->evaluate($request->user());
        $request->user()->refresh();

        return response()->json([
            'data' => [
                'attempt' => (new QuizAttemptResource($result['attempt']))->toArray($request),
                'correct' => $result['correct'],
                'total' => $result['total'],
                'percent' => $result['percent'],
                'passed' => $result['passed'],
                'xpAwarded' => $result['xpAwarded'],
                'review' => $result['review'],
                'xpTotal' => $request->user()->xp_total,
                'level' => $request->user()->level,
                'levelProgress' => $this->xp->levelProgress($request->user()->xp_total),
                'unlockedAchievements' => AchievementResource::collection($unlocked),
            ],
        ]);
    }
}
