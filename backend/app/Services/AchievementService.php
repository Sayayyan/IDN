<?php

namespace App\Services;

use App\Models\Achievement;
use App\Models\CrossCulturalCompletion;
use App\Models\QuizAttempt;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use Illuminate\Support\Facades\DB;

/**
 * Achievement unlocks are evaluated on the server from real activity.
 * A client can never claim an achievement directly.
 */
class AchievementService
{
    public function __construct(private readonly XpService $xp) {}

    /**
     * Evaluate every achievement for a user and unlock the ones now satisfied.
     *
     * @return array<int, Achievement> Newly unlocked achievements.
     */
    public function evaluate(User $user): array
    {
        $unlocked = [];

        foreach (Achievement::orderBy('id')->get() as $achievement) {
            if ($user->achievements()->whereKey($achievement->id)->exists()) {
                continue;
            }

            if (! $this->isSatisfied($user, $achievement)) {
                continue;
            }

            DB::transaction(function () use ($user, $achievement): void {
                $user->achievements()->syncWithoutDetaching([
                    $achievement->id => ['unlocked_at' => now()],
                ]);

                $this->xp->award(
                    $user,
                    $achievement->xp_reward,
                    XpService::REASON_ACHIEVEMENT,
                    'achievement',
                    $achievement->id,
                );
            });

            $unlocked[] = $achievement;
        }

        return $unlocked;
    }

    private function isSatisfied(User $user, Achievement $achievement): bool
    {
        $value = $achievement->requirement_value;

        return match ($achievement->requirement_type) {
            'lessons_completed' => UserLessonProgress::where('user_id', $user->id)->whereNotNull('completed_at')->count() >= $value,
            'journeys_completed' => UserJourneyProgress::where('user_id', $user->id)
                ->where('status', UserJourneyProgress::STATUS_COMPLETED)
                ->count() >= $value,
            'scenarios_completed' => UserScenarioAttempt::where('user_id', $user->id)
                ->where('is_completed', true)
                ->count() >= $value,
            'quizzes_passed' => QuizAttempt::where('user_id', $user->id)
                ->where('is_passed', true)
                ->count() >= $value,
            // Cross-cultural challenges count only their published instances.
            'cross_cultural_challenges_completed' => CrossCulturalCompletion::where('user_id', $user->id)
                ->whereHas('challenge', fn ($query) => $query->where('is_published', true))
                ->count() >= $value,
            // Same count logic as the passport country stamp: every published
            // required journey of the country completed. Stays dynamic when a
            // new country is published later.
            'countries_completed' => $this->completedCountryCount($user) >= $value,
            'xp_total' => $user->xp_total >= $value,
            'level_reached' => $user->level >= $value,
            default => false,
        };
    }

    /**
     * Countries whose published required journeys are all completed,
     * mirroring ProgressionService::culturePathProgress()->completed.
     */
    private function completedCountryCount(User $user): int
    {
        return app(CrossCulturalChallengeService::class)->completedCountries($user)->count();
    }
}
