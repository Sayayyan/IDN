<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\AchievementResource;
use App\Models\Journey;
use App\Models\LessonPractice;
use App\Services\AchievementService;
use App\Services\PracticeService;
use App\Services\ProgressionService;
use App\Services\XpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

/**
 * Practice ("Latihan") stage for a journey.
 *
 * Grading, XP and stage completion are decided by the backend: the client
 * submits the tokens it arranged and never receives the correct order
 * before a graded attempt.
 */
class PracticeController extends Controller
{
    public function __construct(
        private readonly PracticeService $practice,
        private readonly ProgressionService $progression,
        private readonly AchievementService $achievements,
        private readonly XpService $xp,
    ) {}

    /** Practice player payload for a journey (no solution, no explanation). */
    public function show(Request $request, string $slug): JsonResponse
    {
        $journey = Journey::published()->where('slug', $slug)->firstOrFail();
        $user = $request->user();

        return response()->json([
            'data' => $this->practice->forJourney($user, $journey),
        ]);
    }

    /**
     * Grade one arranged answer.
     *
     * Rejected with 403 PREREQUISITE_NOT_COMPLETED when the practice stage is
     * still locked, so learners cannot bypass the material prerequisite by
     * calling the API directly.
     */
    public function submit(Request $request, LessonPractice $practice): JsonResponse
    {
        $practice->loadMissing(['lesson.journey', 'expression', 'options.expression']);

        $lesson = $practice->lesson;
        abort_if($lesson === null || ! $lesson->is_published, 404);

        $journey = $lesson->journey;
        abort_if($journey === null || ! $journey->is_published, 404);
        abort_unless($practice->is_published, 404);
        // An exercise a learner cannot answer is not part of the stage, so it
        // cannot be graded through the API either.
        abort_unless($practice->isPlayable(), 404);

        // The interaction is decided by the authored data, never by the
        // client: a choice exercise takes an option, a word builder takes the
        // arranged tokens. The required key therefore depends on the exercise.
        $choice = $practice->isChoice();

        $validated = $request->validate($choice
            ? ['optionId' => ['required', 'integer', 'min:1']]
            : [
                'tokens' => ['present', 'array', 'max:24'],
                'tokens.*' => ['string', 'max:120'],
            ]);

        $user = $request->user();
        $this->progression->assertStageUnlocked($user, $journey, 'practice');

        $result = $this->practice->grade(
            $user,
            $practice,
            $choice ? [] : $validated['tokens'],
            $choice ? (int) $validated['optionId'] : null,
        );

        $newAchievements = collect();
        if ($result['newlyCompleted']) {
            $newAchievements = collect($this->achievements->evaluate($user));
        }

        $user->refresh();
        $itemProgress = $this->progression->practiceItemProgress($user, $journey);

        return response()->json([
            'data' => [
                ...$result,
                'progress' => $itemProgress,
                'stages' => $this->progression->journeyStages($user, $journey),
                'practiceCompleted' => $this->progression->practiceCompleted($user, $journey),
                'scenarioUnlocked' => $this->progression->stageAccess($user, $journey)['scenario'],
                'xpTotal' => $user->xp_total,
                'level' => $user->level,
                'levelProgress' => $this->xp->levelProgress($user->xp_total),
                'learner' => [
                    'xpTotal' => (int) $user->xp_total,
                    'level' => (int) $user->level,
                    'levelProgress' => $this->xp->levelProgress((int) $user->xp_total),
                ],
                'unlockedAchievements' => AchievementResource::collection($newAchievements),
            ],
        ]);
    }
}
