<?php

namespace Database\Seeders;

use App\Models\Scenario;
use Illuminate\Database\Seeder;

class MissionLearningLinksSeeder extends Seeder
{
    public function run(): void
    {
        $missions = Scenario::where('title', 'First Day at School')
            ->whereHas('journey', fn ($query) => $query->where('slug', 'meeting-new-people-japan'))
            ->with(['journey.lessons', 'situations.choices'])->get();

        foreach ($missions as $mission) {
            if ($mission->estimated_duration_minutes === null) {
                $mission->update(['estimated_duration_minutes' => 5]);
            }

            foreach ($mission->situations as $situation) {
                $slug = match ($situation->order) {
                    1, 2 => 'sapaan-dan-perkenalan',
                    3 => 'etika-saat-bertemu-orang-baru',
                    default => null,
                };
                $lesson = $mission->journey->lessons->firstWhere('slug', $slug);
                if ($slug === null || $lesson === null) {
                    continue;
                }

                foreach ($situation->choices as $choice) {
                    if ($choice->related_lesson_id === null) {
                        $choice->update(['related_lesson_id' => $lesson->id]);
                    }
                }
            }
        }
    }
}
