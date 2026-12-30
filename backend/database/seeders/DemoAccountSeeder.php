<?php

namespace Database\Seeders;

use App\Models\Country;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Learner demo accounts for local runs and judging sessions.
 *
 * - sofian@culturebridge.test: a fresh learner who still goes through onboarding.
 * - demo@culturebridge.test: a learner whose onboarding is already done, so it
 *   lands straight on the dashboard. No XP, progress or stamps are seeded:
 *   everything shown in a demo comes from real activity on the account.
 *
 * Never runs in production. The password is ADMIN_SEED_PASSWORD when set,
 * otherwise the local default `password123`.
 */
class DemoAccountSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->environment('production')) {
            $this->command?->warn('Skipping demo accounts in production.');

            return;
        }

        $password = (string) config('app.admin_seed_password', '') ?: 'password123';

        $fresh = User::firstOrCreate(
            ['email' => 'sofian@culturebridge.test'],
            ['name' => 'Sofian Explorer', 'password' => $password, 'role' => 'user'],
        );
        $fresh->profile()->firstOrCreate([], ['preferred_theme' => 'system']);

        $onboarded = User::firstOrCreate(
            ['email' => 'demo@culturebridge.test'],
            ['name' => 'Demo Learner', 'password' => $password, 'role' => 'user'],
        );
        $onboarded->profile()->firstOrCreate([], [
            'preferred_theme' => 'system',
            'display_name' => 'Demo',
            'origin_country_id' => Country::where('slug', 'indonesia')->value('id'),
            'onboarding_completed' => true,
        ]);
    }
}
