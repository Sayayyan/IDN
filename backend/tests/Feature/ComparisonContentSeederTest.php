<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\ComparisonEntry;
use App\Models\ComparisonTopic;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use Database\Seeders\ComparisonContentSeeder;
use Database\Seeders\LearningMaterialBackfillSeeder;
use Database\Seeders\LearningMaterialSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ComparisonContentSeederTest extends TestCase
{
    use RefreshDatabase;

    /** @var array<string, string> */
    private const JAPAN_MATERIALS = [
        'sapaan-dan-perkenalan' => 'Sapaan dan Perkenalan',
        'formalitas-dan-hierarki' => 'Formalitas dan Hierarki',
        'etika-saat-bertemu-orang-baru' => 'Etika Saat Bertemu Orang Baru',
    ];

    private function country(string $slug): Country
    {
        return Country::create(['name' => ucfirst($slug), 'slug' => $slug, 'flag_emoji' => '🌐', 'sort_order' => 1, 'is_published' => true]);
    }

    private function journey(Country $country, string $slug): Journey
    {
        $category = Category::firstOrCreate(['slug' => 'first-meeting'], ['name' => 'First meeting']);

        return Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'Meeting New People', 'slug' => $slug, 'is_published' => true,
        ]);
    }

    private function material(Journey $journey, string $slug, string $title, int $order): Lesson
    {
        return Lesson::create([
            'journey_id' => $journey->id, 'title' => $title, 'slug' => $slug,
            'order' => $order, 'is_required' => true, 'is_published' => true,
        ]);
    }

    /** @return array{0:Journey,1:Journey,2:Lesson} */
    private function seedPrerequisites(string $indonesianSlug = 'sapaan-dan-perkenalan-indonesia'): array
    {
        $japan = $this->journey($this->country('japan'), 'meeting-new-people-japan');
        $order = 1;
        foreach (self::JAPAN_MATERIALS as $slug => $title) {
            $this->material($japan, $slug, $title, $order++);
        }
        $indonesia = $this->journey($this->country('indonesia'), 'meeting-new-people-indonesia');
        $indonesianGreeting = $this->material($indonesia, $indonesianSlug, 'Sapaan dan Perkenalan', 1);

        return [$japan, $indonesia, $indonesianGreeting];
    }

    public function test_it_publishes_three_bilingual_topics_linked_to_same_country_materials(): void
    {
        [$japan, $indonesia, $indonesianGreeting] = $this->seedPrerequisites();

        $this->seed(ComparisonContentSeeder::class);

        $topics = ComparisonTopic::orderBy('sort_order')->get();
        $this->assertSame(
            ['student-introductions', 'student-formality', 'student-personal-space'],
            $topics->pluck('slug')->all(),
        );
        $this->assertCount(6, ComparisonEntry::all());

        foreach ($topics as $topic) {
            $this->assertTrue($topic->is_published);
            $this->assertNotSame($topic->title, $topic->title_id);

            $entries = ComparisonEntry::where('topic_id', $topic->id)->with('relatedLesson.journey')->get();
            $this->assertSame(
                [$japan->country_id, $indonesia->country_id],
                $entries->pluck('country_id')->sort()->values()->all(),
            );

            foreach ($entries as $entry) {
                $this->assertTrue($entry->is_published);
                $this->assertNotSame($entry->content, $entry->content_id);
                $this->assertNotSame($entry->context_note, $entry->context_note_id);
                $this->assertStringContainsString('CultureBridge learning materials', $entry->source_note);
                $this->assertStringContainsString('student introduction', strtolower($entry->content));
                $this->assertSame($entry->country_id, $entry->relatedLesson->journey->country_id);
                $this->assertNotNull($entry->materialUrl());
            }

            $indonesianEntry = $entries->firstWhere('country_id', $indonesia->country_id);
            $this->assertSame($indonesianGreeting->id, $indonesianEntry->related_lesson_id);
        }
    }

    public function test_it_resolves_the_backfilled_indonesian_material_slug(): void
    {
        [, $indonesia, $indonesianGreeting] = $this->seedPrerequisites('sapaan-dan-perkenalan-2');

        $this->seed(ComparisonContentSeeder::class);

        $this->assertSame(
            [$indonesianGreeting->id],
            ComparisonEntry::where('country_id', $indonesia->country_id)->distinct()->pluck('related_lesson_id')->all(),
        );
    }

    public function test_it_works_after_existing_material_seed_and_backfill_order(): void
    {
        $this->journey($this->country('japan'), 'meeting-new-people-japan');
        $this->journey($this->country('indonesia'), 'meeting-new-people-indonesia');

        $this->seed([
            LearningMaterialSeeder::class,
            LearningMaterialBackfillSeeder::class,
            ComparisonContentSeeder::class,
        ]);

        $this->assertSame(3, ComparisonTopic::count());
        $this->assertSame(6, ComparisonEntry::count());
        foreach (ComparisonEntry::with('relatedLesson.journey')->get() as $entry) {
            $this->assertSame($entry->country_id, $entry->relatedLesson->journey->country_id);
            $this->assertNotNull($entry->materialUrl());
        }
    }

    public function test_rerunning_never_overwrites_admin_edited_topics_or_entries(): void
    {
        [$japan] = $this->seedPrerequisites();
        $this->seed(ComparisonContentSeeder::class);
        $topic = ComparisonTopic::where('slug', 'student-introductions')->firstOrFail();
        $topic->update(['title' => 'Admin title', 'title_id' => 'Judul admin', 'sort_order' => 99, 'is_published' => false]);
        $entry = ComparisonEntry::where('topic_id', $topic->id)->where('country_id', $japan->country_id)->firstOrFail();
        $entry->update(['content' => 'Admin content', 'context_note' => null, 'related_lesson_id' => null, 'is_published' => false]);
        $removed = ComparisonEntry::where('topic_id', $topic->id)->where('country_id', '!=', $japan->country_id)->firstOrFail();
        $removedCountryId = $removed->country_id;
        $removed->delete();

        $this->seed(ComparisonContentSeeder::class);

        $this->assertSame(3, ComparisonTopic::count());
        $this->assertSame(6, ComparisonEntry::count());
        $this->assertDatabaseHas('comparison_topics', [
            'id' => $topic->id, 'title' => 'Admin title', 'title_id' => 'Judul admin', 'sort_order' => 99, 'is_published' => false,
        ]);
        $this->assertDatabaseHas('comparison_entries', [
            'id' => $entry->id, 'content' => 'Admin content', 'context_note' => null, 'related_lesson_id' => null, 'is_published' => false,
        ]);
        $this->assertDatabaseHas('comparison_entries', ['topic_id' => $topic->id, 'country_id' => $removedCountryId, 'is_published' => true]);
    }

    public function test_it_adds_comparison_entries_for_korea_and_the_uk_when_available(): void
    {
        $this->seedPrerequisites();

        $korea = $this->journey($this->country('south-korea'), 'school-social-life-south-korea');
        $this->material($korea, 'greetings-honorifics', 'Greetings and Honorifics', 1);
        $uk = $this->journey($this->country('united-kingdom'), 'everyday-communication-united-kingdom');
        $this->material($uk, 'polite-small-talk', 'Polite Small Talk', 1);

        $this->seed(ComparisonContentSeeder::class);

        $this->assertSame(3, ComparisonTopic::count());
        $this->assertSame(12, ComparisonEntry::count());
        $this->assertCount(3, ComparisonEntry::where('country_id', $korea->country_id)->get());
        $this->assertCount(3, ComparisonEntry::where('country_id', $uk->country_id)->get());

        $koreanEntry = ComparisonEntry::where('country_id', $korea->country_id)->firstOrFail();
        $ukEntry = ComparisonEntry::where('country_id', $uk->country_id)->firstOrFail();
        $this->assertStringContainsString('annyeonghaseyo', $koreanEntry->content);
        $this->assertStringContainsString('Hello', $ukEntry->content);
        $this->assertNotNull($koreanEntry->materialUrl());
        $this->assertNotNull($ukEntry->materialUrl());
    }

    public function test_it_skips_quietly_when_prerequisites_are_missing(): void
    {
        $this->seed(ComparisonContentSeeder::class);
        $this->assertSame(0, ComparisonTopic::count());

        $japan = $this->journey($this->country('japan'), 'meeting-new-people-japan');
        $order = 1;
        foreach (self::JAPAN_MATERIALS as $slug => $title) {
            $this->material($japan, $slug, $title, $order++);
        }
        $this->seed(ComparisonContentSeeder::class);
        $this->assertSame(0, ComparisonEntry::count());

        $indonesia = $this->journey($this->country('indonesia'), 'meeting-new-people-indonesia');
        $this->material($indonesia, 'mengenal-komunikasi-di-indonesia', 'Mengenal Komunikasi di Indonesia', 1);
        $this->seed(ComparisonContentSeeder::class);
        $this->assertSame(0, ComparisonTopic::count());

        $this->material($indonesia, 'sapaan-dan-perkenalan-indonesia', 'Sapaan dan Perkenalan', 2);
        $japan->update(['is_published' => false]);
        $this->seed(ComparisonContentSeeder::class);
        $this->assertSame(0, ComparisonTopic::count());

        $japan->update(['is_published' => true]);
        Lesson::where('journey_id', $japan->id)->where('slug', 'formalitas-dan-hierarki')->update(['is_published' => false]);
        $this->seed(ComparisonContentSeeder::class);
        $this->assertSame(
            ['student-introductions', 'student-personal-space'],
            ComparisonTopic::orderBy('sort_order')->pluck('slug')->all(),
        );
    }
}
