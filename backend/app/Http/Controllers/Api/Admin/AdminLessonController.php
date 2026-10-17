<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\CultureInsightRequest;
use App\Http\Requests\Admin\ExpressionRequest;
use App\Http\Requests\Admin\LessonRequest;
use App\Http\Resources\AdminLessonResource;
use App\Http\Resources\CultureInsightResource;
use App\Http\Resources\ExpressionResource;
use App\Http\Resources\LessonSectionResource;
use App\Models\CultureInsight;
use App\Models\Expression;
use App\Models\Lesson;
use App\Models\LessonSection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminLessonController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $lessons = Lesson::query()
            ->with(['journey:id,title,slug'])
            ->withCount(['expressions', 'cultureInsights'])
            ->when($request->input('journey_id'), fn ($q, $id) => $q->where('journey_id', $id))
            ->orderByRaw('journey_id, `order`')
            ->get();

        return response()->json([
            'data' => $lessons->map(fn (Lesson $lesson) => [
                'id' => $lesson->id,
                'journeyId' => $lesson->journey_id,
                'journeyTitle' => $lesson->journey?->title,
                'title' => $lesson->title,
                'order' => $lesson->order,
                'expressionCount' => $lesson->expression_count ?? 0,
                'cultureInsightCount' => $lesson->culture_insight_count ?? 0,
            ]),
        ]);
    }

    public function store(LessonRequest $request): JsonResponse
    {
        $lesson = Lesson::create($this->payload($request));

        return response()->json([
            'data' => (new AdminLessonResource($lesson))->toArray($request),
            'message' => 'Lesson created.',
        ], 201);
    }

    public function show(Request $request, Lesson $lesson): JsonResponse
    {
        $lesson->load(['expressions' => fn ($q) => $q->orderBy('sort_order'), 'cultureInsights' => fn ($q) => $q->orderBy('sort_order'), 'sections'])
            ->loadCount(['expressions', 'cultureInsights']);

        return response()->json([
            'data' => (new AdminLessonResource($lesson))->toArray($request),
        ]);
    }

    public function update(LessonRequest $request, Lesson $lesson): JsonResponse
    {
        $lesson->update($this->payload($request));

        return response()->json([
            'data' => (new AdminLessonResource($lesson->fresh()->loadCount(['expressions', 'cultureInsights'])))->toArray($request),
            'message' => 'Lesson updated.',
        ]);
    }

    public function destroy(Request $request, Lesson $lesson): JsonResponse
    {
        $lesson->delete();

        return response()->json(['message' => 'Lesson deleted.'], 204);
    }

    // --- Expressions -----------------------------------------------------

    public function storeExpression(ExpressionRequest $request, Lesson $lesson): JsonResponse
    {
        $expression = Expression::create($this->expressionPayload($request, $lesson->id));

        return response()->json([
            'data' => (new ExpressionResource($expression))->toArray($request),
            'message' => 'Expression added.',
        ], 201);
    }

    public function updateExpression(ExpressionRequest $request, Lesson $lesson, Expression $expression): JsonResponse
    {
        $expression->update($this->expressionPayload($request, $lesson->id));

        return response()->json([
            'data' => (new ExpressionResource($expression->fresh()))->toArray($request),
            'message' => 'Expression updated.',
        ]);
    }

    public function destroyExpression(Request $request, Lesson $lesson, Expression $expression): JsonResponse
    {
        $expression->delete();

        return response()->json(['message' => 'Expression deleted.'], 204);
    }

    // --- Culture insights ------------------------------------------------

    public function storeInsight(CultureInsightRequest $request, Lesson $lesson): JsonResponse
    {
        $insight = CultureInsight::create($this->insightPayload($request, $lesson->id));

        return response()->json([
            'data' => (new CultureInsightResource($insight))->toArray($request),
            'message' => 'Culture insight added.',
        ], 201);
    }

    public function updateInsight(CultureInsightRequest $request, Lesson $lesson, CultureInsight $insight): JsonResponse
    {
        $insight->update($this->insightPayload($request, $lesson->id));

        return response()->json([
            'data' => (new CultureInsightResource($insight->fresh()))->toArray($request),
            'message' => 'Culture insight updated.',
        ]);
    }

    public function destroyInsight(Request $request, Lesson $lesson, CultureInsight $insight): JsonResponse
    {
        $insight->delete();

        return response()->json(['message' => 'Culture insight deleted.'], 204);
    }

    private function payload(LessonRequest $request): array
    {
        return [
            'journey_id' => (int) $request->input('journeyId'),
            'title' => $request->string('title')->toString(),
            'slug' => $request->input('slug') ?: null,
            'order' => (int) ($request->input('order') ?? 0),
            'content' => $request->input('content'),
            'summary' => $request->input('summary'),
            'estimated_minutes' => (int) ($request->input('estimatedMinutes') ?? 5),
            'is_required' => (bool) $request->boolean('isRequired', true),
            'is_published' => (bool) $request->boolean('isPublished', true),
        ];
    }

    // --- Sections (structured reading content) ---------------------------

    /** Replace-all semantics keeps ordering consistent and is simple for the builder UI. */
    public function syncSections(Request $request, Lesson $lesson): JsonResponse
    {
        $validated = $request->validate([
            'sections' => ['present', 'array', 'max:50'],
            'sections.*.type' => ['required', Rule::in(LessonSection::TYPES)],
            'sections.*.title' => ['nullable', 'string', 'max:160'],
            'sections.*.content' => ['nullable', 'string', 'max:10000'],
            'sections.*.metadata' => ['nullable', 'array'],
        ]);

        DB::transaction(function () use ($request, $lesson) {
            $lesson->sections()->delete();

            foreach ($request->input('sections', []) as $i => $section) {
                LessonSection::create([
                    'lesson_id' => $lesson->id,
                    'type' => $section['type'],
                    'title' => $section['title'] ?? null,
                    'content' => $section['content'] ?? null,
                    'metadata' => $section['metadata'] ?? null,
                    'sort_order' => ($i + 1) * 10,
                ]);
            }
        });

        return response()->json([
            'data' => LessonSectionResource::collection(
                $lesson->sections()->orderBy('sort_order')->get()
            ),
            'message' => 'Sections updated.',
        ]);
    }

    private function expressionPayload(ExpressionRequest $request, int $lessonId): array
    {
        return [
            'lesson_id' => $lessonId,
            'original_text' => $request->input('originalText'),
            'transliteration' => $request->input('transliteration'),
            'translation' => $request->input('translation'),
            'audio_url' => $request->input('audioUrl'),
            'usage_explanation' => $request->input('usageExplanation'),
            'formality' => $request->input('formality', 'neutral'),
            'example_situation' => $request->input('exampleSituation'),
            'sort_order' => (int) ($request->input('sortOrder') ?? 0),
        ];
    }

    private function insightPayload(CultureInsightRequest $request, int $lessonId): array
    {
        return [
            'lesson_id' => $lessonId,
            'title' => $request->input('title'),
            'body' => $request->input('body'),
            'sort_order' => (int) ($request->input('sortOrder') ?? 0),
        ];
    }
}
