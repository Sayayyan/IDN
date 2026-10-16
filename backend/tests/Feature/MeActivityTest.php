<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\XpTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MeActivityTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_activity(): void
    {
        $this->getJson('/api/me/activity')->assertUnauthorized();
    }

    public function test_activity_returns_daily_xp_for_default_seven_days(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);

        $today = new XpTransaction([
            'user_id' => $user->id,
            'amount' => 40,
            'reason' => 'lesson_completed',
            'source_type' => 'lesson',
            'source_id' => 1,
        ]);
        $today->created_at = now();
        $today->save();

        $twoDaysAgo = new XpTransaction([
            'user_id' => $user->id,
            'amount' => 25,
            'reason' => 'scenario_completed',
            'source_type' => 'scenario',
            'source_id' => 1,
        ]);
        $twoDaysAgo->created_at = now()->subDays(2);
        $twoDaysAgo->save();

        $res = $this->actingAs($user, 'sanctum')
            ->getJson('/api/me/activity')
            ->assertOk()
            ->assertJsonStructure(['data' => [['date', 'total']]]);

        $data = collect($res->json('data'));
        $this->assertCount(7, $data);
        $this->assertSame(40, (int) $data->last()['total']);
        $this->assertSame(25, (int) $data[4]['total']); // two days ago
    }

    public function test_activity_respects_days_parameter_and_caps_at_30(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/me/activity?days=14')
            ->assertOk();

        $this->assertCount(14, $this->getJson('/api/me/activity?days=14')->json('data'));

        // 90 requested -> capped to 30.
        $this->assertCount(30, $this->getJson('/api/me/activity?days=90')->json('data'));
    }

    public function test_activity_does_not_leak_other_users_transactions(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);
        $other = User::factory()->create(['role' => 'user']);

        XpTransaction::create([
            'user_id' => $other->id,
            'amount' => 500,
            'reason' => 'journey_completed',
            'source_type' => 'journey',
            'source_id' => 1,
            'created_at' => now(),
        ]);

        $data = collect($this->actingAs($user, 'sanctum')
            ->getJson('/api/me/activity')
            ->json('data'));

        $this->assertSame(0, $data->sum(fn ($p) => $p['total']));
    }
}
