<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_api_requests_return_json_401_instead_of_a_debug_500(): void
    {
        $response = $this->get('/api/admin/users');

        $response->assertStatus(401)
            ->assertJsonPath('message', 'Unauthenticated.')
            ->assertJsonMissingPath('exception')
            ->assertJsonMissingPath('trace');

        $this->assertStringNotContainsString('vendor', $response->getContent());
    }

    public function test_api_responses_include_security_headers(): void
    {
        $response = $this->getJson('/api/countries');

        $response->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Referrer-Policy', 'no-referrer')
            ->assertHeader('Content-Security-Policy');

        $this->assertStringContainsString("default-src 'none'", $response->headers->get('Content-Security-Policy'));
        $this->assertStringContainsString('frame-ancestors', $response->headers->get('Content-Security-Policy'));
    }

    public function test_cors_only_allows_the_configured_frontend_origin(): void
    {
        $allowed = $this->withHeaders(['Origin' => 'http://localhost:3000'])
            ->getJson('/api/countries');
        $allowed->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:3000');

        $blocked = $this->withHeaders(['Origin' => 'https://evil.example'])
            ->getJson('/api/countries');
        $blocked->assertOk();

        // The CORS package may emit the single configured origin, but it must
        // never reflect an attacker origin or fall back to a wildcard.
        $allowOrigin = $blocked->headers->get('Access-Control-Allow-Origin');
        $this->assertNotSame('*', $allowOrigin);
        $this->assertNotSame('https://evil.example', $allowOrigin);
    }

    public function test_registration_cannot_assign_an_admin_role(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Role Escalation Attempt',
            'email' => 'role-attempt@example.test',
            'password' => 'StrongPass123!',
            'password_confirmation' => 'StrongPass123!',
            'role' => 'admin',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.role', 'user');

        $this->assertDatabaseHas('users', [
            'email' => 'role-attempt@example.test',
            'role' => 'user',
        ]);

        $this->assertInstanceOf(User::class, User::where('email', 'role-attempt@example.test')->first());
    }
}
