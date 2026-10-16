<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\Scenario;
use App\Models\User;
use App\Models\UserScenarioAttempt;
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
            ->assertJsonPath('data.journeys.0.scenarioCompleted', false)
            ->assertJsonPath('data.journeys.0.quizPassed', false)
            ->assertJsonStructure(['data' => ['journeys' => [['lastActivityAt']]]]);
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

    public function test_guest_cannot_access_progress(): void
    {
        $this->getJson('/api/me/progress')->assertUnauthorized();
    }
}
