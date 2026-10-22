<?php

namespace App\Services;

use App\Models\Achievement;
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
            'xp_total' => $user->xp_total >= $value,
            'level_reached' => $user->level >= $value,
            default => false,
        };
    }
}
