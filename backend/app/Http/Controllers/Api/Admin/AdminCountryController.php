<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\CountryRequest;
use App\Http\Resources\AdminCountryResource;
use App\Models\Country;
use App\Models\PassportStamp;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class AdminCountryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $countries = Country::query()
            ->when($request->boolean('with_journeys'), fn ($q) => $q->with(['journeys']))
            ->withCount('journeys')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => AdminCountryResource::collection($countries),
        ]);
    }

    public function store(CountryRequest $request): JsonResponse
    {
        $country = Country::create($this->payload($request));

        return response()->json([
            'data' => (new AdminCountryResource($country))->toArray($request),
            'message' => 'Country created.',
        ], 201);
    }

    public function show(Request $request, Country $country): JsonResponse
    {
        $country->loadCount('journeys');

        return response()->json([
            'data' => (new AdminCountryResource($country))->toArray($request),
        ]);
    }

    public function update(CountryRequest $request, Country $country): JsonResponse
    {
        $country->update($this->payload($request, $country));

        return response()->json([
            'data' => (new AdminCountryResource($country->fresh()))->toArray($request),
            'message' => 'Country updated.',
        ]);
    }

    public function destroy(Request $request, Country $country): JsonResponse
    {
        if (PassportStamp::where('country_id', $country->id)->exists()) {
            return response()->json(['message' => 'This country has earned passport stamps. Unpublish it instead to preserve learning records.'], 409);
        }

        $country->delete();

        return response()->json(['message' => 'Country deleted.'], 204);
    }

    private function payload(CountryRequest $request, ?Country $country = null): array
    {
        $payload = [
            'name' => $request->string('name')->toString(),
            'flag_emoji' => $request->input('flagEmoji'),
            'flag_image' => $request->input('flagImage'),
            'introduction' => $request->input('introduction'),
            'key_topics' => $request->input('keyTopics'),
            // Empty string clears the coordinate; the map simply omits it.
            'latitude' => $request->filled('latitude') ? (float) $request->input('latitude') : null,
            'longitude' => $request->filled('longitude') ? (float) $request->input('longitude') : null,
            'sort_order' => (int) ($request->input('sortOrder') ?? 0),
            'is_published' => (bool) $request->input('isPublished', false),
        ];

        $slug = $request->input('slug');
        if ($slug !== null && $slug !== '') {
            $payload['slug'] = $slug;
        } elseif (! $country?->exists) {
            // Let the model's creating hook derive the slug from the name.
            $payload['slug'] = null;
        }

        return $payload;
    }
}
