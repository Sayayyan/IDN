<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\CrossCulturalChallengeRequest;
use App\Http\Requests\Admin\CrossCulturalChoiceRequest;
use App\Http\Requests\Admin\CrossCulturalSituationRequest;
use App\Http\Resources\AdminCrossCulturalChallengeResource;
use App\Http\Resources\AdminCrossCulturalChoiceResource;
use App\Http\Resources\AdminCrossCulturalSituationResource;
use App\Models\CrossCulturalChallenge;
use App\Models\CrossCulturalChoice;
use App\Models\CrossCulturalSituation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;

/**
 * Admin management for the Cross-Cultural Challenge, following the nested
 * question/choice pattern of the existing scenario and quiz managers.
 */
class AdminCrossCulturalController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $challenges = CrossCulturalChallenge::query()
            ->with(['countryA:id,name,slug,flag_emoji', 'countryB:id,name,slug,flag_emoji'])
            ->withCount('situations')
            ->orderBy('id', 'desc')
            ->get();

        return response()->json([
            'data' => AdminCrossCulturalChallengeResource::collection($challenges),
        ]);
    }

    public function store(CrossCulturalChallengeRequest $request): JsonResponse
    {
        $challenge = $this->saveChallenge($request);

        return response()->json([
            'data' => new AdminCrossCulturalChallengeResource($challenge->loadCount('situations')),
            'message' => 'Challenge created.',
        ], 201);
    }

    public function show(Request $request, CrossCulturalChallenge $challenge): JsonResponse
    {
        $challenge->load(['countryA', 'countryB'])
            ->load(['situations' => fn ($q) => $q->orderBy('order')->orderBy('id')->with(['choices' => fn ($c) => $c->orderBy('sort_order')->orderBy('id')])])
            ->loadCount('situations');

        return response()->json([
            'data' => new AdminCrossCulturalChallengeResource($challenge),
        ]);
    }

    public function update(CrossCulturalChallengeRequest $request, CrossCulturalChallenge $challenge): JsonResponse
    {
        $challenge = $this->saveChallenge($request, $challenge);

        return response()->json([
            'data' => new AdminCrossCulturalChallengeResource($challenge->fresh()->loadCount('situations')),
            'message' => 'Challenge updated.',
        ]);
    }

    public function destroy(Request $request, CrossCulturalChallenge $challenge): JsonResponse
    {
        $challenge->delete();

        return response()->json(null, 204);
    }

    // --- Situations ------------------------------------------------------

    public function storeSituation(CrossCulturalSituationRequest $request, CrossCulturalChallenge $challenge): JsonResponse
    {
        $situation = $this->saveSituation($request, $challenge);

        return response()->json([
            'data' => new AdminCrossCulturalSituationResource($situation),
            'message' => 'Situation added.',
        ], 201);
    }

    public function updateSituation(CrossCulturalSituationRequest $request, CrossCulturalChallenge $challenge, CrossCulturalSituation $situation): JsonResponse
    {
        abort_unless($situation->challenge_id === $challenge->id, 404);
        $this->saveSituation($request, $challenge, $situation);

        return response()->json([
            'data' => new AdminCrossCulturalSituationResource($situation->fresh()),
            'message' => 'Situation updated.',
        ]);
    }

    public function destroySituation(CrossCulturalChallenge $challenge, CrossCulturalSituation $situation): JsonResponse
    {
        abort_unless($situation->challenge_id === $challenge->id, 404);
        $situation->delete();

        return response()->json(null, 204);
    }

    // --- Choices ---------------------------------------------------------

    public function storeChoice(CrossCulturalChoiceRequest $request, CrossCulturalChallenge $challenge, CrossCulturalSituation $situation): JsonResponse
    {
        abort_unless($situation->challenge_id === $challenge->id, 404);
        $choice = $this->saveChoice($request, $situation);

        return response()->json([
            'data' => new AdminCrossCulturalChoiceResource($choice),
            'message' => 'Choice added.',
        ], 201);
    }

    public function updateChoice(CrossCulturalChoiceRequest $request, CrossCulturalChallenge $challenge, CrossCulturalSituation $situation, CrossCulturalChoice $choice): JsonResponse
    {
        abort_unless($situation->challenge_id === $challenge->id && $choice->situation_id === $situation->id, 404);
        $this->saveChoice($request, $situation, $choice);

        return response()->json([
            'data' => new AdminCrossCulturalChoiceResource($choice->fresh()),
            'message' => 'Choice updated.',
        ]);
    }

    public function destroyChoice(CrossCulturalChallenge $challenge, CrossCulturalSituation $situation, CrossCulturalChoice $choice): JsonResponse
    {
        abort_unless($situation->challenge_id === $challenge->id && $choice->situation_id === $situation->id, 404);
        $choice->delete();

        return response()->json(null, 204);
    }

    // --- helpers ---------------------------------------------------------

    private function saveChallenge(CrossCulturalChallengeRequest $request, ?CrossCulturalChallenge $challenge = null): CrossCulturalChallenge
    {
        return DB::transaction(function () use ($request, $challenge): CrossCulturalChallenge {
            $attributes = $request->attributesForModel();

            if ($challenge) {
                $challenge->update($attributes);
            } else {
                $challenge = CrossCulturalChallenge::create($attributes);
            }

            // Publication safety: unpublishable content never enters the
            // learner catalogue. Throwing rolls the whole update back.
            if ($challenge->is_published) {
                $issues = $this->publicationIssues($challenge);

                if ($issues !== []) {
                    abort(response()->json([
                        'code' => 'CHALLENGE_NOT_READY',
                        'message' => 'The challenge cannot be published yet. Complete at least three situations with their choices and explanations.',
                        'issues' => $issues,
                    ], 422));
                }
            }

            return $challenge;
        });
    }

    private function saveSituation(CrossCulturalSituationRequest $request, CrossCulturalChallenge $challenge, ?CrossCulturalSituation $situation = null): CrossCulturalSituation
    {
        $attributes = ['challenge_id' => $challenge->id] + $request->attributesForModel();

        if ($situation) {
            $situation->update($attributes);

            return $situation;
        }

        return CrossCulturalSituation::create($attributes);
    }

    private function saveChoice(CrossCulturalChoiceRequest $request, CrossCulturalSituation $situation, ?CrossCulturalChoice $choice = null): CrossCulturalChoice
    {
        $attributes = ['situation_id' => $situation->id] + $request->attributesForModel();

        if ($choice) {
            $choice->update($attributes);

            return $choice;
        }

        return CrossCulturalChoice::create($attributes);
    }

    /**
     * Publication safety: a challenge is publishable only with complete,
     * meaningful, bilingual-ready content. Returns human-readable issues.
     *
     * @return array<int, string>
     */
    private function publicationIssues(CrossCulturalChallenge $challenge): array
    {
        $issues = [];

        $challenge->load(['situations.choices', 'countryA', 'countryB']);

        if (! $challenge->country_a_id || ! $challenge->country_b_id || ! $challenge->countryA || ! $challenge->countryB) {
            $issues[] = 'Both countries must be selected (and they must be different).';
        }

        if ($challenge->countryA && ! $challenge->countryA->is_published) {
            $issues[] = "Country '{$challenge->countryA->name}' is not published.";
        }

        if ($challenge->countryB && ! $challenge->countryB->is_published) {
            $issues[] = "Country '{$challenge->countryB->name}' is not published.";
        }

        if (trim((string) $challenge->title) === '' || trim((string) $challenge->description) === '') {
            $issues[] = 'Title and description are required.';
        }

        $situations = $challenge->situations->filter(fn (CrossCulturalSituation $s) => trim((string) $s->situation) !== '');
        if ($situations->count() < 3) {
            $issues[] = 'At least three situations with story text are required.';
        }

        foreach ($situations as $situation) {
            $number = $situation->order;
            $choices = $situation->choices;

            if ($choices->count() < 2) {
                $issues[] = "Situation {$number} needs at least two choices.";

                continue;
            }

            foreach ($choices as $choice) {
                if (trim((string) $choice->feedback) === '') {
                    $issues[] = "Situation {$number}: every choice needs feedback explaining why.";

                    break;
                }
            }
        }

        return array_values(array_unique($issues));
    }
}
