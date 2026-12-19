<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\ComparisonEntryRequest;
use App\Http\Resources\AdminComparisonEntryResource;
use App\Models\ComparisonEntry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class AdminComparisonEntryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'country_id' => ['sometimes', 'integer', 'exists:countries,id'],
            'topic_id' => ['sometimes', 'integer', 'exists:comparison_topics,id'],
        ]);
        $entries = ComparisonEntry::query()
            ->when($filters['country_id'] ?? null, fn ($query, $id) => $query->where('country_id', $id))
            ->when($filters['topic_id'] ?? null, fn ($query, $id) => $query->where('topic_id', $id))
            ->orderBy('topic_id')->orderBy('country_id')->orderBy('id')->get();

        return response()->json(['data' => AdminComparisonEntryResource::collection($entries)]);
    }

    public function show(ComparisonEntry $comparisonEntry): JsonResponse
    {
        return response()->json(['data' => new AdminComparisonEntryResource($comparisonEntry)]);
    }

    public function store(ComparisonEntryRequest $request): JsonResponse
    {
        $entry = ComparisonEntry::create($request->attributesForModel());

        return response()->json(['data' => new AdminComparisonEntryResource($entry->refresh())], 201);
    }

    public function update(ComparisonEntryRequest $request, ComparisonEntry $comparisonEntry): JsonResponse
    {
        $comparisonEntry->update($request->attributesForModel());

        return response()->json(['data' => new AdminComparisonEntryResource($comparisonEntry->refresh())]);
    }

    public function destroy(ComparisonEntry $comparisonEntry): JsonResponse
    {
        $comparisonEntry->delete();

        return response()->json(null, 204);
    }
}
