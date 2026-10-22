<?php

namespace App\Services;

use App\Models\Journey;
use App\Models\User;
use App\Models\UserJourneyProgress;

class RecommendationService
{
    /** @var array<string, list<string>> */
    private const GOAL_CATEGORIES = [
        'study' => ['school-life'],
        'travel' => ['dining', 'shopping'],
        'friends' => ['first-meeting', 'visiting-someone', 'everyday-communication'],
        'cultural_exploration' => ['dining', 'visiting-someone'],
    ];

    public function __construct(private readonly ProgressionService $progression) {}

    /**
     * @return array{learningGoal: ?string, items: list<array{journey: Journey, reasons: list<string>, goal: ?string, actionUrl: string, action: string}>}
     */
    public function forUser(User $user): array
    {
        $user->loadMissing(['profile', 'cultureInterests']);
        $goal = $user->profile?->learning_goal;
        $interestIds = $user->cultureInterests->modelKeys();
        $active = $this->progression->activeCountry($user);
        $paths = [];
        if ($active) {
            $paths[$active->id] = $this->progression->culturePathProgress($user, $active);
        }
        $activeIncomplete = $active && ! $paths[$active->id]['completed'];
        $currentId = $activeIncomplete ? $paths[$active->id]['currentJourney']?->id : null;
        $progress = UserJourneyProgress::where('user_id', $user->id)->get()->keyBy('journey_id');

        $journeys = Journey::published()->ordered()
            ->whereHas('country', fn ($query) => $query->where('is_published', true))
            ->when($activeIncomplete, fn ($query) => $query->where('country_id', $active->id))
            ->with(['country', 'category'])
            ->withCount(['lessons' => fn ($query) => $query->where('is_published', true)])
            ->get();

        $items = [];
        foreach ($journeys as $journey) {
            $row = $progress->get($journey->id);
            if ($row?->status === UserJourneyProgress::STATUS_COMPLETED
                || $this->progression->stageAccess($user, $journey)['journeyCompleted']) {
                continue;
            }

            $paths[$journey->country_id] ??= $this->progression->culturePathProgress($user, $journey->country);
            $pathCurrentId = $paths[$journey->country_id]['currentJourney']?->id;
            $locked = $journey->is_required && $pathCurrentId !== $journey->id;
            $continuing = $row?->status === UserJourneyProgress::STATUS_IN_PROGRESS;
            $action = $locked ? 'preview' : ($continuing ? 'continue' : 'start');
            $matchesGoal = in_array($journey->category?->slug, self::GOAL_CATEGORIES[$goal] ?? [], true);
            $matchesInterest = in_array($journey->country_id, $interestIds, true);
            $isActive = $active?->id === $journey->country_id;
            $reasons = [];
            if ($isActive) {
                $reasons[] = 'active_culture';
            }
            if ($matchesGoal) {
                $reasons[] = 'learning_goal';
            }
            if ($matchesInterest) {
                $reasons[] = 'culture_interest';
            }

            $items[] = [
                'journey' => $journey,
                'reasons' => $reasons ?: ['explore'],
                'goal' => $matchesGoal ? $goal : null,
                'actionUrl' => $this->actionUrl($user, $journey, $action),
                'action' => $action,
            ];
        }

        usort($items, fn (array $a, array $b): int => [
            $a['journey']->id === $currentId ? 0 : 1,
            $a['action'] === 'continue' ? 0 : 1,
            $a['goal'] !== null ? 0 : 1,
            in_array('culture_interest', $a['reasons'], true) ? 0 : 1,
            $a['journey']->sort_order,
            $a['journey']->id,
        ] <=> [
            $b['journey']->id === $currentId ? 0 : 1,
            $b['action'] === 'continue' ? 0 : 1,
            $b['goal'] !== null ? 0 : 1,
            in_array('culture_interest', $b['reasons'], true) ? 0 : 1,
            $b['journey']->sort_order,
            $b['journey']->id,
        ]);

        return ['learningGoal' => $goal, 'items' => $items];
    }

    private function actionUrl(User $user, Journey $journey, string $action): string
    {
        $base = '/journeys/'.rawurlencode($journey->slug);
        if ($action !== 'continue') {
            return $base;
        }

        return $base.match ($this->progression->journeyStages($user, $journey)['current']) {
            'materials' => '/materials',
            'practice' => '/practice',
            'quiz' => '/quiz',
            default => '',
        };
    }
}
