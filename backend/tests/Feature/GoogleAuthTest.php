<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config()->set('services.google', [
            'client_id' => 'test-client-id',
            'client_secret' => 'test-client-secret',
            'redirect' => 'http://localhost:3000/api/auth/google',
        ]);
    }

    public function test_it_returns_a_google_authorization_url(): void
    {
        $response = $this->getJson('/api/auth/google/authorization-url?state=secure-state');

        $response->assertOk()
            ->assertJsonPath('data.url', fn (string $url): bool => str_starts_with($url, 'https://accounts.google.com/o/oauth2/v2/auth?')
                && str_contains($url, 'client_id=test-client-id')
                && str_contains($url, 'state=secure-state')
            );
    }

    public function test_google_callback_creates_a_user_profile_and_sanctum_token(): void
    {
        Http::fake([
            'https://oauth2.googleapis.com/token' => Http::response(['access_token' => 'google-access-token']),
            'https://openidconnect.googleapis.com/v1/userinfo' => Http::response([
                'sub' => 'google-user-123',
                'email' => 'learner@example.com',
                'email_verified' => true,
                'name' => 'Google Learner',
                'picture' => 'https://example.com/avatar.jpg',
            ]),
        ]);

        $response = $this->postJson('/api/auth/google/callback', ['code' => 'authorization-code']);

        $response->assertOk()
            ->assertJsonPath('data.email', 'learner@example.com')
            ->assertJsonPath('data.role', 'user')
            ->assertJsonPath('data.profile.avatarUrl', 'https://example.com/avatar.jpg')
            ->assertJsonStructure(['token']);

        $this->assertDatabaseHas('users', [
            'email' => 'learner@example.com',
            'google_id' => 'google-user-123',
        ]);
        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_google_callback_links_an_existing_email_without_changing_its_role(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@example.com',
            'role' => 'admin',
            'google_id' => null,
        ]);
        $admin->profile()->create(['preferred_theme' => 'system']);

        Http::fake([
            'https://oauth2.googleapis.com/token' => Http::response(['access_token' => 'google-access-token']),
            'https://openidconnect.googleapis.com/v1/userinfo' => Http::response([
                'sub' => 'google-admin-123',
                'email' => 'admin@example.com',
                'email_verified' => true,
                'name' => 'Admin',
            ]),
        ]);

        $response = $this->postJson('/api/auth/google/callback', ['code' => 'authorization-code']);

        $response->assertOk()->assertJsonPath('data.role', 'admin');
        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'google_id' => 'google-admin-123',
            'role' => 'admin',
        ]);
    }

    public function test_google_callback_rejects_an_unverified_email(): void
    {
        Http::fake([
            'https://oauth2.googleapis.com/token' => Http::response(['access_token' => 'google-access-token']),
            'https://openidconnect.googleapis.com/v1/userinfo' => Http::response([
                'sub' => 'google-user-123',
                'email' => 'unverified@example.com',
                'email_verified' => false,
            ]),
        ]);

        $this->postJson('/api/auth/google/callback', ['code' => 'authorization-code'])
            ->assertUnprocessable();

        $this->assertDatabaseCount('users', 0);
    }
}
