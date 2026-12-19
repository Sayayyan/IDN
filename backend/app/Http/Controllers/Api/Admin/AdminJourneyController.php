<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\JourneyRequest;
use App\Http\Resources\AdminJourneyResource;
use App\Models\Journey;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class AdminJourneyController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $journeys = Journey::query()
            ->with(['country', 'category'])
            ->withCount(['lessons', 'scenarios'])
            ->when($request->input('country_id'), fn ($q, $id) => $q->where('country_id', $id))
            ->when($request->input('published'), fn ($q) => $q->where('is_published', true))
            ->orderBy('sort_order')
            ->orderBy('title')
            ->get();

        return response()->json([
            'data' => AdminJourneyResource::collection($journeys),
        ]);
    }

    public function store(JourneyRequest $request): JsonResponse
    {
        $journey = Journey::create($this->payload($request));

        return response()->json([
            'data' => (new AdminJourneyResource($journey->load(['country', 'category'])))->toArray($request),
            'message' => 'Journey created.',
        ], 201);
    }

    public function show(Request $request, Journey $journey): JsonResponse
    {
        $journey->load(['country', 'category', 'lessons' => fn ($q) => $q->orderBy('order')])
            ->loadCount(['lessons', 'scenarios']);

        return response()->json([
            'data' => (new AdminJourneyResource($journey))->toArray($request),
        ]);
    }

    public function update(JourneyRequest $request, Journey $journey): JsonResponse
    {
        $journey->update($this->payload($request, $journey));

        return response()->json([
            'data' => (new AdminJourneyResource($journey->fresh(['country', 'category'])->loadCount(['lessons', 'scenarios'])))->toArray($request),
            'message' => 'Journey updated.',
        ]);
    }

    public function destroy(Request $request, Journey $journey): JsonResponse
    {
        $journey->delete();

        return response()->json(['message' => 'Journey deleted.'], 204);
    }

    private function payload(JourneyRequest $request, ?Journey $journey = null): array
    {
        $payload = [
            'country_id' => (int) $request->input('countryId'),
            'category_id' => (int) $request->input('categoryId'),
            'title' => $request->string('title')->toString(),
            'description' => $request->input('description'),
            'cover_image' => $request->input('coverImage'),
            'difficulty' => $request->input('difficulty', 'beginner'),
            'sort_order' => (int) ($request->input('sortOrder') ?? 0),
            'is_published' => (bool) $request->input('isPublished', false),
            'xp_reward' => (int) ($request->input('xpReward') ?? 0),
        ];

        $slug = $request->input('slug');
        if ($slug !== null && $slug !== '') {
            $payload['slug'] = $slug;
        } elseif (! $journey?->exists) {
            // Let the model's creating hook derive the slug from the title.
            $payload['slug'] = null;
        }

        return $payload;
    }
}
