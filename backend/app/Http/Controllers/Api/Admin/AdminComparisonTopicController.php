<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\ComparisonTopicRequest;
use App\Http\Resources\AdminComparisonTopicResource;
use App\Models\ComparisonTopic;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;

class AdminComparisonTopicController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => AdminComparisonTopicResource::collection(
            ComparisonTopic::orderBy('sort_order')->orderBy('id')->get()
        )]);
    }

    public function show(ComparisonTopic $comparisonTopic): JsonResponse
    {
        return response()->json(['data' => new AdminComparisonTopicResource($comparisonTopic)]);
    }

    public function store(ComparisonTopicRequest $request): JsonResponse
    {
        $topic = ComparisonTopic::create($request->attributesForModel());

        return response()->json(['data' => new AdminComparisonTopicResource($topic->refresh())], 201);
    }

    public function update(ComparisonTopicRequest $request, ComparisonTopic $comparisonTopic): JsonResponse
    {
        $comparisonTopic->update($request->attributesForModel());

        return response()->json(['data' => new AdminComparisonTopicResource($comparisonTopic->refresh())]);
    }

    public function destroy(ComparisonTopic $comparisonTopic): JsonResponse
    {
        $comparisonTopic->delete();

        return response()->json(null, 204);
    }
}
