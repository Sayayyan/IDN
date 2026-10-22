<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\LessonSection;
use Database\Seeders\ContextMaterialContent;
use Database\Seeders\LearningMaterialBackfillSeeder;
use Database\Seeders\LearningMaterialContent;
use Database\Seeders\LearningMaterialSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * The reading materials are the bilingual face of seeded catalog content:
 * English is stored in the database and Indonesian comes from the frontend
 * catalog, so the seeder must never leave a mixed-language or placeholder
 * record behind.
 */
class LearningMaterialSeederTest extends TestCase
{
    use RefreshDatabase;

    private function journey(string $countrySlug, string $slug): Journey
    {
        $country = Country::create([
            'name' => ucfirst($countrySlug),
            'slug' => $countrySlug,
            'flag_emoji' => 'ðŸŒ',
            'sort_order' => 1,
            'is_published' => true,
        ]);

        $category = Category::firstOrCreate(['slug' => 'first-meeting'], ['name' => 'First meeting']);

        return Journey::create([
            'country_id' => $country->id,
            'category_id' => $category->id,
            'title' => 'Meeting New People',
            'slug' => $slug,
            'is_published' => true,
        ]);
    }

    private function seedJourneys(): void
    {
        $this->journey('japan', LearningMaterialContent::JAPAN);
        $this->journey('indonesia', LearningMaterialContent::INDONESIA);
        $this->journey('south-korea', ContextMaterialContent::SOUTH_KOREA);
        $this->journey('united-kingdom', ContextMaterialContent::UNITED_KINGDOM);
    }

    /**
     * Core definitions default to the required "basics" topic; context
     * materials declare their own topic and are optional.
     *
     * @return array<int, array<string, mixed>>
     */
    private function definitions(): array
    {
        return [
            ...array_map(
                fn (array $definition): array => $definition + ['topic' => 'basics', 'required' => true],
                LearningMaterialContent::all(),
            ),
            ...ContextMaterialContent::all(),
        ];
    }

    public function test_materials_are_seeded_in_english_with_their_authored_sections(): void
    {
        $this->seedJourneys();
        $this->seed(LearningMaterialSeeder::class);

        foreach ($this->definitions() as $definition) {
            $lesson = Lesson::where('slug', $definition['slug'])->first();

            $this->assertNotNull($lesson, "Missing material {$definition['slug']}");
            $this->assertSame($definition['title'], $lesson->title);
            $this->assertSame($definition['summary'], $lesson->summary);
            $this->assertSame($definition['minutes'], $lesson->estimated_minutes);
            $this->assertSame($definition['topic'], $lesson->topic);
            $this->assertSame($definition['required'], $lesson->is_required);
            $this->assertTrue($lesson->is_published);

            $sections = $lesson->sections()->orderBy('sort_order')->get();

            $this->assertCount(count($definition['sections']), $sections, $definition['slug']);

            foreach ($definition['sections'] as $index => [$type, $title, $content]) {
                $section = $sections[$index];

                $this->assertSame($type, $section->type, $definition['slug']);
                $this->assertSame($title, $section->title, $definition['slug']);
                $this->assertSame($content, $section->content, $definition['slug']);
            }
        }
    }

    public function test_material_copy_is_not_left_in_a_mixed_source_language(): void
    {
        $this->seedJourneys();
        $this->seed(LearningMaterialSeeder::class);

        $indonesianHeadings = ['Pengantar', 'Poin utama', 'Tingkat formalitas', 'Sapaan dan membungkuk'];

        foreach (['mengenal-komunikasi-di-jepang', 'mengenal-komunikasi-di-indonesia'] as $slug) {
            $lesson = Lesson::where('slug', $slug)->firstOrFail();

            $this->assertStringStartsWith('Understanding Communication', $lesson->title);
            $this->assertStringNotContainsString('Mengenal', $lesson->title);

            foreach ($lesson->sections()->get() as $section) {
                $this->assertNotContains($section->title, $indonesianHeadings);
            }
        }
    }

    public function test_reseeding_does_not_duplicate_sections(): void
    {
        $this->seedJourneys();

        $this->seed(LearningMaterialSeeder::class);
        $this->seed(LearningMaterialSeeder::class);

        foreach ($this->definitions() as $definition) {
            $lesson = Lesson::where('slug', $definition['slug'])->firstOrFail();

            $this->assertSame(
                count($definition['sections']),
                $lesson->sections()->count(),
                $definition['slug']
            );
        }
    }

    public function test_the_legacy_backfill_seeder_does_not_rename_structured_materials(): void
    {
        $this->seedJourneys();

        $this->seed([LearningMaterialSeeder::class, LearningMaterialBackfillSeeder::class]);

        foreach ($this->definitions() as $definition) {
            $lesson = Lesson::where('slug', $definition['slug'])->first();

            $this->assertNotNull($lesson, "Slug {$definition['slug']} was renamed by the backfill seeder");
            $this->assertSame($definition['title'], $lesson->title);
            $this->assertSame($definition['summary'], $lesson->summary);
            $this->assertCount(count($definition['sections']), $lesson->sections()->get());
        }
    }

    public function test_context_materials_are_optional_so_the_practice_gate_does_not_move(): void
    {
        $this->seedJourneys();
        $this->seed(LearningMaterialSeeder::class);

        $japanRequired = Lesson::where('journey_id', Journey::where('slug', LearningMaterialContent::JAPAN)->value('id'))
            ->where('is_required', true)
            ->count();
        $indonesiaRequired = Lesson::where('journey_id', Journey::where('slug', LearningMaterialContent::INDONESIA)->value('id'))
            ->where('is_required', true)
            ->count();

        // The four Japan and two Indonesia communication materials only.
        $this->assertSame(4, $japanRequired);
        $this->assertSame(2, $indonesiaRequired);

        foreach (ContextMaterialContent::all() as $definition) {
            $lesson = Lesson::where('slug', $definition['slug'])->firstOrFail();

            $this->assertFalse($lesson->is_required, $definition['slug']);
        }
    }

    public function test_an_admin_material_at_the_same_order_is_never_overwritten(): void
    {
        $journey = $this->journey('japan', LearningMaterialContent::JAPAN);

        $admin = Lesson::create([
            'journey_id' => $journey->id,
            'title' => 'Admin school notes',
            'slug' => 'admin-school-notes',
            'order' => 5,
            'is_required' => false,
            'is_published' => true,
        ]);

        $this->seed(LearningMaterialSeeder::class);

        $this->assertSame('Admin school notes', $admin->fresh()->title);
        $this->assertNotNull(Lesson::where('slug', 'kehidupan-sekolah-di-jepang')->first());
    }

    public function test_the_legacy_placeholder_section_is_replaced_by_the_material(): void
    {
        $journey = $this->journey('japan', LearningMaterialContent::JAPAN);

        $legacy = Lesson::create([
            'journey_id' => $journey->id,
            'title' => 'Mengenal Komunikasi di Jepang',
            'slug' => 'mengenal-komunikasi-di-jepang',
            'summary' => 'Communication in Japan is often described as high-context.',
            'order' => 1,
            'is_required' => true,
            'is_published' => true,
        ]);

        LessonSection::create([
            'lesson_id' => $legacy->id,
            'type' => 'text',
            'title' => null,
            'content' => 'In Japan, the way you greet someone sets the tone for the entire relationship.',
            'sort_order' => 1,
        ]);

        $this->seed(LearningMaterialSeeder::class);

        $sections = $legacy->fresh()->sections()->orderBy('sort_order')->get();
        $definition = collect(LearningMaterialContent::all())->firstWhere('slug', 'mengenal-komunikasi-di-jepang');

        $this->assertCount(count($definition['sections']), $sections);
        $this->assertSame('Introduction', $sections->first()->title);
        $this->assertNotContains(
            'In Japan, the way you greet someone sets the tone for the entire relationship.',
            $sections->pluck('content')->all()
        );
    }

    public function test_admin_authored_sections_are_not_overwritten(): void
    {
        $journey = $this->journey('japan', LearningMaterialContent::JAPAN);

        $lesson = Lesson::create([
            'journey_id' => $journey->id,
            'title' => 'Admin material',
            'slug' => 'mengenal-komunikasi-di-jepang',
            'order' => 1,
            'is_required' => true,
            'is_published' => true,
        ]);

        LessonSection::create([
            'lesson_id' => $lesson->id,
            'type' => 'text',
            'title' => 'Admin authored heading',
            'content' => 'Admin authored copy that must survive a seed run.',
            'sort_order' => 10,
        ]);

        $this->seed(LearningMaterialSeeder::class);

        $sections = $lesson->fresh()->sections()->get();

        $this->assertCount(1, $sections);
        $this->assertSame('Admin authored heading', $sections->first()->title);
        $this->assertSame('Admin authored copy that must survive a seed run.', $sections->first()->content);
    }
}
