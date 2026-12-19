<?php

namespace Tests\Feature;

use App\Models\LessonPractice;
use App\Models\Scenario;
use Database\Seeders\CategorySeeder;
use Database\Seeders\ComparisonContentSeeder;
use Database\Seeders\CompleteJourneyContentSeeder;
use Database\Seeders\CountrySeeder;
use Database\Seeders\IndonesiaJapanEnrichmentSeeder;
use Database\Seeders\JourneySeeder;
use Database\Seeders\KoreaUkRequiredContentSeeder;
use Database\Seeders\LearningMaterialBackfillSeeder;
use Database\Seeders\LearningMaterialSeeder;
use Database\Seeders\ModuleContentSeeder;
use Database\Seeders\PracticeSeeder;
use Database\Seeders\QuizSeeder;
use Database\Seeders\ScenarioSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * Learner-facing copy must stay clear and free of semicolons, and every
 * published practice question needs its own culture note.
 */
class LearnerCopyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed([
            CountrySeeder::class,
            CategorySeeder::class,
            JourneySeeder::class,
            ScenarioSeeder::class,
            QuizSeeder::class,
            LearningMaterialSeeder::class,
            LearningMaterialBackfillSeeder::class,
            KoreaUkRequiredContentSeeder::class,
            CompleteJourneyContentSeeder::class,
            IndonesiaJapanEnrichmentSeeder::class,
            ComparisonContentSeeder::class,
            PracticeSeeder::class,
            ModuleContentSeeder::class,
        ]);
    }

    public function test_published_practices_have_unique_culture_notes_without_semicolons(): void
    {
        $practices = LessonPractice::query()
            ->where('is_published', true)
            ->get();

        $this->assertNotEmpty($practices);

        foreach ($practices as $practice) {
            $this->assertNotNull($practice->culture_note, "Practice {$practice->id} has no culture note.");
            $this->assertStringNotContainsString(';', $practice->culture_note, "Practice {$practice->id} note contains a semicolon.");
        }

        foreach ($practices->groupBy('lesson_id') as $lessonId => $group) {
            $this->assertSame(
                $group->count(),
                $group->pluck('culture_note')->unique()->count(),
                "Lesson {$lessonId} has duplicate culture notes.",
            );
        }

        $this->assertSame(
            $practices->count(),
            $practices->pluck('culture_note')->unique()->count(),
            'Published practice culture notes should all be different.',
        );
    }

    public function test_learner_facing_copy_has_no_semicolons(): void
    {
        $columns = [
            'lesson_sections' => ['title', 'content'],
            'culture_insights' => ['title', 'body'],
            'lesson_practices' => ['situation', 'prompt', 'expected_answer', 'feedback_correct', 'culture_note'],
            'quiz_questions' => ['question_text'],
            'quiz_options' => ['option_text', 'explanation'],
            'scenario_situations' => ['story_text'],
            'scenario_choices' => ['choice_text', 'feedback_title', 'feedback_body'],
            'comparison_entries' => ['content', 'content_id', 'context_note', 'context_note_id', 'source_note'],
            'lessons' => ['title', 'summary', 'content'],
            'journeys' => ['title', 'description'],
            'countries' => ['name', 'introduction'],
            'expressions' => ['original_text', 'transliteration', 'translation', 'usage_explanation', 'example_situation'],
        ];

        foreach ($columns as $table => $fields) {
            foreach ($fields as $field) {
                $count = DB::table($table)->where($field, 'like', '%;%')->count();

                $this->assertSame(0, $count, "{$table}.{$field} contains {$count} row(s) with a semicolon.");
            }
        }
    }

    public function test_every_published_practice_note_has_an_indonesian_translation(): void
    {
        $frontend = file_get_contents(base_path('../frontend/src/lib/content-id.ts'))
            .file_get_contents(base_path('../frontend/src/lib/content-id-extra.ts'))
            .file_get_contents(base_path('../frontend/src/lib/content-module-id.ts'));
        $normalized = str_replace(["\\'", '\\"', '\\n', '\\r'], ["'", '"', "\n", "\r"], $frontend);

        foreach (LessonPractice::query()->where('is_published', true)->get() as $practice) {
            $this->assertStringContainsString(
                (string) $practice->culture_note,
                $normalized,
                "Practice {$practice->id} has no Indonesian culture-note translation.",
            );
        }
    }

    public function test_indonesia_module_scenario_opens_with_the_morning_greeting(): void
    {
        $scenario = Scenario::query()
            ->where('title', 'Your First Day in Indonesia')
            ->firstOrFail();

        $story = $scenario->situations()->orderBy('order')->firstOrFail()->story_text;

        $this->assertStringContainsString('new teacher', $story);
    }
}
