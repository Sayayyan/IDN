<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\CategoryRequest;
use App\Http\Resources\AdminCategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class AdminCategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $categories = Category::query()
            ->withCount('journeys')
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => AdminCategoryResource::collection($categories),
        ]);
    }

    public function store(CategoryRequest $request): JsonResponse
    {
        $category = Category::create($request->validated());

        return response()->json([
            'data' => (new AdminCategoryResource($category))->toArray($request),
            'message' => 'Category created.',
        ], 201);
    }

    public function update(CategoryRequest $request, Category $category): JsonResponse
    {
        $category->update($request->validated());

        return response()->json([
            'data' => (new AdminCategoryResource($category->fresh()))->toArray($request),
            'message' => 'Category updated.',
        ]);
    }

    public function destroy(Request $request, Category $category): JsonResponse
    {
        $category->delete();

        return response()->json(['message' => 'Category deleted.'], 204);
    }
}
