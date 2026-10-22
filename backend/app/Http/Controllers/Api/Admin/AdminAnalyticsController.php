<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Achievement;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\QuizAttempt;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use App\Models\XpTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;

class AdminAnalyticsController extends Controller
{
    public function overview(Request $request): JsonResponse
    {
        $totalUsers = User::count();
        $newUsersThisWeek = User::where('created_at', '>=', now()->subDays(7))->count();
        $totalXp = (int) User::sum('xp_total');
        $activeLearners = User::whereHas('lessonProgress')->orWhereHas('journeyProgress')->count();

        $journeysStarted = UserJourneyProgress::count();
        $journeysCompleted = UserJourneyProgress::where('status', 'completed')->count();
        $lessonsCompleted = UserLessonProgress::whereNotNull('completed_at')->count();
        $scenariosCompleted = UserScenarioAttempt::where('is_completed', true)->count();
        $quizzesPassed = QuizAttempt::where('is_passed', true)->count();
        $quizPassRate = QuizAttempt::whereNotNull('completed_at')->count() > 0
            ? (int) round(($quizzesPassed / QuizAttempt::whereNotNull('completed_at')->count()) * 100)
            : 0;

        $achievementsUnlocked = DB::table('user_achievements')->count();

        return response()->json([
            'data' => [
                'users' => [
                    'total' => $totalUsers,
                    'newThisWeek' => $newUsersThisWeek,
                    'activeLearners' => $activeLearners,
                ],
                'content' => [
                    'countries' => Country::count(),
                    'journeys' => Journey::count(),
                    'publishedJourneys' => Journey::where('is_published', true)->count(),
                    'lessons' => Lesson::count(),
                    'achievements' => Achievement::count(),
                ],
                'learning' => [
                    'journeysStarted' => $journeysStarted,
                    'journeysCompleted' => $journeysCompleted,
                    'lessonsCompleted' => $lessonsCompleted,
                    'scenariosCompleted' => $scenariosCompleted,
                    'quizzesPassed' => $quizzesPassed,
                    'quizPassRate' => $quizPassRate,
                ],
                'gamification' => [
                    'totalXp' => $totalXp,
                    'achievementsUnlocked' => $achievementsUnlocked,
                ],
            ],
        ]);
    }

    /** XP awarded per day for the trailing 14 days. */
    public function xpTrend(Request $request): JsonResponse
    {
        $days = (int) ($request->integer('days', 14));
        $days = max(1, min($days, 90));

        $rows = XpTransaction::selectRaw('DATE(created_at) as day, SUM(amount) as total')
            ->where('created_at', '>=', now()->subDays($days)->startOfDay())
            ->groupBy('day')
            ->orderBy('day')
            ->get();

        $byDay = $rows->keyBy('day')->map(fn ($r) => (int) $r->total);

        $series = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $date = now()->subDays($i)->startOfDay();
            $key = $date->toDateString();
            $series[] = [
                'date' => $key,
                'total' => $byDay->get($key, 0),
            ];
        }

        return response()->json(['data' => $series]);
    }

    /** Top journeys by completion count. */
    public function topJourneys(Request $request): JsonResponse
    {
        $rows = UserJourneyProgress::selectRaw('journey_id, COUNT(*) as total')
            ->where('status', 'completed')
            ->groupBy('journey_id')
            ->orderByDesc('total')
            ->limit(10)
            ->get();

        $journeys = Journey::whereIn('id', $rows->pluck('journey_id'))->get()->keyBy('id');

        return response()->json([
            'data' => $rows->map(fn ($r) => [
                'journeyId' => $r->journey_id,
                'journeyTitle' => $journeys->get($r->journey_id)?->title,
                'completions' => (int) $r->total,
            ]),
        ]);
    }
}
