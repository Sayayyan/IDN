<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword as ResetPasswordNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $email = 'learner@example.test'): User
    {
        $user = User::factory()->create(['email' => $email, 'password' => 'old-password']);
        $user->profile()->create(['onboarding_completed' => true]);

        return $user;
    }

    public function test_forgot_password_sends_a_broker_link_and_never_reveals_account_existence(): void
    {
        Notification::fake();
        $user = $this->user();

        $known = $this->postJson('/api/auth/forgot-password', ['email' => $user->email]);
        $unknown = $this->postJson('/api/auth/forgot-password', ['email' => 'absent@example.test']);

        $known->assertOk()->assertJsonPath('data.mailer', config('mail.default'));
        $unknown->assertOk()->assertJsonPath('data.mailer', config('mail.default'));
        $this->assertSame($known->json('message'), $unknown->json('message'));
        Notification::assertSentTo($user, ResetPasswordNotification::class);
        $this->assertDatabaseCount('password_reset_tokens', 1);
    }

    public function test_forgot_password_validates_the_email_field(): void
    {
        $this->postJson('/api/auth/forgot-password', ['email' => 'not-an-email'])
            ->assertStatus(422)->assertJsonValidationErrors('email');
        $this->postJson('/api/auth/forgot-password', [])->assertStatus(422);
    }

    public function test_password_reset_notification_links_to_the_frontend_route(): void
    {
        $user = $this->user();
        $notification = new ResetPasswordNotification(Password::broker()->createToken($user));

        $mail = $notification->toMail($user);

        $this->assertStringStartsWith(
            rtrim((string) config('app.frontend_url'), '/').'/reset-password?token=',
            $mail->actionUrl
        );
        $this->assertStringContainsString('email='.urlencode($user->email), $mail->actionUrl);
    }

    public function test_reset_password_stores_a_hashed_password_and_revokes_old_sessions(): void
    {
        $user = $this->user();
        $existingToken = $user->createToken('auth-token', expiresAt: now()->addDays(30))->plainTextToken;
        $token = Password::broker()->createToken($user);

        $this->postJson('/api/auth/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'brand-new-password',
            'password_confirmation' => 'brand-new-password',
        ])->assertOk();

        $this->assertTrue(Hash::check('brand-new-password', $user->fresh()->password));
        $this->assertFalse(Hash::check('old-password', $user->fresh()->password));
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => $user->email]);
        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->withToken($existingToken)->getJson('/api/auth/me')->assertUnauthorized();
        $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'brand-new-password'])
            ->assertOk()->assertJsonStructure(['token']);
    }

    public function test_reset_password_rejects_invalid_token_and_weak_or_unconfirmed_passwords(): void
    {
        $user = $this->user();

        $this->postJson('/api/auth/reset-password', [
            'token' => 'invalid-token',
            'email' => $user->email,
            'password' => 'brand-new-password',
            'password_confirmation' => 'brand-new-password',
        ])->assertStatus(422)->assertJsonValidationErrors('email');

        $token = Password::broker()->createToken($user);

        $this->postJson('/api/auth/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'short',
            'password_confirmation' => 'short',
        ])->assertStatus(422)->assertJsonValidationErrors('password');

        $this->postJson('/api/auth/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'brand-new-password',
            'password_confirmation' => 'different-password',
        ])->assertStatus(422)->assertJsonValidationErrors('password');

        $this->assertTrue(Hash::check('old-password', $user->fresh()->password));
        $this->assertDatabaseHas('password_reset_tokens', ['email' => $user->email]);
    }

    public function test_reset_password_requires_an_existing_account_and_all_fields(): void
    {
        $this->postJson('/api/auth/reset-password', [])
            ->assertStatus(422)->assertJsonValidationErrors(['token', 'email', 'password']);

        $user = $this->user();
        $token = Password::broker()->createToken($user);

        $this->postJson('/api/auth/reset-password', [
            'token' => $token,
            'email' => 'someone-else@example.test',
            'password' => 'brand-new-password',
            'password_confirmation' => 'brand-new-password',
        ])->assertStatus(422)->assertJsonValidationErrors('email');
    }
}
