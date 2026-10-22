<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use Database\Seeders\ContextMaterialContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Existing installs get the Bahan Belajar context materials through a guarded
 * data migration (not a re-seed). These tests run that migration directly:
 * topics are backfilled, materials are inserted once, and Admin content that
 * occupies the same position is never overwritten.
 */
class ContextMaterialMigrationTest extends TestCase
{
    use RefreshDatabase;

    private function journey(string $countrySlug, string $slug): Journey
    {
        $country = Country::create([
            'name' => ucfirst($countrySlug),
            'slug' => $countrySlug,
            'flag_emoji' => '🌏',
            'introduction' => 'Intro',
            'sort_order' => 1,
            'is_published' => true,
        ]);

        $category = Category::firstOrCreate(
            ['slug' => 'first-meeting'],
            ['name' => 'First Meeting', 'description' => 'Description'],
        );

        return Journey::create([
            'country_id' => $country->id,
            'category_id' => $category->id,
            'title' => 'Meeting New People',
            'slug' => $slug,
            'description' => 'Description',
            'difficulty' => 'beginner',
            'sort_order' => 1,
            'is_published' => true,
            'xp_reward' => 100,
        ]);
    }

    private function runMigration(): void
    {
        $migration = require database_path('migrations/2026_10_20_000005_seed_context_materials.php');

        $migration->up();
    }

    public function test_it_backfills_topics_and_inserts_the_context_materials_once(): void
    {
        $japan = $this->journey('japan', ContextMaterialContent::JAPAN);
        $this->journey('indonesia', ContextMaterialContent::INDONESIA);
        $this->journey('south-korea', ContextMaterialContent::SOUTH_KOREA);
        $this->journey('united-kingdom', ContextMaterialContent::UNITED_KINGDOM);

        $core = Lesson::create([
            'journey_id' => $japan->id,
            'title' => 'Understanding Communication in Japan',
            'slug' => 'mengenal-komunikasi-di-jepang',
            'order' => 1,
            'is_required' => true,
            'is_published' => true,
        ]);

        $this->runMigration();

        $this->assertSame('basics', $core->fresh()->topic);

        foreach (ContextMaterialContent::all() as $definition) {
            $lesson = Lesson::where('slug', $definition['slug'])->first();

            $this->assertNotNull($lesson, $definition['slug']);
            $this->assertSame($definition['title'], $lesson->title);
            $this->assertSame($definition['topic'], $lesson->topic);
            $this->assertFalse($lesson->is_required);
            $this->assertTrue($lesson->is_published);
            $this->assertCount(
                count($definition['sections']),
                $lesson->sections()->get(),
                $definition['slug'],
            );
        }

        // Re-running the migration changes nothing.
        $this->runMigration();

        $seededSlugs = array_keys(ContextMaterialContent::titlesBySlug());

        $this->assertSame(
            count($seededSlugs),
            Lesson::whereIn('slug', $seededSlugs)->count(),
        );

        $totalSections = array_sum(array_map(
            fn (array $definition): int => count($definition['sections']),
            ContextMaterialContent::all(),
        ));

        $this->assertSame(
            $totalSections,
            Lesson::whereIn('slug', $seededSlugs)->withCount('sections')->get()->sum('sections_count'),
        );
    }

    public function test_an_admin_material_at_the_same_order_is_kept_and_the_context_material_moves(): void
    {
        $japan = $this->journey('japan', ContextMaterialContent::JAPAN);

        $admin = Lesson::create([
            'journey_id' => $japan->id,
            'title' => 'Admin school notes',
            'slug' => 'admin-school-notes',
            'order' => 5,
            'is_required' => false,
            'is_published' => true,
        ]);

        $this->runMigration();

        $this->assertSame('Admin school notes', $admin->fresh()->title);

        $school = Lesson::where('slug', 'kehidupan-sekolah-di-jepang')->firstOrFail();

        $this->assertNotSame(5, $school->order);
        $this->assertSame(6, $school->order);
    }
}
