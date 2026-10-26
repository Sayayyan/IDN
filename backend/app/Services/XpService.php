<?php

namespace App\Services;

use App\Models\User;
use App\Models\XpTransaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Authoritative XP ledger.
 *
 * XP is never trusted from the client. Every award is recorded as an
 * immutable transaction, and the user's aggregate is recalculated from
 * the ledger so the numbers can always be audited and repaired.
 */
class XpService
{
    /** XP required to advance one additional level grows by this amount per level. */
    public const LEVEL_STEP = 100;

    /** Hard ceiling on XP a single account can earn within one calendar day. */
    public const DAILY_CAP = 2000;

    /** XP reasons that must never be awarded twice for the same source. */
    public const REASON_LESSON_COMPLETED = 'lesson_completed';

    public const REASON_JOURNEY_COMPLETED = 'journey_completed';

    public const REASON_QUIZ_PASSED = 'quiz_passed';

    public const REASON_SCENARIO_COMPLETED = 'scenario_completed';

    public const REASON_CROSS_CULTURAL_COMPLETED = 'cross_cultural_completed';

    public const REASON_PRACTICE_ITEM_COMPLETED = 'practice_item_completed';

    public const REASON_ACHIEVEMENT = 'achievement';

    /**
     * Award XP exactly once for a given (reason, source) pair.
     *
     * Returns true when the award was recorded, false when it was a
     * duplicate or the daily cap was already reached.
     */
    public function award(
        User $user,
        int $amount,
        string $reason,
        ?string $sourceType = null,
        ?int $sourceId = null,
    ): bool {
        if ($amount <= 0) {
            return false;
        }

        return DB::transaction(function () use ($user, $amount, $reason, $sourceType, $sourceId): bool {
            User::whereKey($user->id)->lockForUpdate()->firstOrFail();

            $alreadyRecorded = XpTransaction::where('user_id', $user->id)
                ->where('reason', $reason)
                ->where('source_type', $sourceType)
                ->where('source_id', $sourceId)
                ->exists();

            if ($alreadyRecorded) {
                return false;
            }

            $earnedToday = (int) XpTransaction::where('user_id', $user->id)
                ->where('created_at', '>=', now()->startOfDay())
                ->sum('amount');

            if ($earnedToday >= self::DAILY_CAP) {
                Log::info('XP daily cap reached', ['user_id' => $user->id, 'reason' => $reason]);

                return false;
            }

            $granted = min($amount, self::DAILY_CAP - $earnedToday);

            XpTransaction::create([
                'user_id' => $user->id,
                'amount' => $granted,
                'reason' => $reason,
                'source_type' => $sourceType,
                'source_id' => $sourceId,
            ]);

            $this->syncUserAggregate($user);

            return true;
        });
    }

    /**
     * Recalculate xp_total and level from the ledger. Safe to call repeatedly.
     */
    public function syncUserAggregate(User $user): void
    {
        $total = (int) XpTransaction::where('user_id', $user->id)->sum('amount');

        $user->forceFill([
            'xp_total' => max(0, $total),
            'level' => $this->levelForXp(max(0, $total)),
        ])->save();
    }

    /** Level derived purely from cumulative XP. */
    public function levelForXp(int $xp): int
    {
        $level = 1;
        while ($xp >= $this->xpForLevel($level + 1)) {
            $level++;
        }

        return $level;
    }

    /** Cumulative XP required to reach the given level. Level 1 starts at 0. */
    public function xpForLevel(int $level): int
    {
        if ($level <= 1) {
            return 0;
        }

        return (int) (self::LEVEL_STEP * ($level - 1) * $level / 2);
    }

    /**
     * Describe progress inside the current level, for progress bars.
     *
     * `title` is the explorer name of the level (config-driven, localized by
     * the client) and `nextTitle` is the name the learner is working toward.
     *
     * @return array{level: int, current: int, required: int, percent: int, title: string, nextTitle: string}
     */
    public function levelProgress(int $xp): array
    {
        $level = $this->levelForXp($xp);
        $floor = $this->xpForLevel($level);
        $ceiling = $this->xpForLevel($level + 1);
        $span = max(1, $ceiling - $floor);

        return [
            'level' => $level,
            'current' => $xp - $floor,
            'required' => $span,
            'percent' => (int) round((($xp - $floor) / $span) * 100),
            'title' => $this->levelTitle($level),
            'nextTitle' => $this->levelTitle($level + 1),
        ];
    }

    /**
     * Explorer title for a level. Levels beyond the configured list keep the
     * highest title so the label never disappears as XP keeps growing.
     */
    public function levelTitle(int $level): string
    {
        /** @var array<int, string> $titles */
        $titles = (array) config('gamification.level_titles', []);

        if ($titles === []) {
            return 'Level '.$level;
        }

        if (isset($titles[$level])) {
            return (string) $titles[$level];
        }

        return (string) end($titles);
    }
}
