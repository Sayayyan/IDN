<?php

use Database\Seeders\ContextMaterialContent;
use Database\Seeders\LearningMaterialContent;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Backfills the Bahan Belajar context materials on existing installs:
 *
 *  - the original six communication materials get the `basics` topic;
 *  - the ten context materials (school, home, community, climate, unique for
 *    Japan and Indonesia) are inserted with their authored sections.
 *
 * Every step is guarded by slug and by an empty topic / missing row, so Admin
 * edits survive and re-running the migration is a no-op. Materials are
 * optional so the practice gate of existing learners does not move.
 */
return new class extends Migration
{
    public function up(): void
    {
        foreach (LearningMaterialContent::all() as $material) {
            DB::table('lessons')
                ->where('slug', $material['slug'])
                ->whereNull('topic')
                ->update(['topic' => 'basics']);
        }

        foreach (ContextMaterialContent::all() as $definition) {
            $journeyId = DB::table('journeys')
                ->where('slug', $definition['journey'])
                ->value('id');

            if ($journeyId === null) {
                continue;
            }

            $lesson = DB::table('lessons')->where('slug', $definition['slug'])->first();

            if ($lesson !== null) {
                if ($lesson->topic === null) {
                    DB::table('lessons')
                        ->where('id', $lesson->id)
                        ->update(['topic' => $definition['topic'], 'updated_at' => now()]);
                }

                continue;
            }

            $order = $definition['order'];

            // Never reuse a position an Admin already filled.
            if (DB::table('lessons')->where('journey_id', $journeyId)->where('order', $order)->exists()) {
                $order = ((int) DB::table('lessons')->where('journey_id', $journeyId)->max('order')) + 1;
            }

            $lessonId = DB::table('lessons')->insertGetId([
                'journey_id' => $journeyId,
                'title' => $definition['title'],
                'slug' => $definition['slug'],
                'order' => $order,
                'content' => null,
                'summary' => $definition['summary'],
                'estimated_minutes' => $definition['minutes'],
                'topic' => $definition['topic'],
                'is_required' => false,
                'is_published' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            foreach ($definition['sections'] as $i => [$type, $title, $content]) {
                DB::table('lesson_sections')->insert([
                    'lesson_id' => $lessonId,
                    'type' => $type,
                    'title' => $title,
                    'content' => $content,
                    'sort_order' => ($i + 1) * 10,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    /**
     * Removes only context materials that still carry their seeded title, so an
     * Admin-authored replacement is left in place.
     */
    public function down(): void
    {
        foreach (ContextMaterialContent::all() as $definition) {
            DB::table('lessons')
                ->where('slug', $definition['slug'])
                ->where('title', $definition['title'])
                ->delete();
        }
    }
};
