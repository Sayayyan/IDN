<?php

namespace App\Services;

use App\Models\Country;
use App\Models\Journey;
use App\Models\PassportStamp;
use App\Models\QuizAttempt;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use App\Models\XpTransaction;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

class PassportService
{
    public function __construct(private readonly ProgressionService $progression) {}

    /**
     * Cross-cultural stamps and connections, derived from the challenge
     * completion ledger so they stay backend-authoritative.
     */
    private function crossCulturalSection(User $user): array
    {
        return app(CrossCulturalChallengeService::class)->passportSection($user);
    }

    public function awardForCompletion(User $user, Country $country): void
    {
        if (! Country::published()->whereKey($country->id)->exists()
            || PassportStamp::where('user_id', $user->id)->where('country_id', $country->id)->exists()) {
            return;
        }

        if ($this->progression->culturePathProgress($user, $country)['completed']) {
            $this->insertStamp($user, $country, now());
        }
    }

    private function insertStamp(User $user, Country $country, CarbonInterface $earnedAt): void
    {
        PassportStamp::insertOrIgnore([
            'user_id' => $user->id,
            'country_id' => $country->id,
            'earned_at' => $earnedAt,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    /** Historical stamps require both stored completion and dated evidence for every required stage. */
    private function reconcile(User $user, Country $country): void
    {
        $journeys = $this->progression->requiredJourneys($country);
        if ($journeys->isEmpty()) {
            return;
        }

        $stored = UserJourneyProgress::where('user_id', $user->id)
            ->whereIn('journey_id', $journeys->modelKeys())->get()->keyBy('journey_id');
        $dates = collect();

        foreach ($journeys as $journey) {
            $row = $stored->get($journey->id);
            if ($row?->status !== UserJourneyProgress::STATUS_COMPLETED
                || $row->completed_at === null || $row->practice_completed_at === null) {
                return;
            }

            if (! $this->progression->stageAccess($user, $journey)['journeyCompleted']) {
                return;
            }

            $materialDates = UserLessonProgress::where('user_id', $user->id)
                ->whereIn('lesson_id', $this->progression->requiredMaterials($journey)->modelKeys())
                ->whereNotNull('completed_at')->pluck('completed_at');
            $missionDate = UserScenarioAttempt::where('user_id', $user->id)
                ->whereIn('scenario_id', $journey->scenarios()->where('is_published', true)->pluck('id'))
                ->where('is_completed', true)->whereNotNull('completed_at')->min('completed_at');
            $quizDate = QuizAttempt::where('user_id', $user->id)
                ->whereIn('quiz_id', $journey->quizzes()->where('is_published', true)->pluck('id'))
                ->where('is_passed', true)->whereNotNull('completed_at')->min('completed_at');

            if ($missionDate === null || $quizDate === null) {
                return;
            }

            $dates = $dates->merge($materialDates)->merge([
                $row->completed_at, $row->practice_completed_at, $missionDate, $quizDate,
            ]);
        }

        $earnedAt = $dates->map(fn ($date) => Carbon::parse($date))->sort()->last();
        if ($earnedAt !== null && $earnedAt->lte(now())) {
            $this->insertStamp($user, $country, $earnedAt);
        }
    }

    public function passport(User $user): array
    {
        $user->loadMissing('profile');
        $stamps = PassportStamp::where('user_id', $user->id)->get()->keyBy('country_id');
        $countries = Country::where(function ($query) use ($stamps) {
            $query->where('is_published', true)->orWhereIn('id', $stamps->keys());
        })->orderBy('sort_order')->orderBy('id')->get();
        $requiredTotals = Journey::published()->reorder()->where('is_required', true)
            ->whereIn('country_id', $countries->modelKeys())->selectRaw('country_id, COUNT(*) as total')
            ->groupBy('country_id')->pluck('total', 'country_id');

        $journeys = DB::table('user_journey_progress as p')->join('journeys as j', 'j.id', '=', 'p.journey_id')
            ->where('p.user_id', $user->id)->groupBy('j.country_id')
            ->selectRaw("j.country_id, SUM(CASE WHEN p.status = 'completed' AND p.completed_at IS NOT NULL THEN 1 ELSE 0 END) as completed, SUM(CASE WHEN p.status != 'not_started' THEN 1 ELSE 0 END) as started")
            ->get()->keyBy('country_id');
        $materials = DB::table('user_lesson_progress as p')->join('lessons as l', 'l.id', '=', 'p.lesson_id')
            ->join('journeys as j', 'j.id', '=', 'l.journey_id')->where('p.user_id', $user->id)
            ->groupBy('j.country_id')->selectRaw('j.country_id, COUNT(p.completed_at) as completed')
            ->get()->keyBy('country_id');
        $missions = DB::table('user_scenario_attempts as a')->join('scenarios as s', 's.id', '=', 'a.scenario_id')
            ->join('journeys as j', 'j.id', '=', 's.journey_id')->where('a.user_id', $user->id)
            ->groupBy('j.country_id')
            ->selectRaw('j.country_id, COUNT(DISTINCT CASE WHEN a.is_completed = ? THEN a.scenario_id END) as completed', [true])
            ->get()->keyBy('country_id');
        $quizzes = DB::table('quiz_attempts as a')->join('quizzes as q', 'q.id', '=', 'a.quiz_id')
            ->join('journeys as j', 'j.id', '=', 'q.journey_id')->where('a.user_id', $user->id)
            ->groupBy('j.country_id')
            ->selectRaw('j.country_id, COUNT(DISTINCT CASE WHEN a.is_passed = ? THEN a.quiz_id END) as completed', [true])
            ->get()->keyBy('country_id');
        // Earliest recorded start per country, so the client can show how long a
        // culture path took instead of only the completion moment. We take the
        // first of any stage: journey start, material open, mission, or quiz.
        $journeyStarts = DB::table('user_journey_progress as p')->join('journeys as j', 'j.id', '=', 'p.journey_id')
            ->where('p.user_id', $user->id)->whereNotNull('p.started_at')->groupBy('j.country_id')
            ->selectRaw('j.country_id, MIN(p.started_at) as started_at')->get()->keyBy('country_id');
        $materialStarts = DB::table('user_lesson_progress as p')->join('lessons as l', 'l.id', '=', 'p.lesson_id')
            ->join('journeys as j', 'j.id', '=', 'l.journey_id')->where('p.user_id', $user->id)
            ->whereNotNull('p.started_at')->groupBy('j.country_id')
            ->selectRaw('j.country_id, MIN(p.started_at) as started_at')->get()->keyBy('country_id');
        $missionStarts = DB::table('user_scenario_attempts as a')->join('scenarios as s', 's.id', '=', 'a.scenario_id')
            ->join('journeys as j', 'j.id', '=', 's.journey_id')->where('a.user_id', $user->id)
            ->whereNotNull('a.started_at')->groupBy('j.country_id')
            ->selectRaw('j.country_id, MIN(a.started_at) as started_at')->get()->keyBy('country_id');
        $quizStarts = DB::table('quiz_attempts as a')->join('quizzes as q', 'q.id', '=', 'a.quiz_id')
            ->join('journeys as j', 'j.id', '=', 'q.journey_id')->where('a.user_id', $user->id)
            ->whereNotNull('a.started_at')->groupBy('j.country_id')
            ->selectRaw('j.country_id, MIN(a.started_at) as started_at')->get()->keyBy('country_id');
        $activityCountries = $journeys->where('started', '>', 0)->keys()
            ->merge($materials->keys())->merge($missions->keys())
            ->merge($quizzes->keys())->merge($stamps->keys());
        if ($user->profile?->active_country_id !== null) {
            $activityCountries->push($user->profile->active_country_id);
        }

        $items = [];

        foreach ($countries as $country) {
            $hasActivity = $activityCountries->contains($country->id);
            $progress = $hasActivity
                ? $this->progression->culturePathProgress($user, $country)
                : ['journeysTotal' => (int) $requiredTotals->get($country->id, 0), 'journeysCompleted' => 0, 'percent' => 0, 'completed' => false];
            if (! $stamps->has($country->id) && $progress['completed']) {
                $this->reconcile($user, $country);
            }
            $starts = collect([
                $journeyStarts->get($country->id)?->started_at,
                $materialStarts->get($country->id)?->started_at,
                $missionStarts->get($country->id)?->started_at,
                $quizStarts->get($country->id)?->started_at,
            ])->filter()->map(fn ($date) => Carbon::parse($date));
            $items[] = [
                'country' => ['id' => $country->id, 'name' => $country->name, 'slug' => $country->slug, 'flagEmoji' => $country->flag_emoji],
                'status' => $progress['completed'] ? 'completed' : ($hasActivity ? 'in_progress' : 'not_started'),
                'isActive' => $user->profile?->active_country_id === $country->id,
                'stamp' => null,
                'startedAt' => $starts->isEmpty() ? null : $starts->sort()->first()->toIso8601String(),
                'progress' => array_intersect_key($progress, array_flip(['journeysTotal', 'journeysCompleted', 'percent', 'completed'])),
                'counts' => [
                    'journeysCompleted' => (int) ($journeys->get($country->id)?->completed ?? 0),
                    'materialsCompleted' => (int) ($materials->get($country->id)?->completed ?? 0),
                    'missionsCompleted' => (int) ($missions->get($country->id)?->completed ?? 0),
                    'quizzesPassed' => (int) ($quizzes->get($country->id)?->completed ?? 0),
                ],
                'reviewUrl' => '/explore/'.$country->slug,
            ];
        }

        $stamps = PassportStamp::where('user_id', $user->id)->get()->keyBy('country_id');
        foreach ($items as &$item) {
            $stamp = $stamps->get($item['country']['id']);
            $item['stamp'] = $stamp ? ['earnedAt' => $stamp->earned_at->toIso8601String()] : null;
        }
        unset($item);

        return [
            'summary' => [
                'culturesExplored' => $activityCountries->unique()->count(),
                'culturePathsCompleted' => $stamps->count(),
                'journeysCompleted' => (int) $journeys->sum('completed'),
                'materialsCompleted' => (int) $materials->sum('completed'),
                'missionsCompleted' => (int) $missions->sum('completed'),
                'quizzesPassed' => (int) $quizzes->sum('completed'),
                'totalXp' => max(0, (int) XpTransaction::where('user_id', $user->id)->sum('amount')),
            ],
            'countries' => $items,
            'crossCultural' => $this->crossCulturalSection($user),
        ];
    }
}
