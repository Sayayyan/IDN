<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\AchievementResource;
use App\Http\Resources\LessonResource;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\UserLessonProgress;
use App\Services\AchievementService;
use App\Services\ProgressionService;
use App\Services\XpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

/**
 * Bahan Belajar: reading-material endpoints for a journey.
 *
 * Reading a material records "started" only; completion happens explicitly
 * via POST /materials/{lesson}/complete. Later stages (practice, scenario,
 * quiz) remain locked until all required materials are completed — enforced
 * here, server-side.
 */
class LearningMaterialController extends Controller
{
    public function __construct(
        private readonly ProgressionService $progression,
        private readonly AchievementService $achievements,
        private readonly XpService $xp,
    ) {}

    /** Material index for a journey with the user's completion state. */
    public function index(Request $request, string $slug): JsonResponse
    {
        $journey = Journey::where('slug', $slug)->published()->firstOrFail();
        $materials = $journey->lessons()->published()->ordered()->get();
        $user = $request->user();

        $progressRows = UserLessonProgress::where('user_id', $user->id)
            ->whereIn('lesson_id', $materials->pluck('id'))
            ->get()
            ->keyBy('lesson_id');

        $items = $materials->map(function (Lesson $material) use ($progressRows) {
            $row = $progressRows->get($material->id);

            return [
                'id' => $material->id,
                'slug' => $material->slug,
                'title' => $material->title,
                'summary' => $material->summary,
                'topic' => $material->topic,
                'estimatedMinutes' => $material->estimated_minutes,
                'order' => $material->order,
                'isRequired' => $material->is_required,
                'status' => $row?->completed_at !== null
                    ? 'completed'
                    : ($row !== null ? 'in_progress' : 'not_started'),
            ];
        })->values();

        $materialProgress = $this->progression->materialProgress($user, $journey);

        return response()->json([
            'data' => [
                'journey' => [
                    'id' => $journey->id,
                    'slug' => $journey->slug,
                    'title' => $journey->title,
                    'country' => [
                        'name' => $journey->country->name,
                        'slug' => $journey->country->slug,
                        'flagEmoji' => $journey->country->flag_emoji,
                    ],
                ],
                'materials' => $items,
                'progress' => [
                    'requiredMaterialsTotal' => $materialProgress['requiredTotal'],
                    'requiredMaterialsCompleted' => $materialProgress['requiredCompleted'],
                    'materialProgressPercent' => $materialProgress['percent'],
                    'materialsCompleted' => $materialProgress['completedTotal'],
                    'materialsRemaining' => max(0, $materialProgress['requiredTotal'] - $materialProgress['requiredCompleted']),
                    'allRequiredMaterialsCompleted' => $materialProgress['allRequiredCompleted'],
                ],
            ],
        ]);
    }

    /** Single material with sections; records started_at on first open. */
    public function show(Request $request, string $slug, string $material): JsonResponse
    {
        $journey = Journey::where('slug', $slug)->published()->firstOrFail();
        $lesson = $journey->lessons()->published()
            ->where(function ($q) use ($material) {
                $q->where('slug', $material)->orWhere('id', $material);
            })
            ->with([
                'sections',
                'expressions' => fn ($query) => $query->where('is_published', true),
                'cultureInsights',
            ])
            ->firstOrFail();

        $user = $request->user();
        $row = UserLessonProgress::firstOrCreate(
            ['user_id' => $user->id, 'lesson_id' => $lesson->id],
            ['started_at' => now()],
        );

        $this->progression->touchJourney($user, $journey->id);

        $materialProgress = $this->progression->materialProgress($user, $journey);

        return response()->json([
            'data' => [
                'material' => (new LessonResource($lesson))->toArray($request),
                'status' => $row->completed_at !== null
                    ? 'completed'
                    : ($row->started_at !== null ? 'in_progress' : 'not_started'),
                'progress' => [
                    'requiredMaterialsTotal' => $materialProgress['requiredTotal'],
                    'requiredMaterialsCompleted' => $materialProgress['requiredCompleted'],
                    'materialProgressPercent' => $materialProgress['percent'],
                    'allRequiredMaterialsCompleted' => $materialProgress['allRequiredCompleted'],
                ],
            ],
        ]);
    }

    /** Record that the user opened a material (never auto-completes). */
    public function start(Request $request, Lesson $lesson): JsonResponse
    {
        $lesson = Lesson::published()->findOrFail($lesson->id);

        UserLessonProgress::firstOrCreate(
            ['user_id' => $request->user()->id, 'lesson_id' => $lesson->id],
            ['started_at' => now()],
        );

        return response()->json(['data' => ['started' => true]]);
    }

    /** Explicit completion ("Tandai Selesai"). Idempotent. */
    public function complete(Request $request, Lesson $lesson): JsonResponse
    {
        $lesson = Lesson::published()->findOrFail($lesson->id);

        $user = $request->user();

        $result = $this->progression->completeLesson($user, $lesson);
        $newAchievements = $this->achievements->evaluate($user);
        $user->refresh();

        $journey = $lesson->journey;
        $materialProgress = $this->progression->materialProgress($user, $journey);

        return response()->json([
            'data' => [
                'lessonId' => $result['lessonId'],
                'alreadyCompleted' => $result['alreadyCompleted'],
                'xpAwarded' => $result['xpAwarded'],
                'xpTotal' => $user->xp_total,
                'level' => $user->level,
                'progress' => [
                    'requiredMaterialsTotal' => $materialProgress['requiredTotal'],
                    'requiredMaterialsCompleted' => $materialProgress['requiredCompleted'],
                    'materialProgressPercent' => $materialProgress['percent'],
                    'allRequiredMaterialsCompleted' => $materialProgress['allRequiredCompleted'],
                ],
                'practiceUnlocked' => $materialProgress['allRequiredCompleted'],
                'unlockedAchievements' => AchievementResource::collection($newAchievements),
            ],
        ]);
    }

    /** Practice (Word Builder) stage completion. Idempotent; XP once. */
    public function completePractice(Request $request, Journey $journey): JsonResponse
    {
        $journey = Journey::published()->findOrFail($journey->id);

        // Server-side gate: practice requires all required materials first.
        $this->progression->assertStageUnlocked($request->user(), $journey, 'practice');

        $result = $this->progression->completePractice($request->user(), $journey);
        $request->user()->refresh();

        return response()->json([
            'data' => [
                'journeyId' => $journey->id,
                'practiceCompleted' => true,
                'alreadyCompleted' => $result['alreadyCompleted'],
                'xpTotal' => $request->user()->xp_total,
                'level' => $request->user()->level,
                'scenarioUnlocked' => true,
            ],
        ]);
    }
}
