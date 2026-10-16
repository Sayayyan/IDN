<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use App\Models\User;
use App\Services\XpService;
use Database\Seeders\AchievementSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuizProgressTest extends TestCase
{
    use RefreshDatabase;

    private function learner(): User
    {
        $user = User::factory()->create(['role' => 'user']);
        $user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);

        return $user;
    }

    private function journey(array $attributes = []): Journey
    {
        $country = Country::create([
            'name' => 'Japan',
            'slug' => 'japan',
            'flag_emoji' => '🇯🇵',
            'introduction' => 'Intro',
            'sort_order' => 1,
            'is_published' => true,
        ]);

        $category = Category::create([
            'name' => 'First Meeting',
            'slug' => 'first-meeting',
            'description' => 'Description',
        ]);

        return Journey::create(array_merge([
            'country_id' => $country->id,
            'category_id' => $category->id,
            'title' => 'Meeting New People',
            'slug' => 'meeting-new-people-'.uniqid(),
            'description' => 'Description',
            'difficulty' => 'beginner',
            'sort_order' => 1,
            'is_published' => true,
            'xp_reward' => 100,
        ], $attributes));
    }

    private function quiz(): Quiz
    {
        $journey = $this->journey();
        $quiz = Quiz::create([
            'journey_id' => $journey->id,
            'title' => 'Checkpoint',
            'xp_reward' => 120,
            'pass_threshold' => 70,
            'is_published' => true,
        ]);

        $q1 = QuizQuestion::create(['quiz_id' => $quiz->id, 'question_text' => 'Q1', 'order' => 1]);
        QuizOption::create(['question_id' => $q1->id, 'option_text' => 'Right', 'is_correct' => true, 'explanation' => 'Because.']);
        QuizOption::create(['question_id' => $q1->id, 'option_text' => 'Wrong', 'is_correct' => false]);

        $q2 = QuizQuestion::create(['quiz_id' => $quiz->id, 'question_text' => 'Q2', 'order' => 2]);
        QuizOption::create(['question_id' => $q2->id, 'option_text' => 'Right', 'is_correct' => true]);
        QuizOption::create(['question_id' => $q2->id, 'option_text' => 'Wrong', 'is_correct' => false]);

        return $quiz->load('questions.options');
    }

    public function test_quiz_payload_never_exposes_correct_answers(): void
    {
        $quiz = $this->quiz();

        $response = $this->actingAs($this->learner())
            ->getJson("/api/quizzes/{$quiz->id}");

        $response->assertOk();
        $this->assertStringNotContainsString('isCorrect', $response->getContent());
        $this->assertStringNotContainsString('"is_correct"', $response->getContent());
    }

    public function test_passing_a_quiz_awards_xp_once(): void
    {
        $user = $this->learner();
        $quiz = $this->quiz();

        $answers = $quiz->questions->map(fn ($q) => [
            'questionId' => $q->id,
            'optionId' => $q->options->firstWhere('is_correct', true)->id,
        ])->all();

        $start = $this->actingAs($user)->postJson("/api/quizzes/{$quiz->id}/attempts");
        $start->assertCreated();
        $attemptId = $start->json('data.attemptId');

        $submit = $this->actingAs($user)->postJson("/api/quizzes/attempts/{$attemptId}/submit", ['answers' => $answers]);
        $submit->assertOk()
            ->assertJsonPath('data.passed', true)
            ->assertJsonPath('data.percent', 100)
            ->assertJsonPath('data.xpAwarded', 120);

        $user->refresh();
        $this->assertSame(120, $user->xp_total);

        // Submitting the same attempt again must be rejected.
        $this->actingAs($user)
            ->postJson("/api/quizzes/attempts/{$attemptId}/submit", ['answers' => $answers])
            ->assertStatus(422);

        $this->assertSame(120, $user->refresh()->xp_total);
    }

    public function test_failing_a_quiz_awards_no_xp(): void
    {
        $user = $this->learner();
        $quiz = $this->quiz();

        $answers = $quiz->questions->map(fn ($q) => [
            'questionId' => $q->id,
            'optionId' => $q->options->firstWhere('is_correct', false)->id,
        ])->all();

        $attemptId = $this->actingAs($user)
            ->postJson("/api/quizzes/{$quiz->id}/attempts")
            ->json('data.attemptId');

        $this->actingAs($user)
            ->postJson("/api/quizzes/attempts/{$attemptId}/submit", ['answers' => $answers])
            ->assertOk()
            ->assertJsonPath('data.passed', false)
            ->assertJsonPath('data.xpAwarded', 0);

        $this->assertSame(0, $user->refresh()->xp_total);
    }

    public function test_a_user_cannot_submit_another_users_attempt(): void
    {
        $owner = $this->learner();
        $intruder = $this->learner();
        $quiz = $this->quiz();

        $attempt = QuizAttempt::create([
            'user_id' => $owner->id,
            'quiz_id' => $quiz->id,
            'total' => 2,
        ]);

        $this->actingAs($intruder)
            ->postJson("/api/quizzes/attempts/{$attempt->id}/submit", [
                'answers' => [['questionId' => $quiz->questions->first()->id, 'optionId' => null]],
            ])
            ->assertForbidden();
    }

    public function test_completing_a_lesson_awards_xp_once_and_updates_journey(): void
    {
        $user = $this->learner();
        $journey = $this->journey();
        $lesson = Lesson::create([
            'journey_id' => $journey->id,
            'title' => 'Greetings',
            'order' => 1,
            'content' => 'Content',
        ]);

        $first = $this->actingAs($user)->postJson("/api/lessons/{$lesson->id}/complete");
        $first->assertOk()
            ->assertJsonPath('data.alreadyCompleted', false)
            ->assertJsonPath('data.journey.status', 'completed');

        // The journey has a single lesson, so completing it finishes the journey.
        $user->refresh();
        $this->assertSame(20 + 100, $user->xp_total);
        $this->assertSame(2, $user->level);

        $second = $this->actingAs($user)->postJson("/api/lessons/{$lesson->id}/complete");
        $second->assertOk()->assertJsonPath('data.alreadyCompleted', true);

        $this->assertSame(120, $user->refresh()->xp_total);
    }

    public function test_xp_service_never_exceeds_the_daily_cap(): void
    {
        $user = $this->learner();
        $xp = app(XpService::class);

        // Repeated unique awards should stop once the daily cap is hit.
        for ($i = 0; $i < 30; $i++) {
            $xp->award($user, 200, 'test_reason', 'test', $i);
        }

        $user->refresh();
        $this->assertLessThanOrEqual(XpService::DAILY_CAP, $user->xp_total);
        $this->assertSame(XpService::DAILY_CAP, $user->xp_total);
    }

    public function test_progress_endpoint_returns_authoritative_summary(): void
    {
        $user = $this->learner();

        $response = $this->actingAs($user)->getJson('/api/me/progress');

        $response->assertOk()
            ->assertJsonPath('data.summary.totalXp', 0)
            ->assertJsonPath('data.summary.journeysCompleted', 0)
            ->assertJsonStructure([
                'data' => [
                    'summary' => ['culturesExplored', 'journeysCompleted', 'lessonsCompleted', 'totalXp', 'level'],
                    'levelProgress' => ['level', 'current', 'required', 'percent'],
                ],
            ]);
    }

    public function test_achievements_unlock_from_real_activity(): void
    {
        $user = $this->learner();
        $journey = $this->journey();
        $lesson = Lesson::create([
            'journey_id' => $journey->id,
            'title' => 'Lesson',
            'order' => 1,
            'content' => 'Content',
        ]);

        $this->seed(AchievementSeeder::class);

        $this->actingAs($user)->postJson("/api/lessons/{$lesson->id}/complete")->assertOk();

        $this->assertDatabaseHas('user_achievements', ['user_id' => $user->id]);

        $response = $this->actingAs($user)->getJson('/api/me/achievements');
        $response->assertOk();
        $this->assertGreaterThan(0, $response->json('meta.unlocked'));
    }

    public function test_guests_cannot_reach_progress_endpoints(): void
    {
        $this->getJson('/api/me/progress')->assertUnauthorized();
        $this->getJson('/api/me/achievements')->assertUnauthorized();
        $this->postJson('/api/lessons/1/complete')->assertUnauthorized();
    }
}
