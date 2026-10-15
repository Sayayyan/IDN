<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\JourneyResource;
use App\Http\Resources\LessonResource;
use App\Models\Journey;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class JourneyController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $journeys = Journey::published()
            ->when($request->input('country_id'), fn ($q, $id) => $q->where('country_id', $id))
            ->when($request->input('country_slug'), fn ($q, $slug) => $q->whereHas('country', fn ($c) => $c->where('slug', $slug)))
            ->with(['country', 'category'])
            ->withCount('lessons')
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => JourneyResource::collection($journeys),
        ]);
    }

    public function show(Request $request, Journey $journey): JsonResponse
    {
        abort_unless($journey->is_published, 404);

        $journey->load(['country', 'category']);

        return response()->json([
            'data' => (new JourneyResource($journey))->toArray($request),
        ]);
    }

    public function lessons(Request $request, Journey $journey): JsonResponse
    {
        abort_unless($journey->is_published, 404);

        $lessons = $journey->lessons()->orderBy('order')->get();

        return response()->json([
            'data' => LessonResource::collection($lessons),
        ]);
    }

    public function lesson(Request $request, Journey $journey, Lesson $lesson): JsonResponse
    {
        abort_unless($journey->is_published, 404);
        abort_unless($lesson->journey_id === $journey->id, 404);

        $lesson->load(['expressions', 'cultureInsights']);

        return response()->json([
            'data' => (new LessonResource($lesson))->toArray($request),
        ]);
    }
}
