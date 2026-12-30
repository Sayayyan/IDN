<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            CountrySeeder::class,
            CategorySeeder::class,
            JourneySeeder::class,
            ScenarioSeeder::class,
            QuizSeeder::class,
            AchievementSeeder::class,
            AdminUserSeeder::class,
            DemoAccountSeeder::class,
            TeamSeeder::class,
            LearningMaterialSeeder::class,
        ]);

        $this->call(LearningMaterialBackfillSeeder::class);
        $this->call(KoreaUkRequiredContentSeeder::class);
        $this->call(MissionLearningLinksSeeder::class);
        $this->call(CompleteJourneyContentSeeder::class);
        $this->call(IndonesiaJapanEnrichmentSeeder::class);
        $this->call(ComparisonContentSeeder::class);
        $this->call(PracticeSeeder::class);
        $this->call(ModuleContentSeeder::class);
        $this->call(CrossCulturalContentSeeder::class);
    }
}
