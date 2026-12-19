<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\AdminUserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminUserSeederTest extends TestCase
{
    use RefreshDatabase;

    private function runAdminUserSeeder(): void
    {
        $this->artisan('db:seed', [
            '--class' => AdminUserSeeder::class,
            '--force' => true,
        ])->assertSuccessful();
    }

    public function test_production_skips_default_accounts_when_admin_seed_password_is_missing(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
        config()->set('app.admin_seed_password', '');

        $this->runAdminUserSeeder();

        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseMissing('users', ['email' => 'admin@culturebridge.test']);
        $this->assertDatabaseMissing('users', ['email' => 'sofian@culturebridge.test']);
    }

    public function test_production_with_password_seeds_only_admin_with_the_configured_password(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
        config()->set('app.admin_seed_password', 'StrongProductionPassword123!');

        $this->runAdminUserSeeder();

        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseHas('users', [
            'email' => 'admin@culturebridge.test',
            'role' => 'admin',
        ]);
        $this->assertDatabaseMissing('users', ['email' => 'sofian@culturebridge.test']);

        $admin = User::where('email', 'admin@culturebridge.test')->firstOrFail();
        $this->assertTrue(Hash::check('StrongProductionPassword123!', $admin->password));
        $this->assertDatabaseHas('user_profiles', ['user_id' => $admin->id]);
    }

    public function test_non_production_without_password_seeds_documented_demo_accounts(): void
    {
        config()->set('app.admin_seed_password', '');

        $this->runAdminUserSeeder();

        $this->assertDatabaseCount('users', 2);
        $this->assertDatabaseHas('users', [
            'email' => 'admin@culturebridge.test',
            'role' => 'admin',
        ]);
        $this->assertDatabaseHas('users', [
            'email' => 'sofian@culturebridge.test',
            'role' => 'user',
        ]);

        $admin = User::where('email', 'admin@culturebridge.test')->firstOrFail();
        $learner = User::where('email', 'sofian@culturebridge.test')->firstOrFail();
        $this->assertTrue(Hash::check('password123', $admin->password));
        $this->assertTrue(Hash::check('password123', $learner->password));
        $this->assertDatabaseHas('user_profiles', ['user_id' => $admin->id]);
        $this->assertDatabaseHas('user_profiles', ['user_id' => $learner->id]);
    }
}
