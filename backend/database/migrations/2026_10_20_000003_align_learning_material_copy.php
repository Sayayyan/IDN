<?php

use Database\Seeders\LearningMaterialContent;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Aligns seeded learning materials with the bilingual content catalog.
 *
 * Two problems existed on installs seeded before this change:
 *
 *  1. The material seeder matched lessons by `journey_id` + `order`, so it
 *     overwrote the title/slug/summary of the legacy single-content lesson but
 *     skipped its sections (`sections()->exists()`). The first Japan material
 *     and both Indonesia materials therefore rendered the old greeting lesson
 *     body under a communication/etiquette title. This migration replaces that
 *     backfill placeholder with the authored sections.
 *  2. Titles and section headings were authored in Indonesian while the bodies
 *     were English, so neither locale rendered a single language. English is
 *     now the source language (matching every other seeded entity) and
 *     Indonesian comes from `frontend/src/lib/content-id.ts`.
 *
 * Every update is guarded by the exact seeded value, so Admin edits survive and
 * re-running the migration is a no-op. The section replacement only runs for the
 * single untitled placeholder section produced by LearningMaterialBackfillSeeder.
 */
return new class extends Migration
{
    /** @var array<string, string> material slug => Indonesian title it was seeded with */
    private const SEEDED_TITLES = [
        'mengenal-komunikasi-di-jepang' => 'Mengenal Komunikasi di Jepang',
        'sapaan-dan-perkenalan' => 'Sapaan dan Perkenalan',
        'formalitas-dan-hierarki' => 'Formalitas dan Hierarki',
        'etika-saat-bertemu-orang-baru' => 'Etika Saat Bertemu Orang Baru',
        'mengenal-komunikasi-di-indonesia' => 'Mengenal Komunikasi di Indonesia',
        'sapaan-dan-perkenalan-indonesia' => 'Sapaan dan Perkenalan',
    ];

    /** @var array<string, string> seeded Indonesian section heading => English source heading */
    private const SECTION_TITLES = [
        'Pengantar' => 'Introduction',
        'Membaca situasi' => 'Reading the situation',
        'Bahasa tubuh' => 'Body language',
        'Poin utama' => 'Key takeaway',
        'Sapaan yang sering dipakai' => 'Greetings you will hear',
        'Urutan perkenalan' => 'The order of an introduction',
        'Nama dan jabatan' => 'Names and titles',
        'Tingkat formalitas' => 'Levels of formality',
        'Hierarki dan konteks' => 'Hierarchy and context',
        'Yang sebaiknya dihindari' => 'What to avoid',
        'Sapaan dan membungkuk' => 'Greetings and bowing',
        'Pertukaran kartu nama' => 'Exchanging business cards',
        'Topik pembuka yang aman' => 'Safe opening topics',
        'Bahasa yang merendahkan diri' => 'Self-effacing language',
        'Bahasa Indonesia yang santai' => 'Everyday Indonesian',
        'Pak, Bu, dan Kak' => 'Pak, Bu, and Kak',
        'Perkenalan diri' => 'Introducing yourself',
        'Salaman dan tangan kanan' => 'Handshakes and the right hand',
    ];

    public function up(): void
    {
        foreach (LearningMaterialContent::all() as $material) {
            $lesson = DB::table('lessons')->where('slug', $material['slug'])->first();

            if (! $lesson) {
                continue;
            }

            $this->replaceBackfillPlaceholder($lesson, $material);

            DB::table('lessons')
                ->where('id', $lesson->id)
                ->where('title', self::SEEDED_TITLES[$material['slug']])
                ->update(['title' => $material['title']]);

            DB::table('lessons')
                ->where('id', $lesson->id)
                ->where('summary', Str::limit($material['sections'][0][2], 150))
                ->update(['summary' => $material['summary']]);
        }

        $this->renameSeededSectionTitles();
    }

    /**
     * Replace the single untitled section a pre-material install owns.
     *
     * @param  array{slug: string, sections: array<int, array{0: string, 1: string, 2: string}>}  $material
     */
    private function replaceBackfillPlaceholder(object $lesson, array $material): void
    {
        $sections = DB::table('lesson_sections')->where('lesson_id', $lesson->id)->get();

        $isPlaceholder = $sections->count() === 1
            && $sections->first()->title === null
            && (int) $sections->first()->sort_order === 1;

        if ($sections->isNotEmpty() && ! $isPlaceholder) {
            return;
        }

        if ($isPlaceholder) {
            DB::table('lesson_sections')->where('id', $sections->first()->id)->delete();
        }

        foreach ($material['sections'] as $i => [$type, $title, $content]) {
            DB::table('lesson_sections')->insert([
                'lesson_id' => $lesson->id,
                'type' => $type,
                'title' => $title,
                'content' => $content,
                'sort_order' => ($i + 1) * 10,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    private function renameSeededSectionTitles(): void
    {
        $lessonIds = DB::table('lessons')
            ->whereIn('slug', array_keys(LearningMaterialContent::titlesBySlug()))
            ->pluck('id');

        foreach (self::SECTION_TITLES as $old => $new) {
            DB::table('lesson_sections')
                ->whereIn('lesson_id', $lessonIds)
                ->where('title', $old)
                ->update(['title' => $new, 'updated_at' => now()]);
        }
    }

    /**
     * Restores the Indonesian headings and the truncated summaries. The section
     * replacement is intentionally not reversed: it replaces a stale legacy
     * placeholder with the copy the material title describes.
     */
    public function down(): void
    {
        foreach (LearningMaterialContent::all() as $material) {
            $title = self::SEEDED_TITLES[$material['slug']];

            DB::table('lessons')
                ->where('slug', $material['slug'])
                ->where('title', $material['title'])
                ->update(['title' => $title]);

            DB::table('lessons')
                ->where('slug', $material['slug'])
                ->where('summary', $material['summary'])
                ->update(['summary' => Str::limit($material['sections'][0][2], 150)]);
        }

        $lessonIds = DB::table('lessons')
            ->whereIn('slug', array_keys(LearningMaterialContent::titlesBySlug()))
            ->pluck('id');

        foreach (self::SECTION_TITLES as $old => $new) {
            DB::table('lesson_sections')
                ->whereIn('lesson_id', $lessonIds)
                ->where('title', $new)
                ->update(['title' => $old, 'updated_at' => now()]);
        }
    }
};
