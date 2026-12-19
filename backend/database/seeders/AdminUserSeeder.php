<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $password = (string) config('app.admin_seed_password', '');

        if ($password === '') {
            if (app()->environment('production')) {
                $this->command?->warn(
                    'Skipping default admin/demo accounts: set ADMIN_SEED_PASSWORD to seed an admin safely.',
                );

                return;
            }

            // Local/demo only. Never rely on this password in production.
            $password = 'password123';
        }

        $admin = User::firstOrCreate(
            ['email' => 'admin@culturebridge.test'],
            [
                'name' => 'CultureBridge Admin',
                'password' => $password,
                'role' => 'admin',
            ],
        );
        $admin->profile()->firstOrCreate([], ['preferred_theme' => 'system']);

        if (app()->environment('production')) {
            return;
        }

        $demo = User::firstOrCreate(
            ['email' => 'sofian@culturebridge.test'],
            [
                'name' => 'Sofian Explorer',
                'password' => $password,
                'role' => 'user',
            ],
        );
        $demo->profile()->firstOrCreate([], ['preferred_theme' => 'system']);
    }
}
