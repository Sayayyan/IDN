<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class GoogleAuthController extends Controller
{
    public function authorizationUrl(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'state' => ['required', 'string', 'max:255'],
        ]);

        $google = $this->configuration();

        return response()->json([
            'data' => [
                'url' => 'https://accounts.google.com/o/oauth2/v2/auth?'.http_build_query([
                    'client_id' => $google['client_id'],
                    'redirect_uri' => $google['redirect'],
                    'response_type' => 'code',
                    'scope' => 'openid email profile',
                    'state' => $validated['state'],
                    'prompt' => 'select_account',
                ]),
            ],
        ]);
    }

    public function callback(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:4096'],
        ]);
        $google = $this->configuration();

        try {
            $tokenResponse = Http::asForm()
                ->acceptJson()
                ->timeout(10)
                ->post('https://oauth2.googleapis.com/token', [
                    'code' => $validated['code'],
                    'client_id' => $google['client_id'],
                    'client_secret' => $google['client_secret'],
                    'redirect_uri' => $google['redirect'],
                    'grant_type' => 'authorization_code',
                ]);

            if ($tokenResponse->failed() || ! is_string($tokenResponse->json('access_token'))) {
                return response()->json(['message' => 'Google authentication could not be completed.'], 422);
            }

            $profileResponse = Http::withToken($tokenResponse->json('access_token'))
                ->acceptJson()
                ->timeout(10)
                ->get('https://openidconnect.googleapis.com/v1/userinfo');
        } catch (ConnectionException) {
            return response()->json(['message' => 'Google authentication is temporarily unavailable.'], 503);
        }

        if ($profileResponse->failed()) {
            return response()->json(['message' => 'The Google profile could not be verified.'], 422);
        }

        $googleId = $profileResponse->json('sub');
        $email = $profileResponse->json('email');
        $emailVerified = filter_var($profileResponse->json('email_verified'), FILTER_VALIDATE_BOOL);

        if (! is_string($googleId) || ! is_string($email) || ! $emailVerified) {
            return response()->json(['message' => 'A verified Google email address is required.'], 422);
        }

        $email = Str::lower($email);
        $name = $profileResponse->json('name');
        $avatar = $profileResponse->json('picture');

        $user = DB::transaction(function () use ($googleId, $email, $name, $avatar): User {
            $user = User::where('google_id', $googleId)->first();

            if (! $user) {
                $user = User::where('email', $email)->first();

                if ($user?->google_id && $user->google_id !== $googleId) {
                    throw ValidationException::withMessages([
                        'email' => ['This email is already connected to another Google account.'],
                    ]);
                }
            }

            if (! $user) {
                $user = User::create([
                    'name' => is_string($name) && $name !== '' ? Str::limit($name, 255, '') : Str::before($email, '@'),
                    'email' => $email,
                    'google_id' => $googleId,
                    'password' => Str::random(64),
                    'role' => 'user',
                    'email_verified_at' => now(),
                ]);
            } elseif (! $user->google_id) {
                $user->forceFill([
                    'google_id' => $googleId,
                    'email_verified_at' => $user->email_verified_at ?? now(),
                ])->save();
            }

            $profile = $user->profile()->firstOrCreate([], ['preferred_theme' => 'system']);
            if (is_string($avatar) && $avatar !== '') {
                $profile->forceFill(['avatar_url' => $avatar])->save();
            }

            return $user;
        });

        $token = $user->createToken('google-auth-token', expiresAt: now()->addDays(30))->plainTextToken;

        return response()->json([
            'data' => (new UserResource($user->load('profile')))->toArray($request),
            'token' => $token,
            'message' => 'Authenticated with Google successfully.',
        ]);
    }

    /** @return array{client_id: string, client_secret: string, redirect: string} */
    private function configuration(): array
    {
        $configuration = config('services.google');

        if (! is_array($configuration)
            || ! is_string($configuration['client_id'] ?? null)
            || ! is_string($configuration['client_secret'] ?? null)
            || ! is_string($configuration['redirect'] ?? null)
            || $configuration['client_id'] === ''
            || $configuration['client_secret'] === ''
            || $configuration['redirect'] === '') {
            abort(503, 'Google authentication is not configured.');
        }

        return $configuration;
    }
}
