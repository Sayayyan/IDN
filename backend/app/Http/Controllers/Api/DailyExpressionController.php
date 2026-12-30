<?php

namespace App\Http\Controllers\Api;

use App\Models\Expression;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;

/**
 * "Expression of the day": one published expression from a published lesson,
 * the same for everyone on a given date, cycling through the catalogue.
 */
class DailyExpressionController extends Controller
{
    public function show(): JsonResponse
    {
        $query = Expression::query()
            ->where('is_published', true)
            ->whereHas('lesson', fn ($lesson) => $lesson->where('is_published', true))
            ->orderBy('id');

        $count = $query->count();
        if ($count === 0) {
            return response()->json(['data' => null]);
        }

        $expression = $query->with('lesson.journey.country:id,name,slug,flag_emoji')
            ->skip(now()->dayOfYear % $count)
            ->first();

        $country = $expression?->lesson?->journey?->country;

        return response()->json([
            'data' => [
                'id' => $expression->id,
                'date' => now()->toDateString(),
                'originalText' => $expression->original_text,
                'transliteration' => $expression->transliteration,
                'translation' => $expression->translation,
                'usageExplanation' => $expression->usage_explanation,
                'exampleSituation' => $expression->example_situation,
                'formality' => $expression->formality,
                'lessonTitle' => $expression->lesson?->title,
                'country' => $country === null ? null : [
                    'name' => $country->name,
                    'slug' => $country->slug,
                    'flagEmoji' => $country->flag_emoji,
                ],
            ],
        ]);
    }
}
