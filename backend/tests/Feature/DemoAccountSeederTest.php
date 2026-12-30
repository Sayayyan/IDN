<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\CountrySeeder;
use Database\Seeders\DemoAccountSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DemoAccountSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_seeds_a_fresh_learner_and_an_onboarded_learner_without_progress(): void
    {
        $this->seed(CountrySeeder::class);
        $this->seed(DemoAccountSeeder::class);

        $fresh = User::where('email', 'sofian@culturebridge.test')->firstOrFail();
        $onboarded = User::where('email', 'demo@culturebridge.test')->firstOrFail();

        $this->assertSame('user', $fresh->role);
        $this->assertFalse((bool) $fresh->profile->onboarding_completed);

        $this->assertSame('user', $onboarded->role);
        $this->assertTrue((bool) $onboarded->profile->onboarding_completed);
        $this->assertSame(0, (int) $onboarded->xp_total);

        $this->postJson('/api/auth/login', ['email' => 'demo@culturebridge.test', 'password' => 'password123'])
            ->assertOk()
            ->assertJsonPath('data.profile.onboardingCompleted', true);
    }

    public function test_running_it_twice_does_not_duplicate_accounts(): void
    {
        $this->seed(DemoAccountSeeder::class);
        $this->seed(DemoAccountSeeder::class);

        $this->assertSame(2, User::whereIn('email', ['sofian@culturebridge.test', 'demo@culturebridge.test'])->count());
    }

    public function test_it_seeds_nothing_in_production(): void
    {
        $this->app['env'] = 'production';

        $this->app->make(DemoAccountSeeder::class)->run();

        $this->assertSame(0, User::count());
    }
}
