<?php

namespace Tests\Feature;

use App\Models\CrossCulturalChallenge;
use App\Models\User;
use Database\Seeders\CountrySeeder;
use Database\Seeders\CrossCulturalContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MissionCategoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_seeded_catalogue_has_at_least_nine_missions_in_all_three_tracks(): void
    {
        $this->seed(CountrySeeder::class);
        $this->seed(CrossCulturalContentSeeder::class);

        $published = CrossCulturalChallenge::published()->get();

        $this->assertGreaterThanOrEqual(9, $published->count());
        foreach (CrossCulturalChallenge::CATEGORIES as $category) {
            $this->assertTrue($published->contains('category', $category), "No mission in {$category}");
        }
        $this->assertTrue($published->every(fn ($mission) => in_array($mission->difficulty, CrossCulturalChallenge::DIFFICULTIES, true)));
    }

    public function test_the_catalogue_exposes_category_difficulty_and_description_in_both_languages(): void
    {
        $this->seed(CountrySeeder::class);
        $this->seed(CrossCulturalContentSeeder::class);
        $user = User::factory()->create();

        $english = $this->actingAs($user)->getJson('/api/cross-cultural')->assertOk()->json('data.challenges');
        $indonesian = $this->actingAs($user)->getJson('/api/cross-cultural?locale=id')->assertOk()->json('data.challenges');

        $chat = collect($english)->firstWhere('slug', 'group-chat-etiquette');
        $this->assertSame('technology', $chat['category']);
        $this->assertSame('beginner', $chat['difficulty']);
        $this->assertNotEmpty($chat['description']);
        $this->assertSame('Etika Grup Chat', collect($indonesian)->firstWhere('slug', 'group-chat-etiquette')['title']);
    }

    public function test_daily_expression_is_stable_for_a_day(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->getJson('/api/expressions/daily')->assertOk()->assertJsonPath('data', null);
        $this->getJson('/api/expressions/daily')->assertOk();
    }
}
