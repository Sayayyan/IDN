<?php

namespace Database\Seeders;

use App\Models\CultureInsight;
use App\Models\Expression;
use App\Models\Lesson;
use Illuminate\Database\Seeder;

/**
 * Adds the expressions and cultural insights that the required Indonesia and
 * Japan materials need to support the Practice stage.
 *
 * Reading sections stay in {@see LearningMaterialContent}; this seeder only
 * fills the language-enrichment gap. Optional context materials remain
 * reading-only by design. Every write is keyed by lesson + original text/title,
 * so re-running it is safe.
 */
class IndonesiaJapanEnrichmentSeeder extends Seeder
{
    public function run(): void
    {
        foreach (LessonEnrichmentContent::all() as $lessonSlug => $definition) {
            $lesson = Lesson::where('slug', $lessonSlug)->first();

            if (! $lesson) {
                continue;
            }

            $this->expressions($lesson, $definition['expressions']);
            $this->insights($lesson, $definition['insights']);
        }

        $this->command?->info('Indonesia and Japan required materials enriched.');
    }

    /**
     * @param  array<int, array<string, mixed>>  $expressions
     */
    private function expressions(Lesson $lesson, array $expressions): void
    {
        foreach ($expressions as $expression) {
            Expression::updateOrCreate(
                [
                    'lesson_id' => $lesson->id,
                    'original_text' => $expression['original_text'],
                ],
                $expression,
            );
        }
    }

    /**
     * @param  array<int, array{title: string, body: string, sort_order: int}>  $insights
     */
    private function insights(Lesson $lesson, array $insights): void
    {
        foreach ($insights as $insight) {
            CultureInsight::updateOrCreate(
                [
                    'lesson_id' => $lesson->id,
                    'title' => $insight['title'],
                ],
                $insight,
            );
        }
    }
}
