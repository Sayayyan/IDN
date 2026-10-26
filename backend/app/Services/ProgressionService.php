<?php

namespace App\Services;

use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\LessonPractice;
use App\Models\QuizAttempt;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserPracticeProgress;
use App\Models\UserScenarioAttempt;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Centralized, server-authoritative progression engine.
 *
 * Stage rules (MVP flow: Bahan Belajar → Latihan → Simulasi → Kuis):
 *  - practice   unlocked when ALL required published materials are completed
 *  - scenario   unlocked when materials + practice are completed
 *  - quiz       unlocked when materials + practice + scenario are completed
 *  - journey    completed when all four stages are done
 *  - journeys   within a country progress sequentially by sort_order
 *  - culture    path completed when all required journeys are completed
 *
 * All consumers (controllers, resources, policies) MUST read gating state
 * from this service instead of re-deriving it.
 */
class ProgressionService
{
    public function __construct(
        private readonly XpService $xp,
        private readonly ProgressService $progress,
    ) {}

    /** Delegate to the legacy lesson-completion flow (XP once, idempotent). */
    public function completeLesson(User $user, Lesson $lesson): array
    {
        return $this->progress->completeLesson($user, $lesson);
    }

    // ------------------------------------------------------------------
    // Material stage
    // ------------------------------------------------------------------

    /** Required published materials for a journey, ordered. */
    public function requiredMaterials(Journey $journey): Collection
    {
        return $journey->lessons()
            ->published()
            ->where('is_required', true)
            ->ordered()
            ->get();
    }

    /**
     * Material progress for a user on a journey.
     *
     * @return array{requiredTotal:int, requiredCompleted:int, completedTotal:int, percent:int, allRequiredCompleted:bool}
     */
    public function materialProgress(User $user, Journey $journey): array
    {
        $required = $this->requiredMaterials($journey);
        $completedIds = UserLessonProgress::where('user_id', $user->id)
            ->whereIn('lesson_id', $journey->lessons()->pluck('id'))
            ->whereNotNull('completed_at')
            ->pluck('lesson_id')
            ->all();

        $requiredCompleted = $required->filter(fn (Lesson $l) => in_array($l->id, $completedIds))->count();
        $requiredTotal = $required->count();

        return [
            'requiredTotal' => $requiredTotal,
            'requiredCompleted' => $requiredCompleted,
            'completedTotal' => count($completedIds),
            'percent' => $requiredTotal > 0 ? (int) floor(($requiredCompleted / $requiredTotal) * 100) : 100,
            'allRequiredCompleted' => $requiredTotal > 0 ? $requiredCompleted >= $requiredTotal : false,
        ];
    }

    // ------------------------------------------------------------------
    // Stage completion signals
    // ------------------------------------------------------------------

    public function practiceCompleted(User $user, Journey $journey): bool
    {
        $progress = UserJourneyProgress::where('user_id', $user->id)
            ->where('journey_id', $journey->id)
            ->first();

        // Legacy signal (kept so progress recorded before exercises existed
        // is never lost) plus the evidence-based signal below.
        if ($progress?->practice_completed_at !== null) {
            return true;
        }

        $items = $this->practiceItemProgress($user, $journey);

        return $items['total'] > 0 && $items['allCompleted'];
    }

    /**
     * Published, required exercises of a journey's published materials.
     *
     * Exercises a learner cannot answer (a single token, or a choice without
     * exactly one correct option) are left out of the denominator so a
     * mis-authored exercise can never make the practice stage impossible to
     * finish.
     */
    public function requiredPractices(Journey $journey): Collection
    {
        return LessonPractice::published()
            ->where('is_required', true)
            ->whereIn('lesson_id', $journey->lessons()->pluck('id'))
            ->ordered()
            ->get()
            ->filter(fn (LessonPractice $practice): bool => $practice->isPlayable())
            ->values();
    }

    /**
     * Practice item progress for a user on a journey.
     *
     * @return array{total:int, completed:int, percent:int, allCompleted:bool}
     */
    public function practiceItemProgress(User $user, Journey $journey): array
    {
        $practices = $this->requiredPractices($journey);
        $total = $practices->count();

        $completed = $total === 0 ? 0 : UserPracticeProgress::where('user_id', $user->id)
            ->whereNotNull('completed_at')
            ->whereIn('lesson_practice_id', $practices->pluck('id'))
            ->count();

        return [
            'total' => $total,
            'completed' => $completed,
            'percent' => $total > 0 ? (int) floor(($completed / $total) * 100) : 0,
            'allCompleted' => $total > 0 && $completed >= $total,
        ];
    }

    public function scenarioCompleted(User $user, Journey $journey): bool
    {
        return UserScenarioAttempt::where('user_scenario_attempts.user_id', $user->id)
            ->where('is_completed', true)
            ->whereNotNull('completed_at')
            ->whereIn('scenario_id', $journey->scenarios()->where('is_published', true)->pluck('id'))
            ->exists();
    }

    public function quizPassed(User $user, Journey $journey): bool
    {
        $quizIds = $journey->quizzes()->where('is_published', true)->pluck('id');

        return $quizIds->isEmpty()
            ? false
            : QuizAttempt::where('user_id', $user->id)
                ->whereIn('quiz_id', $quizIds)
                ->where('is_passed', true)
                ->whereNotNull('completed_at')
                ->exists();
    }

    // ------------------------------------------------------------------
    // Gating (the single source of truth for stage access)
    // ------------------------------------------------------------------

    /** @return array{materials:bool, practice:bool, scenario:bool, quiz:bool, journeyCompleted:bool} */
    public function stageAccess(User $user, Journey $journey): array
    {
        $materials = $this->materialProgress($user, $journey)['allRequiredCompleted'];
        $practice = $this->practiceCompleted($user, $journey);
        $scenario = $this->scenarioCompleted($user, $journey);
        $quiz = $this->quizPassed($user, $journey);

        return [
            'materials' => true,
            'practice' => $materials,
            'scenario' => $materials && $practice,
            'quiz' => $materials && $practice && $scenario,
            'journeyCompleted' => $materials && $practice && $scenario && $quiz,
        ];
    }

    /**
     * Structured prerequisite rejection. Throws an HttpResponseException with
     * the project's error convention so controllers stay thin.
     */
    public function assertStageUnlocked(User $user, Journey $journey, string $stage): void
    {
        $access = $this->stageAccess($user, $journey);
        $ok = match ($stage) {
            'materials' => true,
            'practice' => $access['practice'],
            'scenario' => $access['scenario'],
            'quiz' => $access['quiz'],
            default => false,
        };

        if ($ok) {
            return;
        }

        // The earliest incomplete stage is what blocks the user.
        $requiredStage = ! $access['practice']
            ? 'materials'
            : (match ($stage) {
                'scenario' => 'practice',
                'quiz' => $this->scenarioCompleted($user, $journey) ? 'practice' : 'scenario',
                default => 'materials',
            });

        abort(response()->json([
            'code' => 'PREREQUISITE_NOT_COMPLETED',
            'message' => 'Complete the previous learning stages to unlock this stage.',
            'required_stage' => $requiredStage,
            'stage_access' => $access,
        ], 403));
    }

    /**
     * Recompute journey completion from all four stages. Called after any
     * stage completes (practice, scenario, quiz). Journey XP is awarded once
     * via the idempotent XP ledger.
     */
    public function refreshJourneyCompletion(User $user, Journey $journey): bool
    {
        $access = $this->stageAccess($user, $journey);
        if (! $access['journeyCompleted']) {
            return false;
        }

        $progress = $this->touchJourney($user, $journey->id);

        if ($progress->status !== UserJourneyProgress::STATUS_COMPLETED) {
            $progress->status = UserJourneyProgress::STATUS_COMPLETED;
            $progress->completed_at = now();
            $progress->save();

            $this->xp->award(
                $user,
                (int) $journey->xp_reward,
                XpService::REASON_JOURNEY_COMPLETED,
                'journey',
                $journey->id,
            );

            $country = $journey->country;
            if ($country !== null && $journey->is_published && $journey->is_required) {
                app(PassportService::class)->awardForCompletion($user, $country);
            }

            return true;
        }

        return false;
    }

    // ------------------------------------------------------------------
    // Journey-level derivation (extends the legacy ProgressService data)
    // ------------------------------------------------------------------

    /**
     * Current stage for the user on a journey, plus per-stage status the UI
     * can render directly on the roadmap.
     *
     * @return array{current:string, stages:array<string, array{status:string, label:string}>}
     */
    public function journeyStages(User $user, Journey $journey): array
    {
        $material = $this->materialProgress($user, $journey);
        $access = $this->stageAccess($user, $journey);
        $practiceItems = $this->practiceItemProgress($user, $journey);

        $stageStatus = function (bool $done, bool $unlocked): string {
            if ($done) {
                return 'done';
            }

            return $unlocked ? 'current' : 'locked';
        };

        $stages = [
            'materials' => [
                'status' => $material['requiredTotal'] > 0 && $material['allRequiredCompleted'] ? 'done' : 'current',
                'detail' => $material['requiredTotal'] > 0
                    ? "{$material['requiredCompleted']} / {$material['requiredTotal']}"
                    : null,
            ],
            'practice' => [
                'status' => $stageStatus($this->practiceCompleted($user, $journey), $access['practice']),
                'detail' => $practiceItems['total'] > 0
                    ? "{$practiceItems['completed']} / {$practiceItems['total']}"
                    : null,
            ],
            'scenario' => [
                'status' => $stageStatus($this->scenarioCompleted($user, $journey), $access['scenario']),
                'detail' => null,
            ],
            'quiz' => [
                'status' => $stageStatus($this->quizPassed($user, $journey), $access['quiz']),
                'detail' => null,
            ],
        ];

        $current = 'materials';
        foreach (['materials', 'practice', 'scenario', 'quiz'] as $key) {
            if ($stages[$key]['status'] !== 'done') {
                $current = $key;
                break;
            }
            $current = 'completed';
        }

        return ['current' => $current, 'stages' => $stages];
    }

    // ------------------------------------------------------------------
    // Practice completion (Word Builder stage)
    // ------------------------------------------------------------------

    /**
     * Record practice completion for a journey. Idempotent; awards XP once.
     * Rule (documented): practice is complete when every required Word
     * Builder item in the journey's practice set has been arranged
     * correctly (evidence-based), or when a journey without exercises was
     * marked complete through the legacy path.
     *
     * @return array{alreadyCompleted:bool, xpAwarded:int}
     */
    public function completePractice(User $user, Journey $journey): array
    {
        return DB::transaction(function () use ($user, $journey): array {
            $journey = Journey::published()->findOrFail($journey->id);

            // Completion must be backed by evidence: every playable required
            // exercise has to be arranged correctly. Journeys without any
            // authored exercises keep the legacy manual completion path.
            $items = $this->practiceItemProgress($user, $journey);
            if ($items['total'] > 0 && ! $items['allCompleted']) {
                abort(response()->json([
                    'code' => 'PRACTICE_INCOMPLETE',
                    'message' => 'Complete every required practice exercise before finishing this stage.',
                    'progress' => $items,
                ], 403));
            }

            $progress = $this->touchJourney($user, $journey->id);

            $alreadyDone = $progress->practice_completed_at !== null;
            $xpAwarded = 0;

            if (! $alreadyDone) {
                $progress->forceFill(['practice_completed_at' => now()])->save();

                $amount = (int) config('gamification.practice_xp', 30);

                if ($this->xp->award($user, $amount, 'practice_completed', 'journey', $journey->id)) {
                    $xpAwarded = $amount;
                }
            }

            $this->refreshJourneyCompletion($user, $journey);

            return ['alreadyCompleted' => $alreadyDone, 'xpAwarded' => $xpAwarded];
        });
    }

    /**
     * Refresh the practice stage after an exercise was graded correct.
     *
     * The stage is only completed once every required exercise has been
     * arranged correctly; the stage XP is still awarded exactly once via
     * completePractice(). Journeys without authored exercises keep the
     * legacy manual completion path.
     *
     * @return array{stageCompleted:bool, alreadyCompleted:bool, xpAwarded:int, progress:array}
     */
    public function syncPracticeStage(User $user, Journey $journey): array
    {
        $progress = $this->practiceItemProgress($user, $journey);

        if (! $progress['allCompleted']) {
            return [
                'stageCompleted' => false,
                'alreadyCompleted' => false,
                'xpAwarded' => 0,
                'progress' => $progress,
            ];
        }

        $result = $this->completePractice($user, $journey);

        return [
            'stageCompleted' => true,
            'alreadyCompleted' => $result['alreadyCompleted'],
            'xpAwarded' => $result['xpAwarded'],
            'progress' => $progress,
        ];
    }

    /** Create-or-touch helper shared with ProgressService semantics. */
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

        if ($progress->status !== UserJourneyProgress::STATUS_COMPLETED) {
            $progress->status = UserJourneyProgress::STATUS_IN_PROGRESS;
        }

        $progress->started_at ??= now();
        $progress->save();

        return $progress;
    }

    // ------------------------------------------------------------------
    // Culture Path (per-country sequential journey progression)
    // ------------------------------------------------------------------

    /** Required published journeys of a country, in admin-controlled order. */
    public function requiredJourneys(Country $country): Collection
    {
        return $country->journeys()
            ->published()
            ->where('is_required', true)
            ->ordered()
            ->get();
    }

    /**
     * Culture Path state for a user on a country.
     *
     * @return array{journeysTotal:int, journeysCompleted:int, percent:int, completed:bool, currentJourney:Journey|null, nextJourney:Journey|null}
     */
    public function culturePathProgress(User $user, Country $country): array
    {
        $journeys = $this->requiredJourneys($country);
        $total = $journeys->count();

        $completedCount = 0;
        $current = null;
        $next = null;

        foreach ($journeys as $journey) {
            $access = $this->stageAccess($user, $journey);
            if ($access['journeyCompleted']) {
                $completedCount++;

                continue;
            }
            if ($current === null) {
                $current = $journey;
            } elseif ($next === null) {
                $next = $journey;
            }
        }

        // Sequential rule: a journey is locked until every earlier required
        // journey is completed. The first non-completed journey is "current".
        $percent = $total > 0 ? (int) floor(($completedCount / $total) * 100) : 0;

        return [
            'journeysTotal' => $total,
            'journeysCompleted' => $completedCount,
            'percent' => $percent,
            'completed' => $total > 0 && $completedCount >= $total,
            'currentJourney' => $current,
            'nextJourney' => $next,
        ];
    }

    // ------------------------------------------------------------------
    // Active Culture
    // ------------------------------------------------------------------

    public function activeCountry(User $user): ?Country
    {
        $profile = $user->profile;

        return $profile?->active_country_id !== null
            ? Country::find($profile->active_country_id)
            : null;
    }

    /**
     * Set the user's active culture. Enforced rules:
     *  - starting a NEW culture is blocked while the active one is incomplete;
     *  - re-selecting the current or a completed culture is always allowed;
     *  - cultures with no published journeys cannot be started.
     */
    public function startCulture(User $user, Country $country): array
    {
        if ($country->journeys()->published()->count() === 0) {
            abort(response()->json([
                'code' => 'CULTURE_UNAVAILABLE',
                'message' => 'This culture has no published journeys yet.',
            ], 422));
        }

        $profile = $user->profile;
        $currentId = $profile?->active_country_id;

        if ($currentId !== null && $currentId !== $country->id) {
            $currentCountry = Country::find($currentId);
            if ($currentCountry !== null) {
                $progress = $this->culturePathProgress($user, $currentCountry);
                if (! $progress['completed']) {
                    abort(response()->json([
                        'code' => 'ACTIVE_CULTURE_NOT_COMPLETED',
                        'message' => 'Finish your current culture path before starting a new one.',
                        'active_country' => ['id' => $currentCountry->id, 'slug' => $currentCountry->slug, 'name' => $currentCountry->name],
                    ], 403));
                }
            }
        }

        if ($currentId !== $country->id) {
            $profile->forceFill(['active_country_id' => $country->id])->save();
        }

        return ['started' => true, 'alreadyActive' => $currentId === $country->id];
    }

    /**
     * Stop a journey without deleting learning history.
     *
     * The progress row becomes `paused`, so the dashboard no longer treats it
     * as the active journey. Every lesson, practice, simulation, and quiz
     * result remains, and the next touch (opening a material or completing a
     * stage) resumes the journey. If this journey belongs to the active
     * culture, the active pointer is cleared so another culture can start.
     *
     * @return array{stopped:bool, alreadyCompleted:bool, journeyId:int, status:?string, activeCultureCleared:bool}
     */
    public function stopJourney(User $user, Journey $journey): array
    {
        $progress = UserJourneyProgress::where('user_id', $user->id)
            ->where('journey_id', $journey->id)
            ->first();

        if ($progress === null) {
            return [
                'stopped' => false,
                'alreadyCompleted' => false,
                'journeyId' => $journey->id,
                'status' => null,
                'activeCultureCleared' => false,
            ];
        }

        if ($progress->status === UserJourneyProgress::STATUS_COMPLETED) {
            return [
                'stopped' => false,
                'alreadyCompleted' => true,
                'journeyId' => $journey->id,
                'status' => $progress->status,
                'activeCultureCleared' => false,
            ];
        }

        $progress->status = UserJourneyProgress::STATUS_PAUSED;
        $progress->save();

        $activeCultureCleared = false;
        $profile = $user->profile()->first();
        if ($profile?->active_country_id !== null
            && (int) $profile->active_country_id === (int) $journey->country_id) {
            $profile->forceFill(['active_country_id' => null])->save();
            $user->setRelation('profile', $profile);
            $activeCultureCleared = true;
        }

        return [
            'stopped' => true,
            'alreadyCompleted' => false,
            'journeyId' => $journey->id,
            'status' => $progress->status,
            'activeCultureCleared' => $activeCultureCleared,
        ];
    }

    /**
     * Leave the active culture path without deleting learning history.
     *
     * The learner keeps every lesson, practice, mission and quiz result; only
     * the active pointer is cleared so another culture can be chosen. Calling
     * this when no culture is active is a safe no-op.
     */
    public function cancelCulture(User $user): ?Country
    {
        $profile = $user->profile;

        if ($profile?->active_country_id === null) {
            return null;
        }

        $country = Country::find($profile->active_country_id);

        $profile->forceFill(['active_country_id' => null])->save();

        return $country;
    }
}
