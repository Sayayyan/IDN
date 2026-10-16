<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CountryController;
use App\Http\Controllers\Api\GoogleAuthController;
use App\Http\Controllers\Api\JourneyController;
use App\Http\Controllers\Api\MeController;
use App\Http\Controllers\Api\ScenarioController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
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

Route::get('scenarios/{scenario}', [ScenarioController::class, 'show']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('scenarios/{scenario}/attempts', [ScenarioController::class, 'startAttempt']);
    Route::post('scenarios/attempts/{attempt}/choices', [ScenarioController::class, 'submitChoice'])->name('api.scenarios.attempts.choices');
    Route::post('scenarios/attempts/{attempt}/complete', [ScenarioController::class, 'completeAttempt']);

    Route::get('me/profile', [MeController::class, 'profile']);
    Route::post('me/onboarding', [MeController::class, 'onboarding']);
});
