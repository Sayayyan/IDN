<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::create([
            'name' => 'CultureBridge Admin',
            'email' => 'admin@culturebridge.test',
            'password' => 'password123',
            'role' => 'admin',
        ]);

        $admin->profile()->create(['preferred_theme' => 'system']);

        $demo = User::create([
            'name' => 'Sofian Explorer',
            'email' => 'sofian@culturebridge.test',
            'password' => 'password123',
            'role' => 'user',
        ]);

        $demo->profile()->create(['preferred_theme' => 'system']);
    }
}
