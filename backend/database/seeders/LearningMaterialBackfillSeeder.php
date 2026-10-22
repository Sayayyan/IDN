<?php

namespace Database\Seeders;

use App\Models\Lesson;
use App\Models\LessonSection;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserProfile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Backfills the new learning-material structure without destroying data:
 * - legacy lessons (the ones that still carry a `content` paragraph) become
 *   published, required materials;
 * - each lesson's first content paragraph becomes its summary;
 * - lesson content is converted into an intro text section;
 * - progress rows get a started_at (<= completed_at) so they are valid;
 * - users with any journey progress keep their most recent country active.
 *
 * Structured materials created by {@see LearningMaterialSeeder} keep their
 * curated slug, summary and sections; this seeder skips them.
 */
class LearningMaterialBackfillSeeder extends Seeder
{
    public function run(): void
    {
        foreach (Lesson::with('journey')->get() as $lesson) {
            $content = trim((string) $lesson->content);

            // Structured materials store their copy in sections and leave the
            // legacy column empty. They already have a curated slug, summary and
            // publication state, so the backfill must not rewrite them.
            if ($content === '') {
                continue;
            }

            $baseSlug = Str::slug($lesson->title);
            $slug = $baseSlug;
            $i = 2;
            while (Lesson::where('id', '!=', $lesson->id)->where('slug', $slug)->exists()) {
                $slug = $baseSlug.'-'.$i++;
            }

            $summary = mb_substr($content, 0, 160);

            $lesson->update([
                'slug' => $slug,
                'summary' => $summary,
                'estimated_minutes' => 5,
                'is_required' => true,
                'is_published' => true,
            ]);

            if (! LessonSection::where('lesson_id', $lesson->id)->exists()) {
                LessonSection::create([
                    'lesson_id' => $lesson->id,
                    'type' => 'text',
                    'title' => null,
                    'content' => $content,
                    'sort_order' => 1,
                ]);
            }
        }

        // Give existing progress rows a sensible started_at.
        UserLessonProgress::whereNull('started_at')
            ->get()
            ->each(function (UserLessonProgress $row) {
                $row->forceFill(['started_at' => $row->completed_at ?? now()])->save();
            });

        // Preserve existing users: their most recently touched journey's
        // country becomes their Active Culture (null stays null, onboarding
        // will ask new users through Explore instead).
        User::query()->each(function (User $user) {
            $profile = UserProfile::where('user_id', $user->id)->first();
            if (! $profile || $profile->active_country_id !== null) {
                return;
            }

            $countryId = UserJourneyProgress::where('user_journey_progress.user_id', $user->id)
                ->join('journeys', 'journeys.id', '=', 'user_journey_progress.journey_id')
                ->orderByDesc('user_journey_progress.updated_at')
                ->value('journeys.country_id');

            if ($countryId !== null) {
                $profile->forceFill(['active_country_id' => $countryId])->save();
            }
        });
    }
}
