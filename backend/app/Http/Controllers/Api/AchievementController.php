<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\AchievementResource;
use App\Models\Achievement;
use App\Services\AchievementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class AchievementController extends Controller
{
    public function __construct(private readonly AchievementService $achievements) {}

    /** All achievements, flagged with the learner's unlock state. */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->achievements->evaluate($user);

        $unlocked = $user->achievements()->get()->keyBy('id');

        $all = Achievement::orderBy('id')->get()->map(function (Achievement $achievement) use ($unlocked) {
            $match = $unlocked->get($achievement->id);

            return [
                'id' => $achievement->id,
                'slug' => $achievement->slug,
                'name' => $achievement->name,
                'description' => $achievement->description,
                'icon' => $achievement->icon,
                'xpReward' => $achievement->xp_reward,
                'requirementType' => $achievement->requirement_type,
                'requirementValue' => $achievement->requirement_value,
                'unlockedAt' => $match?->pivot?->unlocked_at,
            ];
        });

        return response()->json([
            'data' => $all,
            'meta' => [
                'total' => $all->count(),
                'unlocked' => $all->whereNotNull('unlockedAt')->count(),
            ],
        ]);
    }

    /** Only the achievements this learner has unlocked. */
    public function unlocked(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->achievements->evaluate($user);

        return response()->json([
            'data' => AchievementResource::collection($user->achievements()->get()),
        ]);
    }
}
