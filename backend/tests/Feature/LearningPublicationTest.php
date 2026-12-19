<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use App\Models\Scenario;
use App\Models\ScenarioChoice;
use App\Models\ScenarioSituation;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class LearningPublicationTest extends TestCase
{
    use RefreshDatabase;

    private function content(): array
    {
        $user = User::factory()->create(['role' => 'user']);
        $country = Country::create(['name' => 'Japan', 'slug' => 'japan', 'is_published' => true]);
        $category = Category::create(['name' => 'Greetings', 'slug' => 'greetings']);
        $journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'Greetings', 'slug' => 'greetings-japan', 'is_published' => true,
            'is_required' => true, 'sort_order' => 1, 'xp_reward' => 50,
        ]);
        $lesson = Lesson::create([
            'journey_id' => $journey->id, 'title' => 'Material', 'content' => 'Published text',
            'order' => 1, 'is_required' => true, 'is_published' => true,
        ]);
        $scenario = Scenario::create(['journey_id' => $journey->id, 'title' => 'Mission', 'is_published' => true]);
        $entry = ScenarioSituation::create([
            'scenario_id' => $scenario->id, 'order' => 1, 'story_text' => 'Greeting', 'is_entry' => true,
        ]);
        $end = ScenarioSituation::create(['scenario_id' => $scenario->id, 'order' => 2, 'story_text' => 'Goodbye']);
        $first = ScenarioChoice::create([
            'situation_id' => $entry->id, 'choice_text' => 'Greet',
            'feedback_title' => 'Good greeting', 'feedback_body' => 'Saved feedback',
            'feedback_category' => 'good', 'respect_impact' => 2, 'next_situation_id' => $end->id,
        ]);
        $last = ScenarioChoice::create([
            'situation_id' => $end->id, 'choice_text' => 'Say goodbye', 'feedback_category' => 'great',
            'feedback_title' => 'Good goodbye', 'feedback_body' => 'Final feedback',
        ]);
        $quiz = Quiz::create([
            'journey_id' => $journey->id, 'title' => 'Quiz', 'is_published' => true,
            'pass_threshold' => 70, 'xp_reward' => 25,
        ]);
        $question = QuizQuestion::create(['quiz_id' => $quiz->id, 'question_text' => 'Greeting?', 'order' => 1]);
        $option = QuizOption::create(['question_id' => $question->id, 'option_text' => 'Hello', 'is_correct' => true]);

        return compact('user', 'country', 'journey', 'lesson', 'scenario', 'first', 'last', 'quiz', 'question', 'option');
    }

    private function unlockScenario(array $content): void
    {
        UserLessonProgress::create([
            'user_id' => $content['user']->id, 'lesson_id' => $content['lesson']->id, 'completed_at' => now(),
        ]);
        UserJourneyProgress::create([
            'user_id' => $content['user']->id, 'journey_id' => $content['journey']->id,
            'status' => 'in_progress', 'practice_completed_at' => now(),
        ]);
    }

    public static function lessonHierarchy(): array
    {
        return ['draft lesson' => ['lesson'], 'withdrawn journey' => ['journey'], 'withdrawn country' => ['country']];
    }

    public static function parents(): array
    {
        return ['withdrawn journey' => ['journey'], 'withdrawn country' => ['country']];
    }

    public static function missionHierarchy(): array
    {
        return ['withdrawn mission' => ['scenario'], 'withdrawn journey' => ['journey'], 'withdrawn country' => ['country']];
    }

    public static function quizHierarchy(): array
    {
        return ['withdrawn quiz' => ['quiz'], 'withdrawn journey' => ['journey'], 'withdrawn country' => ['country']];
    }

    public function test_public_legacy_lesson_list_excludes_drafts_and_draft_detail_returns_404(): void
    {
        $content = $this->content();
        $draft = Lesson::create([
            'journey_id' => $content['journey']->id, 'title' => 'Draft', 'content' => 'Private draft text',
            'order' => 2, 'is_published' => false,
        ]);
        $slug = $content['journey']->slug;

        $this->getJson('/api/journeys')->assertOk()
            ->assertJsonPath('data.0.lessonCount', 1);
        $this->getJson("/api/countries/{$content['country']->slug}")->assertOk()
            ->assertJsonPath('data.journeys.0.lessonCount', 1);
        $this->getJson("/api/journeys/{$slug}/lessons")->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $content['lesson']->id)
            ->assertJsonMissing(['content' => 'Private draft text']);
        $this->getJson("/api/journeys/{$slug}/lessons/{$draft->id}")->assertNotFound();
        $this->getJson("/api/journeys/{$slug}/lessons/{$content['lesson']->id}")->assertOk()
            ->assertJsonPath('data.content', 'Published text');
    }

    #[DataProvider('lessonHierarchy')]
    public function test_unpublished_lesson_hierarchy_rejects_both_completion_routes_and_start_without_xp(string $level): void
    {
        $content = $this->content();
        $content[$level]->update(['is_published' => false]);
        $lessonId = $content['lesson']->id;
        $this->actingAs($content['user']);

        $this->postJson("/api/lessons/{$lessonId}/complete")->assertNotFound();
        $this->postJson("/api/materials/{$lessonId}/complete")->assertNotFound();
        $this->postJson("/api/materials/{$lessonId}/start")->assertNotFound();

        $this->assertDatabaseCount('user_lesson_progress', 0);
        $this->assertDatabaseCount('user_journey_progress', 0);
        $this->assertDatabaseCount('xp_transactions', 0);
        $this->assertDatabaseCount('user_achievements', 0);
        $this->assertSame(0, $content['user']->fresh()->xp_total);
    }

    #[DataProvider('parents')]
    public function test_withdrawn_parent_hides_all_learner_content_and_rejects_practice(string $level): void
    {
        $content = $this->content();
        $content[$level]->update(['is_published' => false]);
        $journey = $content['journey'];
        $lesson = $content['lesson'];

        $this->getJson('/api/journeys')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/journeys/{$journey->slug}")->assertNotFound();
        $this->getJson("/api/journeys/{$journey->slug}/lessons")->assertNotFound();
        $this->getJson("/api/journeys/{$journey->slug}/lessons/{$lesson->id}")->assertNotFound();
        $this->getJson("/api/journeys/{$journey->slug}/quiz")->assertNotFound();
        $this->getJson('/api/scenarios/'.$content['scenario']->id)->assertNotFound();
        $this->getJson('/api/quizzes/'.$content['quiz']->id)->assertNotFound();
        $this->actingAs($content['user']);
        $this->getJson("/api/journeys/{$journey->slug}/materials")->assertNotFound();
        $this->getJson("/api/journeys/{$journey->slug}/materials/{$lesson->slug}")->assertNotFound();
        $this->getJson("/api/me/progress/journeys/{$journey->id}")->assertNotFound();
        $this->postJson("/api/journeys/{$journey->id}/practice/complete")->assertNotFound();

        $this->assertDatabaseCount('user_lesson_progress', 0);
        $this->assertDatabaseCount('user_journey_progress', 0);
        $this->assertDatabaseCount('xp_transactions', 0);
    }

    #[DataProvider('missionHierarchy')]
    public function test_withdrawn_mission_rejects_new_attempts_choices_replays_and_completion_but_keeps_owner_history(string $level): void
    {
        $content = $this->content();
        $this->unlockScenario($content);
        $attempt = $this->actingAs($content['user'])
            ->postJson('/api/scenarios/'.$content['scenario']->id.'/attempts')
            ->assertCreated()->json('data.attemptId');
        $payload = ['choice_id' => $content['first']->id, 'request_key' => '123e4567-e89b-42d3-a456-426614174000'];
        $this->postJson("/api/scenarios/attempts/{$attempt}/choices", $payload)->assertOk();
        $content[$level]->update(['is_published' => false]);

        $this->getJson('/api/scenarios/'.$content['scenario']->id)->assertNotFound();
        $this->postJson('/api/scenarios/'.$content['scenario']->id.'/attempts')->assertNotFound();
        $this->postJson("/api/scenarios/attempts/{$attempt}/choices", ['choice_id' => $content['last']->id])->assertNotFound();
        $this->postJson("/api/scenarios/attempts/{$attempt}/choices", $payload)->assertNotFound();
        $this->postJson("/api/scenarios/attempts/{$attempt}/complete")->assertNotFound();
        $this->getJson("/api/scenarios/attempts/{$attempt}")->assertOk()
            ->assertJsonCount(1, 'data.decisions')->assertJsonPath('data.decisions.0.choice.feedbackBody', 'Saved feedback');
        $this->getJson('/api/me/mission-attempts?scenario_id='.$content['scenario']->id)->assertOk()
            ->assertJsonPath('data.0.attemptId', $attempt);

        $this->assertDatabaseCount('user_scenario_attempts', 1);
        $this->assertDatabaseCount('user_scenario_choices', 1);
        $this->assertDatabaseHas('user_scenario_attempts', ['id' => $attempt, 'is_completed' => false, 'completed_at' => null, 'respect_score' => 2]);
        $this->assertDatabaseCount('xp_transactions', 0);
        $this->actingAs(User::factory()->create())->getJson("/api/scenarios/attempts/{$attempt}")->assertForbidden();
    }

    #[DataProvider('quizHierarchy')]
    public function test_withdrawn_quiz_rejects_new_attempts_and_existing_attempt_submission_without_rewards(string $level): void
    {
        $content = $this->content();
        $this->unlockScenario($content);
        UserScenarioAttempt::create([
            'user_id' => $content['user']->id, 'scenario_id' => $content['scenario']->id,
            'is_completed' => true, 'completed_at' => now(),
        ]);
        $attempt = $this->actingAs($content['user'])->postJson('/api/quizzes/'.$content['quiz']->id.'/attempts')
            ->assertCreated()->json('data.attemptId');
        $content[$level]->update(['is_published' => false]);

        $this->getJson('/api/quizzes/'.$content['quiz']->id)->assertNotFound();
        $this->postJson('/api/quizzes/'.$content['quiz']->id.'/attempts')->assertNotFound();
        $this->postJson("/api/quizzes/attempts/{$attempt}/submit", [
            'answers' => [['questionId' => $content['question']->id, 'optionId' => $content['option']->id]],
        ])->assertNotFound();

        $this->assertDatabaseCount('quiz_attempts', 1);
        $this->assertDatabaseHas('quiz_attempts', ['id' => $attempt, 'completed_at' => null, 'is_passed' => false]);
        $this->assertDatabaseCount('quiz_answers', 0);
        $this->assertDatabaseCount('xp_transactions', 0);
        $this->assertDatabaseCount('passport_stamps', 0);
        $this->assertSame(0, $content['user']->fresh()->xp_total);
    }

    public function test_published_journey_scope_remains_safe_when_joining_country_sort_columns(): void
    {
        $content = $this->content();

        $journeys = Journey::published()->join('countries', 'countries.id', '=', 'journeys.country_id')
            ->select('journeys.*')->get();

        $this->assertSame([$content['journey']->id], $journeys->modelKeys());
        $content['country']->update(['is_published' => false]);
        $this->assertSame(0, Journey::published()->join('countries', 'countries.id', '=', 'journeys.country_id')->count());
    }
}
