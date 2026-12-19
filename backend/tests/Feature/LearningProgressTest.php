<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\Scenario;
use App\Models\ScenarioSituation;
use App\Models\User;
use App\Models\UserLessonProgress;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LearningProgressTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_learning_progress(): void
    {
        $this->getJson('/api/me/learning-progress')->assertUnauthorized();
    }

    public function test_learner_without_active_culture_gets_a_clear_choice(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->getJson('/api/me/learning-progress')->assertOk()
            ->assertJsonPath('data.activeCulture', null)
            ->assertJsonPath('data.journey', null)
            ->assertJsonPath('data.nextAction.type', 'choose_culture')
            ->assertJsonPath('data.nextAction.url', '/explore');
    }

    public function test_materials_and_scores_are_reported_separately(): void
    {
        $user = User::factory()->create();
        $country = Country::create([
            'name' => 'Japan', 'slug' => 'japan-'.uniqid(), 'flag_emoji' => '🇯🇵',
            'introduction' => 'Intro', 'sort_order' => 1, 'is_published' => true,
        ]);
        $category = Category::create([
            'name' => 'Greetings', 'slug' => 'greetings-'.uniqid(), 'description' => 'Greetings',
        ]);
        $journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'Meeting new people', 'slug' => 'meeting-'.uniqid(),
            'description' => 'Description', 'difficulty' => 'beginner', 'is_required' => true,
            'sort_order' => 1, 'is_published' => true, 'xp_reward' => 100,
        ]);
        $lesson = Lesson::create([
            'journey_id' => $journey->id, 'title' => 'Greeting in context', 'order' => 1,
            'content' => 'Material', 'is_published' => true, 'is_required' => true,
        ]);
        UserProfile::create(['user_id' => $user->id, 'active_country_id' => $country->id]);
        UserLessonProgress::create([
            'user_id' => $user->id, 'lesson_id' => $lesson->id,
            'started_at' => now(), 'completed_at' => now(),
        ]);
        $quiz = Quiz::create([
            'journey_id' => $journey->id, 'title' => 'Quiz', 'is_published' => true,
            'pass_threshold' => 70, 'xp_reward' => 50,
        ]);
        QuizAttempt::create([
            'user_id' => $user->id, 'quiz_id' => $quiz->id,
            'completed_at' => now(), 'score' => 2, 'total' => 4, 'is_passed' => false,
        ]);

        $this->actingAs($user)->getJson('/api/me/learning-progress')->assertOk()
            ->assertJsonPath('data.activeCulture.name', 'Japan')
            ->assertJsonPath('data.journey.materials.completed', 1)
            ->assertJsonPath('data.journey.materials.total', 1)
            ->assertJsonPath('data.journey.materials.status', 'done')
            ->assertJsonPath('data.journey.practice.status', 'not_started')
            ->assertJsonPath('data.journey.scenario.status', 'locked')
            ->assertJsonPath('data.journey.quiz.status', 'locked')
            ->assertJsonPath('data.journey.quiz.score', 2)
            ->assertJsonPath('data.journey.quiz.total', 4);
    }

    public function test_simulation_stays_locked_until_practice_is_complete(): void
    {
        $user = User::factory()->create();
        $country = Country::create([
            'name' => 'Japan', 'slug' => 'japan-'.uniqid(), 'flag_emoji' => '🇯🇵',
            'introduction' => 'Intro', 'sort_order' => 1, 'is_published' => true,
        ]);
        $category = Category::create([
            'name' => 'Greetings', 'slug' => 'greetings-'.uniqid(), 'description' => 'Greetings',
        ]);
        $journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'Meeting new people', 'slug' => 'meeting-'.uniqid(),
            'description' => 'Description', 'difficulty' => 'beginner', 'is_required' => true,
            'sort_order' => 1, 'is_published' => true, 'xp_reward' => 100,
        ]);
        $lesson = Lesson::create([
            'journey_id' => $journey->id, 'title' => 'Greeting in context', 'order' => 1,
            'content' => 'Material', 'is_published' => true, 'is_required' => true,
        ]);
        $scenario = Scenario::create([
            'journey_id' => $journey->id, 'title' => 'Mission', 'description' => 'Description',
            'is_published' => true,
        ]);
        ScenarioSituation::create([
            'scenario_id' => $scenario->id, 'order' => 1, 'story_text' => 'Story',
            'character_name' => 'Guide', 'is_entry' => true,
        ]);
        UserProfile::create(['user_id' => $user->id, 'active_country_id' => $country->id]);
        UserLessonProgress::create([
            'user_id' => $user->id, 'lesson_id' => $lesson->id,
            'started_at' => now(), 'completed_at' => now(),
        ]);

        $this->actingAs($user)->getJson('/api/me/learning-progress')->assertOk()
            ->assertJsonPath('data.journey.scenario.completed', 0)
            ->assertJsonPath('data.journey.scenario.total', 1)
            ->assertJsonPath('data.journey.scenario.status', 'locked');
    }
}
