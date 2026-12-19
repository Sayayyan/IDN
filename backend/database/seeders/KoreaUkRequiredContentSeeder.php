<?php

namespace Database\Seeders;

use App\Models\Lesson;
use App\Models\LessonSection;
use Illuminate\Database\Seeder;

/**
 * Expands the required South Korea and United Kingdom materials from the
 * legacy one-sentence paragraph into a real reading path. Existing
 * expressions, insights, practices, scenarios, quizzes, and user progress are
 * untouched. Re-running updates the same section rows by order.
 */
class KoreaUkRequiredContentSeeder extends Seeder
{
    public function run(): void
    {
        foreach (KoreaUkRequiredContent::all() as $lessonSlug => $definition) {
            $lesson = Lesson::where('slug', $lessonSlug)->first();

            if (! $lesson) {
                continue;
            }

            $lesson->update([
                'summary' => $definition['summary'],
                'content' => $definition['intro'],
                'estimated_minutes' => $definition['estimated_minutes'],
            ]);

            foreach ($definition['sections'] as $index => $section) {
                LessonSection::updateOrCreate(
                    [
                        'lesson_id' => $lesson->id,
                        'sort_order' => $index + 1,
                    ],
                    [
                        'type' => $section['type'],
                        'title' => $section['title'],
                        'content' => $section['content'],
                        'metadata' => null,
                    ],
                );
            }

            // Remove any leftover legacy sections beyond the curated set.
            $lesson->sections()
                ->where('sort_order', '>', count($definition['sections']))
                ->delete();
        }

        $this->command?->info('South Korea and United Kingdom required materials expanded.');
    }
}
