<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\CountryResource;
use App\Http\Resources\JourneyResource;
use App\Models\Country;
use App\Models\Journey;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class CountryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $countries = Country::published()
            ->when($request->boolean('with_journeys'), fn ($q) => $q->with(['journeys' => fn ($j) => $j->published()]))
            ->withCount(['journeys' => fn ($j) => $j->published()])
            ->get();

        return response()->json([
            'data' => CountryResource::collection($countries),
        ]);
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $country = Country::where('slug', $slug)->published()->firstOrFail();
        $country->load(['journeys' => fn ($j) => $j->published()->withCount('lessons')]);

        return response()->json([
            'data' => (new CountryResource($country))->toArray($request),
        ]);
    }
}
