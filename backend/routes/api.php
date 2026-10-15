<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CountryController;
use App\Http\Controllers\Api\JourneyController;
use App\Http\Controllers\Api\MeController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::get('me', [AuthController::class, 'me'])->middleware('auth:sanctum');
});

Route::get('countries', [CountryController::class, 'index']);
Route::get('countries/{country}', [CountryController::class, 'show']);

Route::get('journeys', [JourneyController::class, 'index']);
Route::get('journeys/{journey}', [JourneyController::class, 'show']);
Route::get('journeys/{journey}/lessons', [JourneyController::class, 'lessons']);
Route::get('journeys/{journey}/lessons/{lesson}', [JourneyController::class, 'lesson']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('me/profile', [MeController::class, 'profile']);
    Route::post('me/onboarding', [MeController::class, 'onboarding']);
});
