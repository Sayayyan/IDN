<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\JourneyResource;
use App\Http\Resources\LessonResource;
use App\Models\Journey;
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
            ->withCount(['lessons' => fn ($query) => $query->published()])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => JourneyResource::collection($journeys),
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $journey = Journey::where('slug', $slug)->published()->with(['country', 'category'])->firstOrFail();
        $journey->load(['scenarios' => fn ($query) => $query->where('is_published', true)->orderBy('id')]);

        return response()->json([
            'data' => (new JourneyResource($journey))->toArray(request()),
        ]);
    }

    public function lessons(string $slug): JsonResponse
    {
        $journey = Journey::where('slug', $slug)->published()->firstOrFail();
        $lessons = $journey->lessons()->published()->orderBy('order')->get();

        return response()->json([
            'data' => LessonResource::collection($lessons),
        ]);
    }

    public function lesson(string $slug, int $lessonId): JsonResponse
    {
        $journey = Journey::where('slug', $slug)->published()->firstOrFail();
        $lesson = $journey->lessons()->published()->with([
            'sections',
            'expressions' => fn ($query) => $query->where('is_published', true),
            'cultureInsights',
        ])->findOrFail($lessonId);

        return response()->json([
            'data' => (new LessonResource($lesson))->toArray(request()),
        ]);
    }
}
