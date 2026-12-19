<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\QuizQuestionRequest;
use App\Http\Requests\Admin\QuizRequest;
use App\Http\Resources\AdminQuizQuestionResource;
use App\Http\Resources\AdminQuizResource;
use App\Models\Quiz;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;

class AdminQuizController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $quizzes = Quiz::query()
            ->with(['journey:id,title,slug'])
            ->withCount('questions')
            ->when($request->input('journey_id'), fn ($q, $id) => $q->where('journey_id', $id))
            ->orderBy('id', 'desc')
            ->get();

        return response()->json([
            'data' => $quizzes->map(fn (Quiz $quiz) => [
                'id' => $quiz->id,
                'journeyId' => $quiz->journey_id,
                'journeyTitle' => $quiz->journey?->title,
                'title' => $quiz->title,
                'isPublished' => $quiz->is_published,
                'xpReward' => $quiz->xp_reward,
                'passThreshold' => $quiz->pass_threshold,
                'questionCount' => $quiz->question_count ?? 0,
            ]),
        ]);
    }

    public function store(QuizRequest $request): JsonResponse
    {
        $quiz = Quiz::create($this->payload($request));

        return response()->json([
            'data' => (new AdminQuizResource($quiz))->toArray($request),
            'message' => 'Quiz created.',
        ], 201);
    }

    public function show(Request $request, Quiz $quiz): JsonResponse
    {
        $quiz->load([
            'questions' => fn ($q) => $q->orderBy('order'),
            'questions.options' => fn ($q) => $q->orderBy('sort_order'),
        ])->loadCount('questions');

        return response()->json([
            'data' => (new AdminQuizResource($quiz))->toArray($request),
        ]);
    }

    public function update(QuizRequest $request, Quiz $quiz): JsonResponse
    {
        $quiz->update($this->payload($request));

        return response()->json([
            'data' => (new AdminQuizResource($quiz->fresh()))->toArray($request),
            'message' => 'Quiz updated.',
        ]);
    }

    public function destroy(Request $request, Quiz $quiz): JsonResponse
    {
        $quiz->delete();

        return response()->json(['message' => 'Quiz deleted.'], 204);
    }

    // --- Questions (with nested options) ---------------------------------

    public function storeQuestion(QuizQuestionRequest $request, Quiz $quiz): JsonResponse
    {
        $question = $this->saveQuestion($request, $quiz);

        return response()->json([
            'data' => (new AdminQuizQuestionResource($question))->toArray($request),
            'message' => 'Question added.',
        ], 201);
    }

    public function updateQuestion(QuizQuestionRequest $request, Quiz $quiz, QuizQuestion $question): JsonResponse
    {
        $this->saveQuestion($request, $quiz, $question);

        return response()->json([
            'data' => (new AdminQuizQuestionResource($question->fresh()->load('options')))->toArray($request),
            'message' => 'Question updated.',
        ]);
    }

    public function destroyQuestion(Request $request, Quiz $quiz, QuizQuestion $question): JsonResponse
    {
        $question->delete();

        return response()->json(['message' => 'Question deleted.'], 204);
    }

    private function payload(QuizRequest $request): array
    {
        return [
            'journey_id' => (int) $request->input('journeyId'),
            'title' => $request->string('title')->toString(),
            'description' => $request->input('description'),
            'xp_reward' => (int) ($request->input('xpReward') ?? 0),
            'pass_threshold' => (int) ($request->input('passThreshold') ?? 70),
            'is_published' => (bool) $request->input('isPublished', false),
        ];
    }

    private function saveQuestion(QuizQuestionRequest $request, Quiz $quiz, ?QuizQuestion $question = null): QuizQuestion
    {
        return DB::transaction(function () use ($request, $quiz, $question): QuizQuestion {
            $data = [
                'quiz_id' => $quiz->id,
                'question_text' => $request->input('questionText'),
                'type' => $request->input('type', 'multiple_choice'),
                'audio_url' => $request->input('audioUrl'),
                'order' => (int) ($request->input('order') ?? 0),
            ];

            if ($question) {
                $question->update($data);
            } else {
                $question = QuizQuestion::create($data);
            }

            if ($request->has('options')) {
                $this->syncOptions($question, $request->input('options', []));
            }

            return $question->load('options');
        });
    }

    private function syncOptions(QuizQuestion $question, array $options): void
    {
        $keepIds = [];

        foreach ($options as $index => $optionData) {
            $payload = [
                'question_id' => $question->id,
                'option_text' => $optionData['optionText'],
                'is_correct' => (bool) ($optionData['isCorrect'] ?? false),
                'explanation' => $optionData['explanation'] ?? null,
                'sort_order' => (int) ($optionData['sortOrder'] ?? $index),
            ];

            if (! empty($optionData['id'])) {
                $option = QuizOption::find($optionData['id']);
                if ($option && $option->question_id === $question->id) {
                    $option->update($payload);
                    $keepIds[] = $option->id;

                    continue;
                }
            }

            $created = QuizOption::create($payload);
            $keepIds[] = $created->id;
        }

        // Drop options that were removed in the editor payload.
        QuizOption::where('question_id', $question->id)
            ->whereNotIn('id', $keepIds)
            ->delete();
    }
}
