<?php

namespace App\Http\Controllers\Api;

use App\Models\Country;
use App\Services\ProgressionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

/**
 * Culture Path: per-country journey progression with one Active Culture.
 */
class CulturePathController extends Controller
{
    public function __construct(private readonly ProgressionService $progression) {}

    /** Authoritative Culture Path state for the user's active country. */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        $country = $this->progression->activeCountry($user);

        if ($country === null) {
            return response()->json(['data' => ['activeCulture' => null]]);
        }

        $progress = $this->progression->culturePathProgress($user, $country);

        $journeys = $this->progression->requiredJourneys($country)->map(function ($journey) use ($user) {
            $access = $this->progression->stageAccess($user, $journey);

            return [
                'id' => $journey->id,
                'slug' => $journey->slug,
                'title' => $journey->title,
                'difficulty' => $journey->difficulty,
                'isCompleted' => $access['journeyCompleted'],
                'stageAccess' => $access,
            ];
        })->values();

        return response()->json([
            'data' => [
                'activeCulture' => [
                    'id' => $country->id,
                    'name' => $country->name,
                    'slug' => $country->slug,
                    'flagEmoji' => $country->flag_emoji,
                    'progress' => [
                        'journeysTotal' => $progress['journeysTotal'],
                        'journeysCompleted' => $progress['journeysCompleted'],
                        'percent' => $progress['percent'],
                        'completed' => $progress['completed'],
                    ],
                    'journeys' => $journeys,
                    'canChooseNextCulture' => $progress['completed'],
                ],
            ],
        ]);
    }

    /**
     * Leave the active culture path. Progress is intentionally preserved;
     * this only frees the learner to start another culture.
     */
    public function cancel(Request $request): JsonResponse
    {
        $previous = $this->progression->cancelCulture($request->user());

        return response()->json([
            'data' => [
                'cancelled' => true,
                'previousCulture' => $previous === null ? null : [
                    'id' => $previous->id,
                    'slug' => $previous->slug,
                    'name' => $previous->name,
                    'flagEmoji' => $previous->flag_emoji,
                ],
            ],
        ]);
    }

    /** Explicitly start (or re-select) a culture path. */
    public function start(Request $request, Country $country): JsonResponse
    {
        abort_unless($country->is_published, 404);

        $result = $this->progression->startCulture($request->user(), $country);
        $progress = $this->progression->culturePathProgress($request->user(), $country);

        return response()->json([
            'data' => [
                'started' => true,
                'alreadyActive' => $result['alreadyActive'],
                'country' => [
                    'id' => $country->id,
                    'slug' => $country->slug,
                    'name' => $country->name,
                    'flagEmoji' => $country->flag_emoji,
                ],
                'progress' => [
                    'journeysTotal' => $progress['journeysTotal'],
                    'journeysCompleted' => $progress['journeysCompleted'],
                    'percent' => $progress['percent'],
                    'completed' => $progress['completed'],
                ],
            ],
        ]);
    }
}
