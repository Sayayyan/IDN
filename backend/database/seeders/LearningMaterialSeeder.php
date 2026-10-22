<?php

namespace Database\Seeders;

use App\Models\Journey;
use App\Models\Lesson;
use App\Models\LessonSection;
use Illuminate\Database\Seeder;

/**
 * Seeds structured reading materials (Bahan Belajar) for the flagship
 * "Meeting New People" journeys.
 *
 * Copy comes from {@see LearningMaterialContent} (core communication
 * materials) and {@see ContextMaterialContent} (school, home, community,
 * climate, and distinctive details). English is the source language;
 * Indonesian is supplied by the frontend content catalog. Cultural copy
 * deliberately avoids absolute statements: "commonly", "in many situations",
 * "can vary".
 */
class LearningMaterialSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->definitions() as $definition) {
            $journey = Journey::where('slug', $definition['journey'])->first();

            if (! $journey) {
                continue;
            }

            $this->material($journey, $definition);
        }
    }

    /**
     * Core materials keep their "basics" topic and required status; context
     * materials declare their own topic and are optional.
     *
     * @return array<int, array{
     *     journey: string,
     *     order: int,
     *     slug: string,
     *     title: string,
     *     summary: string,
     *     minutes: int,
     *     topic: string,
     *     required: bool,
     *     sections: array<int, array{0: string, 1: string, 2: string}>
     * }>
     */
    private function definitions(): array
    {
        $core = array_map(
            fn (array $definition): array => $definition + ['topic' => 'basics', 'required' => true],
            LearningMaterialContent::all(),
        );

        return [...$core, ...ContextMaterialContent::all()];
    }

    /**
     * Create or update one reading material and its sections.
     *
     * Matching by slug (not by order) means a new material can never overwrite
     * an Admin-authored material that happens to share its position.
     *
     * @param  array{journey: string, order: int, slug: string, title: string, summary: string, minutes: int, topic: string, required: bool, sections: array<int, array{type: string, title: string, content: string}>}  $definition
     */
    private function material(Journey $journey, array $definition): void
    {
        $lesson = Lesson::updateOrCreate(
            ['slug' => $definition['slug']],
            [
                'journey_id' => $journey->id,
                'order' => $definition['order'],
                'title' => $definition['title'],
                'content' => null,
                'summary' => $definition['summary'],
                'estimated_minutes' => $definition['minutes'],
                'topic' => $definition['topic'],
                'is_required' => $definition['required'],
                'is_published' => true,
            ],
        );

        $existing = $lesson->sections()->get();

        // Older installs converted the legacy single-content lesson into one
        // untitled section (see LearningMaterialBackfillSeeder). That placeholder
        // is not authored material copy, so replace it. Sections an Admin built
        // afterwards are left untouched.
        $isBackfillPlaceholder = $existing->count() === 1
            && $existing->first()->title === null
            && (int) $existing->first()->sort_order === 1;

        if ($existing->isNotEmpty() && ! $isBackfillPlaceholder) {
            return;
        }

        $existing->each->delete();

        foreach ($definition['sections'] as $i => [$type, $title, $content]) {
            LessonSection::create([
                'lesson_id' => $lesson->id,
                'type' => $type,
                'title' => $title,
                'content' => $content,
                'sort_order' => ($i + 1) * 10,
            ]);
        }
    }
}
