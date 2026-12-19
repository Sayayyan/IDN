<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Auth\OnboardingRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class MeController extends Controller
{
    public function profile(Request $request): JsonResponse
    {
        return response()->json([
            'data' => (new UserResource($request->user()->load(['profile', 'cultureInterests'])))->toArray($request),
        ]);
    }

    public function activity(Request $request): JsonResponse
    {
        $days = min(30, max(1, (int) $request->query('days', '7')));

        $rows = $request->user()
            ->xpTransactions()
            ->where('created_at', '>=', now()->subDays($days)->startOfDay())
            ->get(['amount', 'created_at']);

        // Bucket XP by calendar day (authoritative data from the XP ledger).
        $buckets = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $buckets[now()->subDays($i)->startOfDay()->toDateString()] = 0;
        }
        foreach ($rows as $row) {
            $key = $row->created_at->toDateString();
            if (array_key_exists($key, $buckets)) {
                $buckets[$key] += $row->amount;
            }
        }

        return response()->json([
            'data' => collect($buckets)->map(fn ($total, $date) => [
                'date' => $date,
                'total' => $total,
            ])->values(),
        ]);
    }

    public function onboarding(OnboardingRequest $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validated();

        $profile = $user->profile;
        $profile->update([
            'display_name' => $data['displayName'] ?? $profile->display_name,
            'origin_country_id' => $data['originCountryId'] ?? $profile->origin_country_id,
            'learning_goal' => $data['learningGoal'] ?? $profile->learning_goal,
            'preferred_theme' => $data['preferredTheme'] ?? $profile->preferred_theme,
            'onboarding_completed' => true,
        ]);

        if (! empty($data['cultureInterestIds'])) {
            $user->cultureInterests()->sync($data['cultureInterestIds']);
        }

        return response()->json([
            'data' => (new UserResource($user->fresh('profile', 'cultureInterests')))->toArray($request),
            'message' => 'Onboarding completed. Your journey begins now.',
        ]);
    }
}
