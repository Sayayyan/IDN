<?php

namespace App\Services;

use App\Http\Resources\AchievementResource;
use App\Http\Resources\ScenarioChoiceResource;
use App\Http\Resources\ScenarioSituationResource;
use App\Models\ScenarioChoice;
use App\Models\User;
use App\Models\UserScenarioAttempt;
use App\Models\XpTransaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ScenarioAttemptService
{
    private const SCENARIO_XP = 80;

    public function __construct(
        private readonly XpService $xp,
        private readonly AchievementService $achievements,
        private readonly ProgressionService $progression,
    ) {}

    public function submit(User $user, UserScenarioAttempt $attempt, int $choiceId, ?string $requestKey): array
    {
        abort_unless($attempt->user_id === $user->id, 403);

        return DB::transaction(function () use ($user, $attempt, $choiceId, $requestKey): array {
            $user = User::whereKey($user->id)->lockForUpdate()->firstOrFail();
            $attempt = UserScenarioAttempt::whereKey($attempt->id)->lockForUpdate()->firstOrFail();
            abort_unless($attempt->user_id === $user->id, 403);
            $attempt->setRelation('scenario', $attempt->scenario()->published()->firstOrFail());

            if ($requestKey !== null) {
                $previous = $attempt->choices()->where('request_key', $requestKey)->first();
                if ($previous) {
                    if ($previous->choice_id !== $choiceId) {
                        throw ValidationException::withMessages(['request_key' => 'This request key was already used for a different choice.']);
                    }

                    return $this->choicePayload($attempt, $previous->choice, $user, true);
                }
            }

            if ($attempt->is_completed) {
                throw ValidationException::withMessages(['attempt' => 'This attempt is already completed.']);
            }

            $choice = ScenarioChoice::with(['situation.scenario.journey', 'nextSituation.choices', 'relatedLesson'])->findOrFail($choiceId);
            if ($choice->situation_id !== $attempt->currentSituation()?->id
                || $choice->situation->scenario_id !== $attempt->scenario_id) {
                throw ValidationException::withMessages(['choice_id' => 'This choice does not belong to the current situation.']);
            }

            if ($choice->next_situation_id !== null && $choice->nextSituation?->scenario_id !== $attempt->scenario_id) {
                throw ValidationException::withMessages(['choice_id' => 'The next situation must belong to this scenario.']);
            }

            $attempt->choices()->create([
                'situation_id' => $choice->situation_id,
                'choice_id' => $choice->id,
                'request_key' => $requestKey,
            ]);

            foreach (['communication', 'respect', 'adaptability', 'cultural_knowledge'] as $dimension) {
                $column = $dimension.'_score';
                $attempt->{$column} += max(0, $choice->{$dimension.'_impact'});
                if ($attempt->{$column} > 65535) {
                    throw ValidationException::withMessages(['choice_id' => 'This attempt has reached the score limit.']);
                }
            }
            $attempt->save();

            $rewards = [];
            if ($choice->next_situation_id === null) {
                $rewards = $this->finish($user, $attempt);
            }

            return array_merge($this->choicePayload($attempt, $choice, $user), $rewards);
        }, 3);
    }

    public function complete(User $user, UserScenarioAttempt $attempt): array
    {
        abort_unless($attempt->user_id === $user->id, 403);

        return DB::transaction(function () use ($user, $attempt): array {
            $user = User::whereKey($user->id)->lockForUpdate()->firstOrFail();
            $attempt = UserScenarioAttempt::whereKey($attempt->id)->lockForUpdate()->firstOrFail();
            abort_unless($attempt->user_id === $user->id, 403);
            $attempt->setRelation('scenario', $attempt->scenario()->published()->firstOrFail());

            $last = $attempt->choices()->orderByDesc('selected_at')->orderByDesc('id')->with('choice.situation')->first();
            if (! $last || ! $last->choice || $last->choice->next_situation_id !== null
                || $last->choice->situation->scenario_id !== $attempt->scenario_id) {
                throw ValidationException::withMessages(['attempt' => 'Reach the end of the scenario before completing this attempt.']);
            }

            $rewards = $attempt->is_completed ? $this->rewardState($user) : $this->finish($user, $attempt);

            return array_merge($attempt->scores(), [
                'attemptId' => $attempt->id,
                'scores' => $attempt->scores(),
                'isCompleted' => $attempt->is_completed,
                'completedAt' => $attempt->completed_at,
            ], $rewards);
        }, 3);
    }

    private function choicePayload(UserScenarioAttempt $attempt, ScenarioChoice $choice, User $user, bool $replayed = false): array
    {
        $choice->loadMissing(['nextSituation.choices', 'relatedLesson', 'situation.scenario.journey']);

        return array_merge([
            'attemptId' => $attempt->id,
            'choice' => (new ScenarioChoiceResource($choice))->withFeedback(),
            'isLast' => $choice->next_situation_id === null,
            'nextSituation' => $choice->nextSituation?->scenario_id === $attempt->scenario_id
                ? new ScenarioSituationResource($choice->nextSituation) : null,
            'scores' => $attempt->scores(),
            'isCompleted' => $attempt->is_completed,
            'completedAt' => $attempt->completed_at,
            'replayed' => $replayed,
        ], $this->rewardState($user));
    }

    private function finish(User $user, UserScenarioAttempt $attempt): array
    {
        $attempt->update(['is_completed' => true, 'completed_at' => now()]);

        $awarded = $this->xp->award($user, self::SCENARIO_XP, XpService::REASON_SCENARIO_COMPLETED, 'scenario', $attempt->scenario_id);
        $xpAwarded = $awarded ? (int) XpTransaction::where('user_id', $user->id)
            ->where('reason', XpService::REASON_SCENARIO_COMPLETED)
            ->where('source_type', 'scenario')->where('source_id', $attempt->scenario_id)->value('amount') : 0;

        if ($attempt->scenario->journey) {
            $this->progression->refreshJourneyCompletion($user, $attempt->scenario->journey);
        }

        $unlocked = $this->achievements->evaluate($user);
        $user->refresh();

        return array_merge($this->rewardState($user), [
            'xpAwarded' => $xpAwarded,
            'unlockedAchievements' => AchievementResource::collection($unlocked),
        ]);
    }

    private function rewardState(User $user): array
    {
        return [
            'xpAwarded' => 0,
            'xpTotal' => $user->xp_total,
            'level' => $user->level,
            'levelProgress' => $this->xp->levelProgress($user->xp_total),
            'unlockedAchievements' => [],
        ];
    }
}
