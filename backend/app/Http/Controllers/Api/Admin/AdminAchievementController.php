<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Resources\AchievementResource;
use App\Models\Achievement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;

class AdminAchievementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $achievements = Achievement::query()
            ->addSelect([
                'unlock_count' => DB::table('user_achievements')
                    ->selectRaw('COUNT(*)')
                    ->whereColumn('achievement_id', 'achievements.id'),
            ])
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $achievements->map(fn (Achievement $a) => array_merge(
                (new AchievementResource($a))->toArray($request),
                ['unlockCount' => (int) $a->unlock_count]
            )),
        ]);
    }
}
