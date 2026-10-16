<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Api\ScenarioController;
use App\Services\XpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

/**
 * Surfaces the gamification configuration (XP rewards, caps, level curve)
 * for the admin XP-rules page. These values live in config/gamification.php
 * and in service constants; they are read-only here.
 */
class AdminXpRulesController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json([
            'data' => [
                'lessonXp' => (int) config('gamification.lesson_xp', 20),
                'scenarioXp' => ScenarioController::SCENARIO_XP,
                'dailyCap' => XpService::DAILY_CAP,
                'levelCurveFormula' => '50 * (L-1) * L',
                'levels' => collect(range(1, 10))->map(fn ($l) => [
                    'level' => $l,
                    'cumulativeXp' => 50 * ($l - 1) * $l,
                ])->toArray(),
                'sources' => [
                    ['key' => 'lesson', 'label' => 'Lesson completion', 'value' => (int) config('gamification.lesson_xp', 20), 'configurable' => true],
                    ['key' => 'journey', 'label' => 'Journey completion', 'value' => 'Per journey (journey.xp_reward)', 'configurable' => true],
                    ['key' => 'quiz', 'label' => 'Quiz pass', 'value' => 'Per quiz (quiz.xp_reward)', 'configurable' => true],
                    ['key' => 'scenario', 'label' => 'Scenario completion', 'value' => ScenarioController::SCENARIO_XP, 'configurable' => false],
                    ['key' => 'achievement', 'label' => 'Achievement unlock', 'value' => 'Per achievement (achievement.xp_reward)', 'configurable' => true],
                ],
            ],
        ]);
    }
}
