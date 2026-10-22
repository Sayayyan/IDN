<?php

namespace Tests\Feature;

use App\Models\Journey;
use Database\Seeders\CategorySeeder;
use Database\Seeders\CompleteJourneyContentSeeder;
use Database\Seeders\CountrySeeder;
use Database\Seeders\JourneySeeder;
use Database\Seeders\LearningMaterialSeeder;
use Database\Seeders\QuizSeeder;
use Database\Seeders\ScenarioSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Every published country must offer a complete learning path: materials,
 * practice, a Culture Mission, and a Final Challenge. Empty journey shells
 * stay in the database for Admin authoring but must not be advertised.
 */
class CatalogCompletionSeederTest extends TestCase
{
    use RefreshDatabase;

    private function seedCatalog(): void
    {
        $this->seed([
            CountrySeeder::class,
            CategorySeeder::class,
            JourneySeeder::class,
            ScenarioSeeder::class,
            QuizSeeder::class,
            LearningMaterialSeeder::class,
            CompleteJourneyContentSeeder::class,
        ]);
    }

    public function test_every_published_journey_has_materials_a_mission_and_a_quiz(): void
    {
        $this->seedCatalog();

        $expected = [
            'meeting-new-people-japan' => ['lessons' => 9, 'required' => 4],
            'meeting-new-people-indonesia' => ['lessons' => 7, 'required' => 2],
            'school-social-life-south-korea' => ['lessons' => 6, 'required' => 1],
            'everyday-communication-united-kingdom' => ['lessons' => 6, 'required' => 1],
        ];

        foreach ($expected as $slug => $counts) {
            $journey = Journey::where('slug', $slug)->firstOrFail();

            $this->assertTrue($journey->is_published, $slug);
            $this->assertGreaterThanOrEqual($counts['lessons'], $journey->lessons()->count(), $slug);
            $this->assertGreaterThanOrEqual($counts['required'], $journey->lessons()->where('is_required', true)->count(), $slug);
            $this->assertSame(1, $journey->scenarios()->where('is_published', true)->count(), $slug);
            $this->assertSame(1, $journey->quizzes()->where('is_published', true)->count(), $slug);
        }

        $this->assertSame(4, Journey::where('is_published', true)->count());
        $this->assertSame(0, Journey::where('is_published', true)->whereDoesntHave('lessons')->count());
    }

    public function test_completion_seeder_is_idempotent(): void
    {
        $this->seedCatalog();
        $this->seed(CompleteJourneyContentSeeder::class);

        $this->assertSame(4, Journey::where('is_published', true)->count());
        $this->assertSame(1, Journey::where('slug', 'school-social-life-south-korea')->firstOrFail()->scenarios()->count());
        $this->assertSame(1, Journey::where('slug', 'school-social-life-south-korea')->firstOrFail()->quizzes()->count());
        $this->assertSame(1, Journey::where('slug', 'everyday-communication-united-kingdom')->firstOrFail()->scenarios()->count());
        $this->assertSame(1, Journey::where('slug', 'everyday-communication-united-kingdom')->firstOrFail()->quizzes()->count());
        $this->assertSame(1, Journey::where('slug', 'meeting-new-people-indonesia')->firstOrFail()->scenarios()->count());
    }
}
