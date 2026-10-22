<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\CultureInsightRequest;
use App\Http\Requests\Admin\ExpressionRequest;
use App\Http\Requests\Admin\LessonPracticeRequest;
use App\Http\Requests\Admin\LessonRequest;
use App\Http\Resources\AdminLessonResource;
use App\Http\Resources\CultureInsightResource;
use App\Http\Resources\ExpressionResource;
use App\Http\Resources\LessonPracticeResource;
use App\Http\Resources\LessonSectionResource;
use App\Models\CultureInsight;
use App\Models\Expression;
use App\Models\Lesson;
use App\Models\LessonPractice;
use App\Models\LessonSection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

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
                'slug' => $lesson->slug,
                'summary' => $lesson->summary,
                'topic' => $lesson->topic,
                'estimatedMinutes' => $lesson->estimated_minutes,
                'isRequired' => (bool) $lesson->is_required,
                'isPublished' => (bool) $lesson->is_published,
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
        $lesson->load([
            'expressions' => fn ($q) => $q->orderBy('sort_order'),
            'cultureInsights' => fn ($q) => $q->orderBy('sort_order'),
            'sections',
            'practices.expression',
        ])
            ->loadCount(['expressions', 'cultureInsights', 'practices']);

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

    // --- Practice exercises (Latihan) ------------------------------------

    public function storePractice(LessonPracticeRequest $request, Lesson $lesson): JsonResponse
    {
        $practice = DB::transaction(function () use ($request, $lesson): LessonPractice {
            $practice = LessonPractice::create($this->practicePayload($request, $lesson->id));
            $this->syncPracticeOptions($practice, $request);

            return $practice;
        });

        return response()->json([
            'data' => (new LessonPracticeResource($practice->load(['expression', 'options.expression'])))->toArray($request),
            'message' => 'Practice exercise added.',
        ], 201);
    }

    public function updatePractice(
        LessonPracticeRequest $request,
        Lesson $lesson,
        LessonPractice $practice,
    ): JsonResponse {
        DB::transaction(function () use ($request, $lesson, $practice): void {
            $practice->update($this->practicePayload($request, $lesson->id));
            $this->syncPracticeOptions($practice, $request);
        });

        return response()->json([
            'data' => (new LessonPracticeResource($practice->fresh()->load(['expression', 'options.expression'])))->toArray($request),
            'message' => 'Practice exercise updated.',
        ]);
    }

    public function destroyPractice(Request $request, Lesson $lesson, LessonPractice $practice): JsonResponse
    {
        // Learner progress is evidence for a deleted exercise; cascading is
        // intentional so stale progress rows never block a re-authored set.
        $practice->delete();

        return response()->json(['message' => 'Practice exercise deleted.'], 204);
    }

    private function practicePayload(LessonPracticeRequest $request, int $lessonId): array
    {
        $tokens = $request->input('tokens');
        $tokens = is_array($tokens)
            ? array_values(array_filter(array_map(
                fn ($token) => is_string($token) ? trim($token) : null,
                $tokens
            ), fn ($token) => $token !== null && $token !== ''))
            : null;

        // A choice exercise derives its expected answer from the correct
        // option, so the expression text is stored in exactly one place.
        $expectedAnswer = $request->string('expectedAnswer')->toString();
        $optionExpressionId = $this->correctOptionExpressionId($request);

        if ($optionExpressionId !== null) {
            $expectedAnswer = (string) Expression::whereKey($optionExpressionId)->value('original_text');
        }

        return [
            'lesson_id' => $lessonId,
            'expression_id' => $request->input('expressionId') ?: $optionExpressionId,
            'type' => $request->string('type')->toString(),
            'situation' => $request->input('situation') ?: null,
            'prompt' => $request->input('prompt') ?: null,
            'source_text' => $request->input('sourceText') ?: null,
            'expected_answer' => $expectedAnswer,
            'tokens' => $tokens === [] ? null : $tokens,
            'feedback_correct' => $request->input('feedbackCorrect') ?: null,
            'feedback_retry' => $request->input('feedbackRetry') ?: null,
            'culture_note' => $request->input('cultureNote') ?: null,
            'sort_order' => (int) ($request->input('sortOrder') ?? 0),
            'is_required' => (bool) $request->boolean('isRequired', true),
            'is_published' => (bool) $request->boolean('isPublished', true),
        ];
    }

    /** Expression id of the option marked correct, when options were sent. */
    private function correctOptionExpressionId(LessonPracticeRequest $request): ?int
    {
        $options = $request->input('options');

        if (! is_array($options) || count($options) < 2) {
            return null;
        }

        $correct = collect($options)->first(
            fn ($option) => is_array($option)
                && filter_var($option['isCorrect'] ?? false, FILTER_VALIDATE_BOOLEAN)
                && isset($option['expressionId'])
        );

        return $correct === null ? null : (int) $correct['expressionId'];
    }

    /** Replace the authored answer options of a choice exercise. */
    private function syncPracticeOptions(LessonPractice $practice, LessonPracticeRequest $request): void
    {
        $options = $request->input('options');

        $practice->options()->delete();

        if (! is_array($options) || $options === []) {
            return;
        }

        $seen = [];

        foreach (array_values($options) as $index => $option) {
            if (! is_array($option) || ! isset($option['expressionId'])) {
                continue;
            }

            $expressionId = (int) $option['expressionId'];

            if (isset($seen[$expressionId])) {
                continue;
            }

            $seen[$expressionId] = true;

            $practice->options()->create([
                'expression_id' => $expressionId,
                'is_correct' => filter_var($option['isCorrect'] ?? false, FILTER_VALIDATE_BOOLEAN),
                'sort_order' => $index,
            ]);
        }
    }

    private function payload(LessonRequest $request): array
    {
        return [
            'journey_id' => (int) $request->input('journeyId'),
            'title' => $request->string('title')->toString(),
            'slug' => $request->input('slug') ?: null,
            'order' => (int) ($request->input('order') ?? 0),
            'topic' => $request->input('topic') ?: null,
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

        foreach ($validated['sections'] as $i => $section) {
            if ($section['type'] !== 'knowledge_check') {
                continue;
            }

            $check = validator($section, [
                'content' => ['required', 'string', 'max:10000'],
                'metadata' => ['required', 'array:options,correctOptionId,explanation'],
                'metadata.options' => ['required', 'array', 'list', 'min:2', 'max:4'],
                'metadata.options.*' => ['required', 'array:id,text'],
                'metadata.options.*.id' => ['required', 'string', 'max:32', 'regex:/^[a-zA-Z0-9_-]+$/', 'distinct:strict'],
                'metadata.options.*.text' => ['required', 'string', 'max:1000'],
                'metadata.correctOptionId' => ['required', 'string', Rule::in(collect($section['metadata']['options'] ?? [])->filter(fn ($option) => is_array($option))->pluck('id')->all())],
                'metadata.explanation' => ['required', 'string', 'max:3000'],
            ]);
            if ($check->fails()) {
                $errors = [];
                foreach ($check->errors()->messages() as $key => $messages) {
                    $errors["sections.{$i}.{$key}"] = $messages;
                }
                throw ValidationException::withMessages($errors);
            }
        }

        DB::transaction(function () use ($validated, $lesson) {
            $lesson->sections()->delete();

            foreach ($validated['sections'] as $i => $section) {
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
