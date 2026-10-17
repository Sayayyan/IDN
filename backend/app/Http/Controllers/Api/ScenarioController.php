<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Scenario\ChoiceRequest;
use App\Http\Resources\AchievementResource;
use App\Http\Resources\ScenarioChoiceResource;
use App\Http\Resources\ScenarioResource;
use App\Http\Resources\ScenarioSituationResource;
use App\Models\Scenario;
use App\Models\ScenarioChoice;
use App\Models\UserScenarioAttempt;
use App\Models\UserScenarioChoice;
use App\Services\AchievementService;
use App\Services\ProgressionService;
use App\Services\XpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class ScenarioController extends Controller
{
    /** XP granted the first time a scenario is completed. */
    private const SCENARIO_XP = 80;

    public function __construct(
        private readonly XpService $xp,
        private readonly AchievementService $achievements,
        private readonly ProgressionService $progression,
    ) {}

    public function show(Request $request, Scenario $scenario): JsonResponse
    {
        abort_unless($scenario->is_published, 404);

        $scenario->load(['situations.choices', 'journey:id,slug']);

        return response()->json([
            'data' => (new ScenarioResource($scenario))->toArray($request),
        ]);
    }

    public function startAttempt(Request $request, Scenario $scenario): JsonResponse
    {
        abort_unless($scenario->is_published, 404);

        // Server-side prerequisite gate: scenario requires materials + practice.
        if ($scenario->journey) {
            $this->progression->assertStageUnlocked($request->user(), $scenario->journey, 'scenario');
        }

        $attempt = UserScenarioAttempt::create([
            'user_id' => $request->user()->id,
            'scenario_id' => $scenario->id,
        ]);

        $entry = $scenario->entrySituationOrNull();

        if (! $entry) {
            return response()->json([
                'message' => 'This scenario has no entry situation configured.',
            ], 422);
        }

        return response()->json([
            'data' => [
                'attemptId' => $attempt->id,
                'situation' => (new ScenarioSituationResource($entry->load('choices')))->toArray($request),
            ],
        ], 201);
    }

    public function submitChoice(ChoiceRequest $request, UserScenarioAttempt $attempt): JsonResponse
    {
        if ($attempt->is_completed) {
            return response()->json([
                'message' => 'This attempt is already completed.',
            ], 422);
        }

        if ($attempt->user_id !== $request->user()->id) {
            abort(403);
        }

        $choice = ScenarioChoice::with(['nextSituation.choices'])->findOrFail($request->choice_id);

        $currentSituationId = $this->currentSituationId($attempt);
        if ($choice->situation_id !== $currentSituationId) {
            return response()->json([
                'message' => 'This choice does not belong to the current situation.',
            ], 422);
        }

        UserScenarioChoice::create([
            'attempt_id' => $attempt->id,
            'situation_id' => $choice->situation_id,
            'choice_id' => $choice->id,
        ]);

        $attempt->communication_score += max(0, $choice->communication_impact);
        $attempt->respect_score += max(0, $choice->respect_impact);
        $attempt->adaptability_score += max(0, $choice->adaptability_impact);
        $attempt->cultural_knowledge_score += max(0, $choice->cultural_knowledge_impact);
        $attempt->save();

        $isLast = is_null($choice->next_situation_id);

        if ($isLast) {
            $attempt->update([
                'is_completed' => true,
                'completed_at' => now(),
            ]);
        }

        $response = [
            'choice' => (new ScenarioChoiceResource($choice))->toArray($request),
            'isLast' => $isLast,
        ];

        if (! $isLast) {
            $response['nextSituation'] = (new ScenarioSituationResource($choice->nextSituation))->toArray($request);
        } else {
            $response = array_merge($response, $this->completionPayload($request, $attempt));
        }

        return response()->json(['data' => $response]);
    }

    public function completeAttempt(Request $request, UserScenarioAttempt $attempt): JsonResponse
    {
        if ($attempt->user_id !== $request->user()->id) {
            abort(403);
        }

        if (! $attempt->is_completed) {
            $attempt->update([
                'is_completed' => true,
                'completed_at' => now(),
            ]);

            // Scenario stage done: the progression engine may now complete
            // the journey if all other stages are already satisfied.
            $scenario = $attempt->scenario()->with('journey')->first();
            if ($scenario?->journey) {
                $this->progression->refreshJourneyCompletion($request->user(), $scenario->journey);
            }
        }

        return response()->json([
            'data' => array_merge([
                'communication' => $attempt->communication_score,
                'respect' => $attempt->respect_score,
                'adaptability' => $attempt->adaptability_score,
                'culturalKnowledge' => $attempt->cultural_knowledge_score,
                'completedAt' => $attempt->completed_at,
            ], $this->completionPayload($request, $attempt)),
        ]);
    }

    /**
     * Server-authoritative completion rewards: XP is granted once per scenario,
     * and achievements are re-evaluated from real activity.
     *
     * @return array<string, mixed>
     */
    private function completionPayload(Request $request, UserScenarioAttempt $attempt): array
    {
        $user = $request->user();

        $this->xp->award(
            $user,
            self::SCENARIO_XP,
            XpService::REASON_SCENARIO_COMPLETED,
            'scenario',
            $attempt->scenario_id,
        );

        $unlocked = $this->achievements->evaluate($user);
        $user->refresh();

        return [
            'xpTotal' => $user->xp_total,
            'level' => $user->level,
            'levelProgress' => $this->xp->levelProgress($user->xp_total),
            'unlockedAchievements' => AchievementResource::collection($unlocked),
        ];
    }

    private function currentSituationId(UserScenarioAttempt $attempt): ?int
    {
        $lastChoice = $attempt->choices()->latest('selected_at')->first();
        if (! $lastChoice) {
            $entry = $attempt->scenario->situations()->where('is_entry', true)->first();

            return $entry?->id;
        }

        $choice = ScenarioChoice::find($lastChoice->choice_id);
        if (! $choice || is_null($choice->next_situation_id)) {
            return null;
        }

        return $choice->next_situation_id;
    }
}
