<?php

use App\Http\Controllers\Api\AchievementController;
use App\Http\Controllers\Api\Admin\AdminAchievementController;
use App\Http\Controllers\Api\Admin\AdminAnalyticsController;
use App\Http\Controllers\Api\Admin\AdminCategoryController;
use App\Http\Controllers\Api\Admin\AdminComparisonEntryController;
use App\Http\Controllers\Api\Admin\AdminComparisonTopicController;
use App\Http\Controllers\Api\Admin\AdminCountryController;
use App\Http\Controllers\Api\Admin\AdminCrossCulturalController;
use App\Http\Controllers\Api\Admin\AdminJourneyController;
use App\Http\Controllers\Api\Admin\AdminLessonController;
use App\Http\Controllers\Api\Admin\AdminQuizController;
use App\Http\Controllers\Api\Admin\AdminScenarioController;
use App\Http\Controllers\Api\Admin\AdminUserController;
use App\Http\Controllers\Api\Admin\AdminXpRulesController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CountryController;
use App\Http\Controllers\Api\CrossCulturalController;
use App\Http\Controllers\Api\CultureComparisonController;
use App\Http\Controllers\Api\CulturePathController;
use App\Http\Controllers\Api\DailyExpressionController;
use App\Http\Controllers\Api\GoogleAuthController;
use App\Http\Controllers\Api\JourneyController;
use App\Http\Controllers\Api\KnowledgeCheckController;
use App\Http\Controllers\Api\LearningMaterialController;
use App\Http\Controllers\Api\MasteryController;
use App\Http\Controllers\Api\MeController;
use App\Http\Controllers\Api\MissionHistoryController;
use App\Http\Controllers\Api\PassportController;
use App\Http\Controllers\Api\PracticeController;
use App\Http\Controllers\Api\ProgressController;
use App\Http\Controllers\Api\QuizController;
use App\Http\Controllers\Api\RecommendationController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\ScenarioController;
use App\Http\Controllers\Api\TeamController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:5,1');
    Route::post('reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1');
    Route::get('google/authorization-url', [GoogleAuthController::class, 'authorizationUrl'])->middleware('throttle:20,1');
    Route::post('google/callback', [GoogleAuthController::class, 'callback'])->middleware('throttle:10,1');
    Route::post('logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::get('me', [AuthController::class, 'me'])->middleware('auth:sanctum');
});

Route::get('countries', [CountryController::class, 'index']);
Route::get('countries/{slug}', [CountryController::class, 'show']);

Route::get('journeys', [JourneyController::class, 'index']);
Route::get('journeys/{slug}', [JourneyController::class, 'show']);
Route::get('journeys/{slug}/lessons', [JourneyController::class, 'lessons']);
Route::get('journeys/{slug}/lessons/{lessonId}', [JourneyController::class, 'lesson']);
Route::get('journeys/{slug}/quiz', [QuizController::class, 'forJourney']);
Route::get('scenarios/attempts/{attempt}', [ScenarioController::class, 'showAttempt'])
    ->middleware('auth:sanctum')->name('api.scenarios.attempts.show');
Route::get('scenarios/{scenario}', [ScenarioController::class, 'show'])->name('api.scenarios.show');

Route::get('quizzes/{quiz}', [QuizController::class, 'show']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('scenarios/{scenario}/attempts', [ScenarioController::class, 'startAttempt']);
    Route::post('scenarios/attempts/{attempt}/choices', [ScenarioController::class, 'submitChoice'])->name('api.scenarios.attempts.choices');
    Route::post('scenarios/attempts/{attempt}/complete', [ScenarioController::class, 'completeAttempt']);

    Route::get('me/mission-attempts', [MissionHistoryController::class, 'index']);
    Route::get('culture-comparison', [CultureComparisonController::class, 'index']);

    // Cross-Cultural Challenge, backend-authoritative unlock and rewards.
    Route::get('cross-cultural', [CrossCulturalController::class, 'index']);
    Route::get('cross-cultural/{slug}', [CrossCulturalController::class, 'show']);
    Route::post('cross-cultural/{slug}/complete', [CrossCulturalController::class, 'complete']);
    Route::get('me/passport', [PassportController::class, 'index']);
    Route::get('me/profile', [MeController::class, 'profile']);
    Route::get('me/activity', [MeController::class, 'activity']);
    Route::get('me/review', [ReviewController::class, 'index']);
    Route::get('me/mastery', [MasteryController::class, 'index']);
    Route::get('me/recommendations', [RecommendationController::class, 'index']);
    Route::post('me/onboarding', [MeController::class, 'onboarding']);

    // Quiz attempts, scoring happens on the server.
    Route::post('quizzes/{quiz}/attempts', [QuizController::class, 'startAttempt']);
    Route::post('quizzes/attempts/{attempt}/submit', [QuizController::class, 'submit']);

    // Learning progress, server-authoritative.
    Route::get('me/progress', [ProgressController::class, 'index']);
    Route::get('me/learning-progress', [ProgressController::class, 'learningProgress']);
    Route::get('me/progress/journeys/{journey}', [ProgressController::class, 'journey']);
    Route::delete('journeys/{journey}/stop', [ProgressController::class, 'stopJourney']);
    Route::post('lessons/{lesson}/complete', [ProgressController::class, 'completeLesson']);
    Route::get('me/quiz-attempts', [ProgressController::class, 'quizAttempts']);

    // Learning materials (Bahan Belajar), gated reading stage.
    Route::get('journeys/{slug}/materials', [LearningMaterialController::class, 'index']);
    Route::get('journeys/{slug}/materials/{material}', [LearningMaterialController::class, 'show']);
    Route::post('materials/{material}/checks/{section}', [KnowledgeCheckController::class, 'submit']);
    Route::post('materials/{lesson}/start', [LearningMaterialController::class, 'start']);
    Route::post('materials/{lesson}/complete', [LearningMaterialController::class, 'complete']);

    // Practice stage (Word Builder), completion is a prerequisite for scenario.
    Route::get('journeys/{slug}/practice', [PracticeController::class, 'show']);
    Route::post('practices/{practice}/attempts', [PracticeController::class, 'submit'])->middleware('throttle:60,1');
    Route::post('journeys/{journey}/practice/complete', [LearningMaterialController::class, 'completePractice']);

    // Culture Path / Active Culture.
    Route::get('me/culture-path', [CulturePathController::class, 'show']);
    Route::delete('cultures/active', [CulturePathController::class, 'cancel']);
    Route::post('cultures/{country}/start', [CulturePathController::class, 'start']);

    // Team Board, cross-school teams ranked by members' XP.
    Route::get('teams', [TeamController::class, 'index']);
    Route::post('teams', [TeamController::class, 'store'])->middleware('throttle:10,1');
    Route::post('teams/{team}/join', [TeamController::class, 'join'])->middleware('throttle:20,1');
    Route::delete('teams/membership', [TeamController::class, 'leave']);

    // Expression of the day.
    Route::get('expressions/daily', [DailyExpressionController::class, 'show']);

    // Achievements.
    Route::get('me/achievements', [AchievementController::class, 'index']);
    Route::get('me/achievements/unlocked', [AchievementController::class, 'unlocked']);
});

// Admin CMS, restricted to administrators.
Route::prefix('admin')->middleware(['auth:sanctum', 'admin'])->name('admin.')->group(function () {
    Route::get('analytics/overview', [AdminAnalyticsController::class, 'overview']);
    Route::get('analytics/xp-trend', [AdminAnalyticsController::class, 'xpTrend']);
    Route::get('analytics/top-journeys', [AdminAnalyticsController::class, 'topJourneys']);

    Route::get('xp-rules', [AdminXpRulesController::class, 'index']);

    Route::get('achievements', [AdminAchievementController::class, 'index']);

    Route::apiResource('countries', AdminCountryController::class);
    Route::apiResource('categories', AdminCategoryController::class)->except(['show']);
    Route::apiResource('comparison-topics', AdminComparisonTopicController::class);
    Route::apiResource('comparison-entries', AdminComparisonEntryController::class);
    Route::apiResource('cross-cultural-challenges', AdminCrossCulturalController::class)
        ->parameters(['cross-cultural-challenges' => 'challenge']);
    Route::post('cross-cultural-challenges/{challenge}/situations', [AdminCrossCulturalController::class, 'storeSituation']);
    Route::put('cross-cultural-challenges/{challenge}/situations/{situation}', [AdminCrossCulturalController::class, 'updateSituation']);
    Route::delete('cross-cultural-challenges/{challenge}/situations/{situation}', [AdminCrossCulturalController::class, 'destroySituation']);
    Route::post('cross-cultural-challenges/{challenge}/situations/{situation}/choices', [AdminCrossCulturalController::class, 'storeChoice']);
    Route::put('cross-cultural-challenges/{challenge}/situations/{situation}/choices/{choice}', [AdminCrossCulturalController::class, 'updateChoice']);
    Route::delete('cross-cultural-challenges/{challenge}/situations/{situation}/choices/{choice}', [AdminCrossCulturalController::class, 'destroyChoice']);
    Route::apiResource('journeys', AdminJourneyController::class);
    Route::apiResource('lessons', AdminLessonController::class);
    Route::put('lessons/{lesson}/sections', [AdminLessonController::class, 'syncSections']);

    // Lesson expressions and culture insights.
    Route::post('lessons/{lesson}/expressions', [AdminLessonController::class, 'storeExpression']);
    Route::put('lessons/{lesson}/expressions/{expression}', [AdminLessonController::class, 'updateExpression']);
    Route::delete('lessons/{lesson}/expressions/{expression}', [AdminLessonController::class, 'destroyExpression']);
    Route::post('lessons/{lesson}/insights', [AdminLessonController::class, 'storeInsight']);
    Route::put('lessons/{lesson}/insights/{insight}', [AdminLessonController::class, 'updateInsight']);
    Route::delete('lessons/{lesson}/insights/{insight}', [AdminLessonController::class, 'destroyInsight']);
    Route::post('lessons/{lesson}/practices', [AdminLessonController::class, 'storePractice']);
    Route::put('lessons/{lesson}/practices/{practice}', [AdminLessonController::class, 'updatePractice']);
    Route::delete('lessons/{lesson}/practices/{practice}', [AdminLessonController::class, 'destroyPractice']);

    // Scenarios with nested situations and choices.
    Route::apiResource('scenarios', AdminScenarioController::class);
    Route::post('scenarios/{scenario}/situations', [AdminScenarioController::class, 'storeSituation']);
    Route::put('scenarios/{scenario}/situations/{situation}', [AdminScenarioController::class, 'updateSituation']);
    Route::delete('scenarios/{scenario}/situations/{situation}', [AdminScenarioController::class, 'destroySituation']);
    Route::post('scenarios/{scenario}/situations/{situation}/choices', [AdminScenarioController::class, 'storeChoice']);
    Route::put('scenarios/{scenario}/situations/{situation}/choices/{choice}', [AdminScenarioController::class, 'updateChoice']);
    Route::delete('scenarios/{scenario}/situations/{situation}/choices/{choice}', [AdminScenarioController::class, 'destroyChoice']);

    // Quizzes with nested questions.
    Route::apiResource('quizzes', AdminQuizController::class);
    Route::post('quizzes/{quiz}/questions', [AdminQuizController::class, 'storeQuestion']);
    Route::put('quizzes/{quiz}/questions/{question}', [AdminQuizController::class, 'updateQuestion']);
    Route::delete('quizzes/{quiz}/questions/{question}', [AdminQuizController::class, 'destroyQuestion']);

    // Users.
    Route::get('users', [AdminUserController::class, 'index']);
    Route::get('users/{user}', [AdminUserController::class, 'show']);
    Route::patch('users/{user}', [AdminUserController::class, 'update']);
    Route::delete('users/{user}', [AdminUserController::class, 'destroy']);
    Route::post('users/{user}/recalculate-xp', [AdminUserController::class, 'recalculateXp']);
});
