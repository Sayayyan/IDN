<?php

namespace Tests\Feature;

use App\Models\Achievement;
use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\Scenario;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserScenarioAttempt;
use App\Services\AchievementService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JourneyProgressSignalsTest extends TestCase
{
    use RefreshDatabase;

    private function learner(): User
    {
        $user = User::factory()->create(['role' => 'user']);
        $user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);

        return $user;
    }

    private function journeyWithContent(): array
    {
        $country = Country::create([
            'name' => 'Japan',
            'slug' => 'japan-'.uniqid(),
            'flag_emoji' => '🇯🇵',
            'introduction' => 'Intro',
            'sort_order' => 1,
            'is_published' => true,
        ]);
        $category = Category::create([
            'name' => 'Cat',
            'slug' => 'cat-'.uniqid(),
            'description' => 'Description',
        ]);
        $journey = Journey::create([
            'country_id' => $country->id,
            'category_id' => $category->id,
            'title' => 'Journey',
            'slug' => 'journey-'.uniqid(),
            'description' => 'Description',
            'difficulty' => 'beginner',
            'sort_order' => 1,
            'is_published' => true,
            'xp_reward' => 100,
        ]);
        $lessons = [
            Lesson::create(['journey_id' => $journey->id, 'title' => 'L1', 'order' => 1, 'content' => 'C']),
            Lesson::create(['journey_id' => $journey->id, 'title' => 'L2', 'order' => 2, 'content' => 'C']),
        ];
        $scenario = Scenario::create([
            'journey_id' => $journey->id,
            'title' => 'Scenario',
            'description' => 'Desc',
            'is_published' => true,
        ]);
        $quiz = Quiz::create([
            'journey_id' => $journey->id,
            'title' => 'Quiz',
            'xp_reward' => 50,
            'pass_threshold' => 70,
            'is_published' => true,
        ]);

        return [$country, $journey, $lessons, $scenario, $quiz];
    }

    public function test_progress_reports_real_lesson_counts_and_open_flags(): void
    {
        $user = $this->learner();
        [$country, $journey, $lessons] = $this->journeyWithContent();

        $this->actingAs($user)->postJson("/api/lessons/{$lessons[0]->id}/complete")->assertOk();

        $this->actingAs($user)->getJson('/api/me/progress')->assertOk()
            ->assertJsonPath('data.journeys.0.journeyId', $journey->id)
            ->assertJsonPath('data.journeys.0.status', 'in_progress')
            ->assertJsonPath('data.journeys.0.totalLessons', 2)
            ->assertJsonPath('data.journeys.0.completedLessons', 1)
            ->assertJsonPath('data.journeys.0.requiredLessons', 2)
            ->assertJsonPath('data.journeys.0.requiredCompleted', 1)
            ->assertJsonPath('data.journeys.0.materialsCompleted', false)
            ->assertJsonPath('data.journeys.0.scenarioCompleted', false)
            ->assertJsonPath('data.journeys.0.quizPassed', false)
            ->assertJsonStructure(['data' => ['journeys' => [['lastActivityAt']]]]);
    }

    public function test_optional_materials_do_not_count_toward_the_materials_gate(): void
    {
        $user = $this->learner();
        [$country, $journey, $lessons] = $this->journeyWithContent();

        $optional = Lesson::create([
            'journey_id' => $journey->id,
            'title' => 'School Life',
            'order' => 3,
            'content' => 'C',
            'topic' => 'school',
            'is_required' => false,
        ]);
        Lesson::create([
            'journey_id' => $journey->id,
            'title' => 'Draft material',
            'order' => 4,
            'content' => 'C',
            'is_published' => false,
        ]);

        // Reading only the optional material leaves the materials stage open.
        $this->actingAs($user)->postJson("/api/lessons/{$optional->id}/complete")->assertOk();

        $this->actingAs($user)->getJson('/api/me/progress')->assertOk()
            ->assertJsonPath('data.journeys.0.totalLessons', 3)
            ->assertJsonPath('data.journeys.0.completedLessons', 1)
            ->assertJsonPath('data.journeys.0.requiredLessons', 2)
            ->assertJsonPath('data.journeys.0.requiredCompleted', 0)
            ->assertJsonPath('data.journeys.0.materialsCompleted', false);

        // The completion response carries the same authoritative gate.
        $response = $this->actingAs($user)
            ->postJson("/api/lessons/{$lessons[0]->id}/complete")
            ->assertOk();

        $this->assertFalse($response->json('data.journey.materialsCompleted'));
        $this->assertSame(1, $response->json('data.journey.requiredCompleted'));

        // Finishing every required material closes the stage.
        $this->actingAs($user)->postJson("/api/lessons/{$lessons[1]->id}/complete")->assertOk();

        $this->actingAs($user)->getJson('/api/me/progress')->assertOk()
            ->assertJsonPath('data.journeys.0.completedLessons', 3)
            ->assertJsonPath('data.journeys.0.requiredCompleted', 2)
            ->assertJsonPath('data.journeys.0.materialsCompleted', true);

        $this->actingAs($user)
            ->getJson("/api/me/progress/journeys/{$journey->id}")
            ->assertOk()
            ->assertJsonPath('data.progress.materialsCompleted', true)
            ->assertJsonPath('data.progress.requiredLessons', 2);
    }

    public function test_completed_scenario_and_passed_quiz_flip_their_flags(): void
    {
        $user = $this->learner();
        [$country, $journey, $lessons, $scenario, $quiz] = $this->journeyWithContent();

        $this->actingAs($user)->postJson("/api/lessons/{$lessons[0]->id}/complete")->assertOk();

        UserScenarioAttempt::create([
            'user_id' => $user->id,
            'scenario_id' => $scenario->id,
            'is_completed' => true,
            'completed_at' => now(),
        ]);
        QuizAttempt::create([
            'user_id' => $user->id,
            'quiz_id' => $quiz->id,
            'score' => 1,
            'total' => 1,
            'is_passed' => true,
            'completed_at' => now(),
        ]);

        $this->actingAs($user)->getJson('/api/me/progress')->assertOk()
            ->assertJsonPath('data.journeys.0.scenarioCompleted', true)
            ->assertJsonPath('data.journeys.0.quizPassed', true);
    }

    public function test_auth_me_exposes_saved_culture_interests(): void
    {
        $user = $this->learner();
        [$country] = $this->journeyWithContent();
        $user->cultureInterests()->sync([$country->id]);

        $this->actingAs($user)->getJson('/api/auth/me')->assertOk()
            ->assertJsonPath('data.cultureInterestIds', [$country->id]);
    }

    public function test_opening_a_material_does_not_count_as_completion_or_unlock_a_lesson_achievement(): void
    {
        $user = $this->learner();
        [$country, $journey, $lessons] = $this->journeyWithContent();
        $lessons[0]->update(['is_published' => true, 'is_required' => true]);
        $achievement = Achievement::create([
            'slug' => 'first-completed-lesson', 'name' => 'First lesson', 'description' => 'Complete one material.',
            'requirement_type' => 'lessons_completed', 'requirement_value' => 1, 'xp_reward' => 10,
        ]);

        $this->actingAs($user)->getJson("/api/journeys/{$journey->slug}/materials/{$lessons[0]->slug}")->assertOk();

        $this->getJson('/api/me/progress')->assertOk()
            ->assertJsonPath('data.summary.lessonsCompleted', 0)
            ->assertJsonPath('data.completedLessonIds', [])
            ->assertJsonPath('data.journeys.0.completedLessons', 0)
            ->assertJsonPath('data.journeys.0.practiceCompleted', false);
        $this->getJson("/api/me/progress/journeys/{$journey->id}")->assertOk()
            ->assertJsonPath('data.completedLessonIds', [])
            ->assertJsonPath('data.progress.completedLessons', 0)
            ->assertJsonPath('data.progress.practiceCompleted', false);
        $this->assertSame([], app(AchievementService::class)->evaluate($user));
        $this->assertDatabaseMissing('user_achievements', ['user_id' => $user->id, 'achievement_id' => $achievement->id]);
        $this->assertDatabaseCount('xp_transactions', 0);

        $this->postJson("/api/materials/{$lessons[0]->id}/complete")->assertOk();

        $this->getJson('/api/me/progress')->assertOk()
            ->assertJsonPath('data.summary.lessonsCompleted', 1)
            ->assertJsonPath('data.completedLessonIds', [$lessons[0]->id])
            ->assertJsonPath('data.journeys.0.completedLessons', 1);
        $this->assertDatabaseHas('user_achievements', ['user_id' => $user->id, 'achievement_id' => $achievement->id]);
    }

    public function test_any_published_scenario_is_sufficient_and_practice_is_exposed_on_both_progress_views(): void
    {
        $user = $this->learner();
        [$country, $journey, $lessons, $scenario] = $this->journeyWithContent();
        Scenario::create(['journey_id' => $journey->id, 'title' => 'Another mission', 'is_published' => true]);
        UserJourneyProgress::create([
            'user_id' => $user->id, 'journey_id' => $journey->id,
            'status' => 'in_progress', 'practice_completed_at' => now(),
        ]);
        UserScenarioAttempt::create([
            'user_id' => $user->id, 'scenario_id' => $scenario->id,
            'is_completed' => true, 'completed_at' => now(),
        ]);

        $this->actingAs($user)->getJson('/api/me/progress')->assertOk()
            ->assertJsonPath('data.journeys.0.scenarioCompleted', true)
            ->assertJsonPath('data.journeys.0.practiceCompleted', true);
        $this->getJson("/api/me/progress/journeys/{$journey->id}")->assertOk()
            ->assertJsonPath('data.progress.scenarioCompleted', true)
            ->assertJsonPath('data.progress.practiceCompleted', true)
            ->assertJsonPath('data.stages.stages.scenario.status', 'done');
    }

    public function test_guest_cannot_access_progress(): void
    {
        $this->getJson('/api/me/progress')->assertUnauthorized();
    }
}
