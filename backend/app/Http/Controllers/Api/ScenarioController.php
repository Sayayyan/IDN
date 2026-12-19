<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Scenario\ChoiceRequest;
use App\Http\Resources\ScenarioAttemptResource;
use App\Http\Resources\ScenarioResource;
use App\Http\Resources\ScenarioSituationResource;
use App\Models\Scenario;
use App\Models\UserScenarioAttempt;
use App\Services\ProgressionService;
use App\Services\ScenarioAttemptService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class ScenarioController extends Controller
{
    public function __construct(
        private readonly ProgressionService $progression,
        private readonly ScenarioAttemptService $attempts,
    ) {}

    public function show(Request $request, Scenario $scenario): JsonResponse
    {
        $scenario = Scenario::published()->findOrFail($scenario->id);

        $scenario->load(['situations.choices', 'journey:id,slug']);

        return response()->json([
            'data' => new ScenarioResource($scenario),
        ]);
    }

    public function showAttempt(Request $request, UserScenarioAttempt $attempt): JsonResponse
    {
        abort_unless($attempt->user_id === $request->user()->id, 403);

        $attempt->load([
            'scenario.journey',
            'choices' => fn ($query) => $query->orderBy('selected_at')->orderBy('id')
                ->with(['situation', 'choice.relatedLesson', 'choice.situation.scenario.journey']),
        ]);

        return response()->json(['data' => new ScenarioAttemptResource($attempt)]);
    }

    public function startAttempt(Request $request, Scenario $scenario): JsonResponse
    {
        $scenario = Scenario::published()->findOrFail($scenario->id);

        if ($scenario->journey) {
            $this->progression->assertStageUnlocked($request->user(), $scenario->journey, 'scenario');
        }

        $entry = $scenario->entrySituationOrNull();
        if (! $entry) {
            return response()->json([
                'message' => 'This scenario has no entry situation configured.',
            ], 422);
        }

        $attempt = UserScenarioAttempt::create([
            'user_id' => $request->user()->id,
            'scenario_id' => $scenario->id,
        ]);

        return response()->json([
            'data' => [
                'attemptId' => $attempt->id,
                'situation' => new ScenarioSituationResource($entry->load('choices')),
            ],
        ], 201);
    }

    public function submitChoice(ChoiceRequest $request, UserScenarioAttempt $attempt): JsonResponse
    {
        return response()->json(['data' => $this->attempts->submit(
            $request->user(), $attempt, $request->integer('choice_id'), $request->input('request_key'),
        )]);
    }

    public function completeAttempt(Request $request, UserScenarioAttempt $attempt): JsonResponse
    {
        return response()->json(['data' => $this->attempts->complete($request->user(), $attempt)]);
    }
}
