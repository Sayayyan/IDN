<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'First Meeting', 'slug' => 'first-meeting', 'description' => 'Meeting new people for the first time.'],
            ['name' => 'School Life', 'slug' => 'school-life', 'description' => 'Daily life and interactions at school.'],
            ['name' => 'Dining', 'slug' => 'dining', 'description' => 'Eating, hosting, and table etiquette.'],
            ['name' => 'Shopping', 'slug' => 'shopping', 'description' => 'Buying things and interacting with shop staff.'],
            ['name' => 'Visiting Someone', 'slug' => 'visiting-someone', 'description' => 'Visiting a home or hosting a guest.'],
            ['name' => 'Everyday Communication', 'slug' => 'everyday-communication', 'description' => 'Casual everyday exchanges.'],
        ];

        foreach ($categories as $data) {
            Category::create($data);
        }
    }
}
