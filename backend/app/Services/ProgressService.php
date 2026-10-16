<?php

namespace App\Services;

use App\Models\Journey;
use App\Models\Lesson;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use Illuminate\Support\Facades\DB;

/**
 * Server-authoritative learning progress.
 *
 * Lesson completion, journey status, and the scores attached to them are
 * always derived on the server. The client may request an action, but it
 * never supplies the resulting state.
 */
class ProgressService
{
    public function __construct(private readonly XpService $xp) {}

    /**
     * Mark a lesson complete for a user.
     *
     * @return array{lessonId: int, alreadyCompleted: bool, journey: UserJourneyProgress, xpAwarded: int}
     */
    public function completeLesson(User $user, Lesson $lesson): array
    {
        return DB::transaction(function () use ($user, $lesson): array {
            $record = UserLessonProgress::firstOrCreate(
                ['user_id' => $user->id, 'lesson_id' => $lesson->id],
                ['completed_at' => now()],
            );

            $alreadyCompleted = ! $record->wasRecentlyCreated;

            $progress = $this->touchJourney($user, $lesson->journey_id);

            // Lesson completion XP is awarded once per lesson, per user.
            $xpAwarded = 0;
            if (! $alreadyCompleted) {
                $award = (int) config('gamification.lesson_xp', 20);
                if ($this->xp->award($user, $award, XpService::REASON_LESSON_COMPLETED, 'lesson', $lesson->id)) {
                    $xpAwarded = $award;
                }
            }

            $this->recalculateJourney($user, $lesson->journey_id);

            return [
                'lessonId' => $lesson->id,
                'alreadyCompleted' => $alreadyCompleted,
                'journey' => $progress->refresh(),
                'xpAwarded' => $xpAwarded,
            ];
        });
    }

    /** Create or return the journey progress row, marking it in progress. */
    public function touchJourney(User $user, int $journeyId): UserJourneyProgress
    {
        $progress = UserJourneyProgress::firstOrNew([
            'user_id' => $user->id,
            'journey_id' => $journeyId,
        ]);

        if (! $progress->exists) {
            $progress->status = UserJourneyProgress::STATUS_IN_PROGRESS;
            $progress->started_at = now();
        }

        if ($progress->status === UserJourneyProgress::STATUS_NOT_STARTED) {
            $progress->status = UserJourneyProgress::STATUS_IN_PROGRESS;
        }

        $progress->started_at ??= now();
        $progress->save();

        return $progress;
    }

    /**
     * Recompute journey completion from lesson rows, and award journey XP once.
     */
    public function recalculateJourney(User $user, int $journeyId): UserJourneyProgress
    {
        $journey = Journey::with('lessons')->findOrFail($journeyId);
        $totalLessons = $journey->lessons->count();

        $completedLessons = UserLessonProgress::where('user_id', $user->id)
            ->whereIn('lesson_id', $journey->lessons->pluck('id'))
            ->count();

        $progress = UserJourneyProgress::firstOrNew([
            'user_id' => $user->id,
            'journey_id' => $journeyId,
        ]);

        $progress->started_at ??= now();

        $allDone = $totalLessons > 0 && $completedLessons >= $totalLessons;

        if ($allDone) {
            if ($progress->status !== UserJourneyProgress::STATUS_COMPLETED) {
                $progress->status = UserJourneyProgress::STATUS_COMPLETED;
                $progress->completed_at = now();

                $this->xp->award(
                    $user,
                    (int) $journey->xp_reward,
                    XpService::REASON_JOURNEY_COMPLETED,
                    'journey',
                    $journey->id,
                );
            }
        } elseif ($progress->status === UserJourneyProgress::STATUS_NOT_STARTED) {
            $progress->status = UserJourneyProgress::STATUS_IN_PROGRESS;
        }

        $progress->save();

        return $progress;
    }

    /**
     * Aggregate view used by the dashboard and Cultural Progress pages.
     *
     * @return array{culturesExplored: int, journeysCompleted: int, journeysInProgress: int, lessonsCompleted: int, totalXp: int, level: int}
     */
    public function summary(User $user): array
    {
        $completed = UserJourneyProgress::where('user_id', $user->id)
            ->where('status', UserJourneyProgress::STATUS_COMPLETED);

        $culturesExplored = UserJourneyProgress::where('user_journey_progress.user_id', $user->id)
            ->join('journeys', 'journeys.id', '=', 'user_journey_progress.journey_id')
            ->distinct()
            ->count('journeys.country_id');

        return [
            'culturesExplored' => $culturesExplored,
            'journeysCompleted' => (clone $completed)->count(),
            'journeysInProgress' => UserJourneyProgress::where('user_id', $user->id)
                ->where('status', UserJourneyProgress::STATUS_IN_PROGRESS)
                ->count(),
            'lessonsCompleted' => UserLessonProgress::where('user_id', $user->id)->count(),
            'totalXp' => (int) $user->xp_total,
            'level' => (int) $user->level,
        ];
    }
}
