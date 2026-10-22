<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\JourneyResource;
use App\Services\RecommendationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class RecommendationController extends Controller
{
    public function __construct(private readonly RecommendationService $recommendations) {}

    public function index(Request $request): JsonResponse
    {
        $result = $this->recommendations->forUser($request->user());
        $result['items'] = array_map(function (array $item): array {
            $item['journey'] = new JourneyResource($item['journey']);

            return $item;
        }, $result['items']);

        return response()->json(['data' => $result]);
    }
}
