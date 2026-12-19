<?php

namespace Database\Seeders;

use App\Models\Achievement;
use Illuminate\Database\Seeder;

class AchievementSeeder extends Seeder
{
    public function run(): void
    {
        $achievements = [
            [
                'slug' => 'first-lesson',
                'name' => 'First Steps',
                'description' => 'Complete your first lesson.',
                'icon' => 'footprints',
                'xp_reward' => 25,
                'requirement_type' => 'lessons_completed',
                'requirement_value' => 1,
            ],
            [
                'slug' => 'five-lessons',
                'name' => 'Getting Serious',
                'description' => 'Complete five lessons across any culture.',
                'icon' => 'book',
                'xp_reward' => 60,
                'requirement_type' => 'lessons_completed',
                'requirement_value' => 5,
            ],
            [
                'slug' => 'first-journey',
                'name' => 'Journey Complete',
                'description' => 'Finish your first full journey.',
                'icon' => 'flag',
                'xp_reward' => 100,
                'requirement_type' => 'journeys_completed',
                'requirement_value' => 1,
            ],
            [
                'slug' => 'first-scenario',
                'name' => 'In Their Shoes',
                'description' => 'Complete a branching scenario.',
                'icon' => 'masks',
                'xp_reward' => 40,
                'requirement_type' => 'scenarios_completed',
                'requirement_value' => 1,
            ],
            [
                'slug' => 'first-quiz',
                'name' => 'Checked In',
                'description' => 'Pass your first quiz.',
                'icon' => 'check',
                'xp_reward' => 50,
                'requirement_type' => 'quizzes_passed',
                'requirement_value' => 1,
            ],
            [
                'slug' => 'level-five',
                'name' => 'Explorer',
                'description' => 'Reach level 5.',
                'icon' => 'compass',
                'xp_reward' => 75,
                'requirement_type' => 'level_reached',
                'requirement_value' => 5,
            ],
            [
                'slug' => 'xp-1000',
                'name' => 'Dedicated Learner',
                'description' => 'Earn 1,000 XP in total.',
                'icon' => 'star',
                'xp_reward' => 80,
                'requirement_type' => 'xp_total',
                'requirement_value' => 1000,
            ],
        ];

        foreach ($achievements as $data) {
            Achievement::updateOrCreate(['slug' => $data['slug']], $data);
        }
    }
}
