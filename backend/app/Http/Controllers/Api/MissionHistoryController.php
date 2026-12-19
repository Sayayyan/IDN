<?php

namespace App\Http\Controllers\Api;

use App\Models\UserScenarioAttempt;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class MissionHistoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate(['scenario_id' => ['required', 'integer', 'min:1']]);
        $attempts = UserScenarioAttempt::where('user_id', $request->user()->id)
            ->where('scenario_id', $data['scenario_id'])
            ->whereHas('choices')
            ->orderByDesc('id')->limit(5)->withCount('choices')->get();

        return response()->json(['data' => $attempts->map(fn ($attempt) => [
            'attemptId' => $attempt->id,
            'scenarioId' => $attempt->scenario_id,
            'isCompleted' => $attempt->is_completed,
            'startedAt' => $attempt->started_at,
            'completedAt' => $attempt->completed_at,
            'decisionCount' => $attempt->choices_count,
        ])]);
    }
}
