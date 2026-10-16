<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create($request->validated());
        $user->profile()->create(['preferred_theme' => 'system']);

        $token = $user->createToken('auth-token', expiresAt: now()->addDays(30))->plainTextToken;

        return response()->json([
            'data' => (new UserResource($user->load('profile')))->toArray($request),
            'token' => $token,
            'message' => 'Account created. Welcome to CultureBridge.',
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->email)->first();

        if (! $user || ! $user->password || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $user->createToken('auth-token', expiresAt: now()->addDays(30))->plainTextToken;

        return response()->json([
            'data' => (new UserResource($user->load('profile')))->toArray($request),
            'token' => $token,
            'message' => 'Logged in successfully.',
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'data' => (new UserResource($request->user()->load(['profile', 'cultureInterests'])))->toArray($request),
        ]);
    }
}
