<?php

namespace App\Http\Controllers\Api;

use App\Models\CrossCulturalChallenge;
use App\Services\CrossCulturalChallengeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Validation\Rule;

/**
 * Learner endpoints for the Cross-Cultural Challenge ("Tantangan Lintas
 * Budaya"). Availability and rewards are resolved server-side only.
 */
class CrossCulturalController extends Controller
{
    public function __construct(private readonly CrossCulturalChallengeService $challenges) {}

    /** Landing: published challenges with unlock + completion state. */
    public function index(Request $request): JsonResponse
    {
        return response()->json([
            'data' => [
                'challenges' => $this->challenges->catalogue($request->user(), $this->isId($request)),
            ],
        ]);
    }

    /** Intro screen + player content for one challenge (locked => 403). */
    public function show(Request $request, string $slug): JsonResponse
    {
        return response()->json([
            'data' => $this->challenges->show($request->user(), $slug, $this->isId($request)),
        ]);
    }

    /**
     * Complete a challenge: grades every answer server-side and awards the
     * completion reward exactly once.
     */
    public function complete(Request $request, string $slug): JsonResponse
    {
        $isId = $this->isId($request);
        $challenge = CrossCulturalChallenge::where('slug', $slug)->firstOrFail();

        $validated = $request->validate([
            'answers' => ['required', 'array', 'min:1'],
            'answers.*' => ['integer', Rule::in(
                $challenge->situations()->with('choices')->get()->pluck('choices')->collapse()->pluck('id')
            )],
        ]);

        return response()->json([
            'data' => $this->challenges->complete($request->user(), $challenge, $validated['answers'], $isId),
        ]);
    }

    /** Bilingual resolution mirrors CultureComparisonController (`?locale=`). */
    private function isId(Request $request): bool
    {
        return ($request->query('locale', 'en') ?? 'en') === 'id';
    }
}
