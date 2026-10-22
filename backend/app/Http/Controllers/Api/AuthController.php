<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create($request->validated());
        $user->profile()->create(['preferred_theme' => 'system']);
        // Hydrate database defaults (role, xp_total, level) before serialising.
        $user->refresh();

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

    /**
     * Request a password reset link. The response is intentionally generic so
     * the endpoint cannot be used to discover which emails have accounts.
     * The configured mailer is reported because it is environment-wide
     * information, not account information.
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate([
            'email' => ['required', 'string', 'email', 'max:255'],
        ]);

        Password::sendResetLink($request->only('email'));

        return response()->json([
            'message' => 'If an account exists for that email, a password reset link has been sent.',
            'data' => ['mailer' => config('mail.default')],
        ]);
    }

    /**
     * Complete a password reset with a broker-issued token, invalidating
     * existing API sessions so old tokens cannot keep using the account.
     */
    public function resetPassword(Request $request): JsonResponse
    {
        $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password): void {
                $user->forceFill([
                    'password' => $password,
                    'remember_token' => Str::random(60),
                ])->save();

                $user->tokens()->delete();

                event(new PasswordReset($user));
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'email' => [__($status)],
            ]);
        }

        return response()->json([
            'message' => 'Your password has been reset. Sign in with your new password.',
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
