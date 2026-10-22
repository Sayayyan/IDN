<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\ScenarioChoiceRequest;
use App\Http\Requests\Admin\ScenarioRequest;
use App\Http\Requests\Admin\ScenarioSituationRequest;
use App\Http\Resources\AdminScenarioChoiceResource;
use App\Http\Resources\AdminScenarioResource;
use App\Http\Resources\AdminScenarioSituationResource;
use App\Models\Scenario;
use App\Models\ScenarioChoice;
use App\Models\ScenarioSituation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;

class AdminScenarioController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $scenarios = Scenario::query()
            ->with(['journey:id,title,slug'])
            ->withCount('situations')
            ->when($request->input('journey_id'), fn ($q, $id) => $q->where('journey_id', $id))
            ->orderBy('id', 'desc')
            ->get();

        return response()->json([
            'data' => $scenarios->map(fn (Scenario $scenario) => [
                'id' => $scenario->id,
                'journeyId' => $scenario->journey_id,
                'journeyTitle' => $scenario->journey?->title,
                'title' => $scenario->title,
                'description' => $scenario->description,
                'isPublished' => $scenario->is_published,
                'coverImage' => $scenario->cover_image,
                'estimatedDurationMinutes' => $scenario->estimated_duration_minutes,
                'situationCount' => $scenario->situations_count,
            ]),
        ]);
    }

    public function store(ScenarioRequest $request): JsonResponse
    {
        $scenario = Scenario::create($this->payload($request));

        return response()->json([
            'data' => (new AdminScenarioResource($scenario))->toArray($request),
            'message' => 'Scenario created.',
        ], 201);
    }

    public function show(Request $request, Scenario $scenario): JsonResponse
    {
        $scenario->load(['situations' => fn ($q) => $q->orderBy('order')->with(['choices' => fn ($c) => $c->orderBy('id')])])
            ->loadCount('situations');

        return response()->json([
            'data' => (new AdminScenarioResource($scenario))->toArray($request),
        ]);
    }

    public function update(ScenarioRequest $request, Scenario $scenario): JsonResponse
    {
        $scenario->update($this->payload($request));

        return response()->json([
            'data' => (new AdminScenarioResource($scenario->fresh()))->toArray($request),
            'message' => 'Scenario updated.',
        ]);
    }

    public function destroy(Request $request, Scenario $scenario): JsonResponse
    {
        $scenario->delete();

        return response()->json(['message' => 'Scenario deleted.'], 204);
    }

    // --- Situations ------------------------------------------------------

    public function storeSituation(ScenarioSituationRequest $request, Scenario $scenario): JsonResponse
    {
        $situation = $this->saveSituation($request, $scenario);

        return response()->json([
            'data' => (new AdminScenarioSituationResource($situation))->toArray($request),
            'message' => 'Situation added.',
        ], 201);
    }

    public function updateSituation(ScenarioSituationRequest $request, Scenario $scenario, ScenarioSituation $situation): JsonResponse
    {
        $this->saveSituation($request, $scenario, $situation);

        return response()->json([
            'data' => (new AdminScenarioSituationResource($situation->fresh()->load('choices')))->toArray($request),
            'message' => 'Situation updated.',
        ]);
    }

    public function destroySituation(Request $request, Scenario $scenario, ScenarioSituation $situation): JsonResponse
    {
        abort_unless($situation->scenario_id === $scenario->id, 404);
        $situation->delete();

        return response()->json(['message' => 'Situation deleted.'], 204);
    }

    // --- Choices ---------------------------------------------------------

    public function storeChoice(ScenarioChoiceRequest $request, Scenario $scenario, ScenarioSituation $situation): JsonResponse
    {
        $choice = $this->saveChoice($request, $situation);

        return response()->json([
            'data' => (new AdminScenarioChoiceResource($choice))->toArray($request),
            'message' => 'Choice added.',
        ], 201);
    }

    public function updateChoice(ScenarioChoiceRequest $request, Scenario $scenario, ScenarioSituation $situation, ScenarioChoice $choice): JsonResponse
    {
        $this->saveChoice($request, $situation, $choice);

        return response()->json([
            'data' => (new AdminScenarioChoiceResource($choice->fresh()))->toArray($request),
            'message' => 'Choice updated.',
        ]);
    }

    public function destroyChoice(Request $request, Scenario $scenario, ScenarioSituation $situation, ScenarioChoice $choice): JsonResponse
    {
        abort_unless($situation->scenario_id === $scenario->id && $choice->situation_id === $situation->id, 404);
        $choice->delete();

        return response()->json(['message' => 'Choice deleted.'], 204);
    }

    private function payload(ScenarioRequest $request): array
    {
        $data = [
            'journey_id' => (int) $request->input('journeyId'),
            'title' => $request->string('title')->toString(),
            'description' => $request->input('description'),
            'is_published' => (bool) $request->input('isPublished', false),
        ];

        foreach (['coverImage' => 'cover_image', 'estimatedDurationMinutes' => 'estimated_duration_minutes'] as $input => $column) {
            if ($request->exists($input)) {
                $data[$column] = $request->input($input);
            }
        }

        return $data;
    }

    private function saveSituation(ScenarioSituationRequest $request, Scenario $scenario, ?ScenarioSituation $situation = null): ScenarioSituation
    {
        return DB::transaction(function () use ($request, $scenario, $situation): ScenarioSituation {
            $data = [
                'scenario_id' => $scenario->id,
                'order' => (int) ($request->input('order') ?? 0),
                'story_text' => $request->input('storyText'),
                'character_name' => $request->input('characterName'),
                'character_avatar' => $request->input('characterAvatar'),
                'illustration_url' => $request->input('illustrationUrl'),
                'is_entry' => (bool) $request->input('isEntry', false),
            ];

            if ($situation) {
                $situation->update($data);
            } else {
                $situation = ScenarioSituation::create($data);
            }

            // Only one entry situation per scenario.
            if ($data['is_entry']) {
                ScenarioSituation::where('scenario_id', $scenario->id)
                    ->where('id', '!=', $situation->id)
                    ->update(['is_entry' => false]);
            }

            return $situation;
        });
    }

    private function saveChoice(ScenarioChoiceRequest $request, ScenarioSituation $situation, ?ScenarioChoice $choice = null): ScenarioChoice
    {
        $data = [
            'situation_id' => $situation->id,
            'choice_text' => $request->input('choiceText'),
            'feedback_title' => $request->input('feedbackTitle'),
            'feedback_body' => $request->input('feedbackBody'),
            'feedback_category' => $request->input('feedbackCategory', 'could_be_better'),
            'communication_impact' => (int) ($request->input('communicationImpact') ?? 0),
            'respect_impact' => (int) ($request->input('respectImpact') ?? 0),
            'adaptability_impact' => (int) ($request->input('adaptabilityImpact') ?? 0),
            'cultural_knowledge_impact' => (int) ($request->input('culturalKnowledgeImpact') ?? 0),
            'next_situation_id' => $request->input('nextSituationId'),
        ];

        if ($request->exists('relatedLessonId')) {
            $data['related_lesson_id'] = $request->input('relatedLessonId');
        }

        if ($choice) {
            $choice->update($data);

            return $choice;
        }

        return ScenarioChoice::create($data);
    }
}
