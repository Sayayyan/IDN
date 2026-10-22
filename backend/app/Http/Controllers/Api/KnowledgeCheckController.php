<?php

namespace App\Http\Controllers\Api;

use App\Models\Lesson;
use App\Models\LessonSection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Validation\Rule;

class KnowledgeCheckController extends Controller
{
    public function submit(Request $request, Lesson $material, LessonSection $section): JsonResponse
    {
        abort_unless($material->is_published
            && $material->journey?->is_published
            && $material->journey?->country?->is_published
            && $section->lesson_id === $material->id
            && $section->type === 'knowledge_check', 404);

        $metadata = $section->metadata ?? [];
        $options = collect($metadata['options'] ?? [])->filter(fn ($option) => is_array($option));
        abort_unless($options->count() >= 2 && $options->count() <= 4
            && $options->pluck('id')->containsStrict($metadata['correctOptionId'] ?? null)
            && is_string($metadata['explanation'] ?? null), 404);

        $validated = $request->validate([
            'selectedOptionId' => ['required', 'string', Rule::in($options->pluck('id')->all())],
        ]);

        return response()->json([
            'correct' => $validated['selectedOptionId'] === $metadata['correctOptionId'],
            'explanation' => $metadata['explanation'],
        ]);
    }
}
