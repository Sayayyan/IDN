<?php

namespace App\Services;

use App\Models\Achievement;
use App\Models\Country;
use App\Models\CrossCulturalChallenge;
use App\Models\CrossCulturalChoice;
use App\Models\CrossCulturalCompletion;
use App\Models\CrossCulturalSituation;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Cross-Cultural Challenge orchestration.
 *
 * Answers are graded server-side against the challenge content; rewards
 * (completion + XP) are awarded exactly once via CrossCulturalCompletion
 * and the XP ledger. Availability is derived from authoritative Culture
 * Path completion, never from client state.
 */
class CrossCulturalChallengeService
{
    public const DEFAULT_XP = 150;

    public function __construct(private readonly ProgressionService $progression) {}

    /** Bilingual pick with the same `*_id` fallback as culture comparison. */
    private function pick(bool $isId, ?string $base, ?string $id): ?string
    {
        if ($isId && (($id ?? '') !== '')) {
            return $id;
        }

        return $base;
    }

    /** @return array{id: int, name: string, slug: string, flagEmoji: ?string}|null */
    private function countryPayload(?Country $country): ?array
    {
        if ($country === null) {
            return null;
        }

        return [
            'id' => $country->id,
            'name' => $country->name,
            'slug' => $country->slug,
            'flagEmoji' => $country->flag_emoji,
        ];
    }

    // ------------------------------------------------------------------
    // Availability
    // ------------------------------------------------------------------

    /**
     * Published cultures whose Culture Path is fully completed.
     *
     * @return Collection<int, Country>
     */
    public function completedCountries(User $user): Collection
    {
        return Country::published()->get()
            ->filter(fn (Country $country) => $this->progression->culturePathProgress($user, $country)['completed'])
            ->values();
    }

    /**
     * A challenge is unlocked once the Culture Path of BOTH paired countries
     * is completed. Core learning is never locked by this rule.
     */
    public function isUnlocked(User $user, CrossCulturalChallenge $challenge): bool
    {
        $completedCountryIds = $this->completedCountries($user)->pluck('id')->map(fn ($id) => (int) $id)->all();

        return in_array((int) $challenge->country_a_id, $completedCountryIds, true)
            && in_array((int) $challenge->country_b_id, $completedCountryIds, true);
    }

    /**
     * Landing data: every published challenge with availability and per-country state.
     *
     * @return array<int, array<string, mixed>>
     */
    public function catalogue(User $user, bool $isId = false): array
    {
        $completedCountryIds = $this->completedCountries($user)->pluck('id')->map(fn ($id) => (int) $id)->all();
        $completions = CrossCulturalCompletion::where('user_id', $user->id)
            ->get()->keyBy('challenge_id');

        return CrossCulturalChallenge::published()
            ->ordered()
            ->with(['countryA:id,name,slug,flag_emoji', 'countryB:id,name,slug,flag_emoji'])
            ->withCount('situations')
            ->get()
            ->map(function (CrossCulturalChallenge $challenge) use ($completedCountryIds, $isId, $completions): array {
                $unlocked = in_array((int) $challenge->country_a_id, $completedCountryIds, true)
                    && in_array((int) $challenge->country_b_id, $completedCountryIds, true);
                $completed = $completions->has($challenge->id);

                return [
                    'id' => $challenge->id,
                    'slug' => $challenge->slug,
                    'title' => $this->pick($isId, $challenge->title, $challenge->title_id),
                    'titleId' => $challenge->title_id,
                    'description' => $this->pick($isId, $challenge->description, $challenge->description_id),
                    'category' => $challenge->category,
                    'difficulty' => $challenge->difficulty,
                    'xpReward' => (int) config('gamification.cross_cultural_xp', self::DEFAULT_XP),
                    'countryA' => $this->countryPayload($challenge->countryA),
                    'countryB' => $this->countryPayload($challenge->countryB),
                    'countryAComplete' => in_array((int) $challenge->country_a_id, $completedCountryIds, true),
                    'countryBComplete' => in_array((int) $challenge->country_b_id, $completedCountryIds, true),
                    'unlocked' => $unlocked,
                    'status' => $completed ? 'completed' : ($unlocked ? 'available' : 'locked'),
                    'completedAt' => $completions->get($challenge->id)?->completed_at,
                    'estimatedMinutes' => $challenge->estimated_minutes,
                    'situationCount' => $challenge->situations_count,
                ];
            })
            ->all();
    }

    /**
     * Full challenge payload for the player. Locked challenges are rejected;
     * core learning is never locked by this.
     *
     * @return array<string, mixed>
     */
    public function show(User $user, string $slug, bool $isId = false): array
    {
        $challenge = CrossCulturalChallenge::published()
            ->where('slug', $slug)
            ->with(['countryA:id,name,slug,flag_emoji', 'countryB:id,name,slug,flag_emoji'])
            ->firstOrFail();

        $completedCountryIds = $this->completedCountries($user)->pluck('id')->map(fn ($id) => (int) $id)->all();
        $unlocked = in_array((int) $challenge->country_a_id, $completedCountryIds, true)
            && in_array((int) $challenge->country_b_id, $completedCountryIds, true);

        if (! $unlocked) {
            abort(response()->json([
                'code' => 'CHALLENGE_LOCKED',
                'message' => 'Complete the Culture Path of both paired countries to unlock this challenge.',
                'requiredCountryIds' => [(int) $challenge->country_a_id, (int) $challenge->country_b_id],
            ], 403));
        }

        $completion = CrossCulturalCompletion::where('user_id', $user->id)
            ->where('challenge_id', $challenge->id)->first();

        return [
            'id' => $challenge->id,
            'slug' => $challenge->slug,
            'title' => $this->pick($isId, $challenge->title, $challenge->title_id),
            'description' => $this->pick($isId, $challenge->description, $challenge->description_id),
            'category' => $challenge->category,
            'difficulty' => $challenge->difficulty,
            'countryA' => $this->countryPayload($challenge->countryA),
            'countryB' => $this->countryPayload($challenge->countryB),
            'estimatedMinutes' => $challenge->estimated_minutes,
            'completedAt' => $completion?->completed_at,
            'situations' => $this->situationsFor($challenge, $isId),
        ];
    }

    // ------------------------------------------------------------------
    // Completion + rewards
    // ------------------------------------------------------------------

    /**
     * Grade answers authoritatively, record completion once, award XP once.
     *
     * @param  array<int, int|string>  $choiceIds  One choice id per situation.
     * @return array<string, mixed>
     */
    public function complete(User $user, CrossCulturalChallenge $challenge, array $choiceIds, bool $isId = false): array
    {
        $challenge = $this->assertUnlockable($user, $challenge);
        $situations = $challenge->situations()
            ->with(['choices' => fn ($q) => $q->orderBy('sort_order')->orderBy('id')])
            ->orderBy('order')->orderBy('id')
            ->get();

        // challengeId => situationId map, so a choice can be validated as
        // belonging to this challenge without trusting any client input.
        $choicesBySituation = [];
        foreach ($situations as $situation) {
            $choicesBySituation[$situation->id] = $situation->choices
                ->mapWithKeys(fn (CrossCulturalChoice $choice) => [(int) $choice->id => $choice])->all();
        }

        $answers = [];
        foreach ($choiceIds as $raw) {
            $choiceId = (int) $raw;
            $situationId = null;
            foreach ($choicesBySituation as $candidateId => $choices) {
                if (array_key_exists($choiceId, $choices)) {
                    $situationId = (int) $candidateId;

                    break;
                }
            }

            if ($situationId === null || isset($answers[$situationId])) {
                abort(response()->json([
                    'code' => 'INVALID_ANSWER',
                    'message' => 'Every situation must be answered exactly once with one of its own choices.',
                ], 422));
            }

            $answers[$situationId] = $choicesBySituation[$situationId][$choiceId];
        }

        if (count($answers) !== count($choicesBySituation)) {
            abort(response()->json([
                'code' => 'ANSWERS_INCOMPLETE',
                'message' => 'Answer every situation before completing the challenge.',
            ], 422));
        }

        return DB::transaction(function () use ($user, $challenge, $answers, $isId): array {
            $completion = CrossCulturalCompletion::firstOrNew([
                'user_id' => $user->id,
                'challenge_id' => $challenge->id,
            ]);

            $alreadyCompleted = $completion->exists;
            $xpAwarded = 0;

            if (! $alreadyCompleted) {
                $completion->completed_at = now();
                $completion->save();

                $amount = (int) config('gamification.cross_cultural_xp', self::DEFAULT_XP);
                $awarded = app(XpService::class)->award(
                    $user,
                    $amount,
                    XpService::REASON_CROSS_CULTURAL_COMPLETED,
                    'cross_cultural_challenge',
                    $challenge->id,
                );

                if ($awarded) {
                    $xpAwarded = $amount;
                }
            }

            $unlocked = app(AchievementService::class)->evaluate($user);

            return $this->resultPayload($user, $challenge, $answers, $xpAwarded, $unlocked, $alreadyCompleted, $isId);
        });
    }

    /** @return CrossCulturalChallenge Published + unlocked challenge. */
    private function assertUnlockable(User $user, CrossCulturalChallenge $challenge): CrossCulturalChallenge
    {
        $challenge = CrossCulturalChallenge::published()
            ->whereKey($challenge->id)
            ->with(['countryA:id,name,slug,flag_emoji', 'countryB:id,name,slug,flag_emoji'])
            ->firstOrFail();

        if (! $this->isUnlocked($user, $challenge)) {
            abort(response()->json([
                'code' => 'CHALLENGE_LOCKED',
                'message' => 'Complete the Culture Path of both paired countries to unlock this challenge.',
            ], 403));
        }

        return $challenge;
    }

    /**
     * Results per situation plus the learner-facing strengths/revisit groups.
     *
     * @param  array<int, CrossCulturalChoice>  $answers
     * @param  array<int, Achievement>  $unlocked
     */
    private function resultPayload(User $user, CrossCulturalChallenge $challenge, array $answers, int $xpAwarded, array $unlocked, bool $alreadyCompleted, bool $isId = false): array
    {
        $mastered = [];
        $revisit = [];
        $situations = [];

        $challenge->situations()
            ->with(['choices' => fn ($q) => $q->orderBy('sort_order')->orderBy('id')])
            ->orderBy('order')->orderBy('id')
            ->get()
            ->each(function (CrossCulturalSituation $situation) use (&$situations, &$mastered, &$revisit, $answers, $isId): void {
                $choice = $answers[$situation->id] ?? null;
                if ($choice === null) {
                    return;
                }

                $topic = $this->pick($isId, $situation->title, $situation->title_id)
                    ?: (($isId ? 'Situasi ' : 'Situation ').$situation->order);

                if ($choice->suitability === CrossCulturalChoice::SUITABILITY_HIGHLY) {
                    $mastered[] = $topic !== '' ? $topic : null;
                } else {
                    $revisit[] = $topic !== '' ? $topic : null;
                }

                $situations[] = [
                    'id' => $situation->id,
                    'title' => $this->pick($isId, $situation->title, $situation->title_id),
                    'relatedTopic' => $situation->related_topic,
                    'choiceId' => $choice->id,
                    'choiceText' => $this->pick($isId, $choice->text, $choice->text_id),
                    'suitability' => $choice->suitability,
                    'feedback' => $this->pick($isId, $choice->feedback, $choice->feedback_id),
                    'culturalReason' => $this->pick($isId, $choice->cultural_reason, $choice->cultural_reason_id),
                    'cultureAContext' => $this->pick($isId, $situation->culture_a_context, $situation->culture_a_context_id),
                    'cultureBContext' => $this->pick($isId, $situation->culture_b_context, $situation->culture_b_context_id),
                    'note' => $this->pick($isId, $situation->note, $situation->note_id),
                ];
            });

        return array_merge($this->rewardState($user), [
            'challengeId' => $challenge->id,
            'slug' => $challenge->slug,
            'title' => $this->pick($isId, $challenge->title, $challenge->title_id),
            'countryA' => $this->countryPayload($challenge->countryA),
            'countryB' => $this->countryPayload($challenge->countryB),
            'mastered' => array_values(array_filter($mastered, fn ($t) => $t !== null)),
            'revisit' => array_values(array_filter($revisit, fn ($t) => $t !== null)),
            'situations' => $situations,
            'alreadyCompleted' => $alreadyCompleted,
            'completedAt' => CrossCulturalCompletion::where('user_id', $user->id)
                ->where('challenge_id', $challenge->id)->value('completed_at'),
            'xpAwarded' => $xpAwarded,
            'unlockedAchievements' => $unlocked,
        ]);
    }

    private function rewardState(User $user): array
    {
        $user->refresh();

        return [
            'xpTotal' => $user->xp_total,
            'level' => $user->level,
            'levelProgress' => app(XpService::class)->levelProgress($user->xp_total),
            'unlockedAchievements' => [],
        ];
    }

    // ------------------------------------------------------------------
    // Shared loaders
    // ------------------------------------------------------------------

    /**
     * Situations with their choices for the player. Feedback is part of the
     * learning content for every option; completion + XP remain the only
     * server-authoritative rewards.
     *
     * @return array<int, array<string, mixed>>
     */
    private function situationsFor(CrossCulturalChallenge $challenge, bool $isId = false): array
    {
        return $challenge->situations()
            ->with(['choices' => fn ($q) => $q->orderBy('sort_order')->orderBy('id')])
            ->orderBy('order')->orderBy('id')
            ->get()
            ->map(fn (CrossCulturalSituation $situation): array => [
                'id' => $situation->id,
                'title' => $this->pick($isId, $situation->title, $situation->title_id),
                'situation' => $this->pick($isId, $situation->situation, $situation->situation_id),
                'learningObjective' => $situation->learning_objective,
                'relatedTopic' => $situation->related_topic,
                'cultureAContext' => $this->pick($isId, $situation->culture_a_context, $situation->culture_a_context_id),
                'cultureBContext' => $this->pick($isId, $situation->culture_b_context, $situation->culture_b_context_id),
                'note' => $this->pick($isId, $situation->note, $situation->note_id),
                'choices' => $situation->choices->map(fn (CrossCulturalChoice $choice): array => [
                    'id' => $choice->id,
                    'text' => $this->pick($isId, $choice->text, $choice->text_id),
                    'suitability' => $choice->suitability,
                    'feedback' => $this->pick($isId, $choice->feedback, $choice->feedback_id),
                    'culturalReason' => $this->pick($isId, $choice->cultural_reason, $choice->cultural_reason_id),
                ])->all(),
            ])->all();
    }

    // ------------------------------------------------------------------
    // Passport data
    // ------------------------------------------------------------------

    /**
     * Cross-cultural stamps, unlocked-but-open challenges and map nodes.
     *
     * @return array<string, mixed>
     */
    public function passportSection(User $user): array
    {
        $completedCountryIds = $this->completedCountries($user)->pluck('id')->map(fn ($id) => (int) $id)->all();

        $stamps = CrossCulturalCompletion::where('user_id', $user->id)
            ->get(['challenge_id', 'completed_at']);

        $challenges = CrossCulturalChallenge::published()
            ->ordered()
            ->with(['countryA:id,name,slug,flag_emoji', 'countryB:id,name,slug,flag_emoji'])
            ->get()
            ->keyBy('id');

        $stamped = [];
        $available = [];

        foreach ($challenges as $challenge) {
            $completion = $stamps->firstWhere('challenge_id', $challenge->id);
            $pair = [
                'id' => $challenge->id,
                'slug' => $challenge->slug,
                'title' => $challenge->title,
                'titleId' => $challenge->title_id,
                'countryA' => $this->countryPayload($challenge->countryA),
                'countryB' => $this->countryPayload($challenge->countryB),
            ];

            if ($completion !== null) {
                $stamped[] = ['completedAt' => $completion->completed_at] + $pair;

                continue;
            }

            if (in_array((int) $challenge->country_a_id, $completedCountryIds, true)
                && in_array((int) $challenge->country_b_id, $completedCountryIds, true)) {
                $available[] = $pair;
            }
        }

        return [
            'stamps' => $stamped,
            'available' => $available,
            'nodes' => Country::published()->whereIn('id', $completedCountryIds)->ordered()->get()
                ->map(fn (Country $country): array => [
                    'id' => $country->id,
                    'name' => $country->name,
                    'slug' => $country->slug,
                    'flagEmoji' => $country->flag_emoji,
                ])->all(),
        ];
    }
}
