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
use App\Models\Scenario;
use App\Models\User;
use App\Models\UserScenarioAttempt;
use App\Services\ProgressionService;
use App\Services\ProgressService;
use App\Services\XpService;
use Database\Seeders\AchievementSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuizProgressTest extends TestCase
{
    use RefreshDatabase;

    private ?Journey $lastJourney = null;

    private ?Lesson $lastMaterial = null;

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

        // One required material so the quiz stage can be unlocked in tests
        // (quiz requires materials + practice + scenario under the new rules).
        $material = Lesson::create([
            'journey_id' => $journey->id,
            'title' => 'Bahan Belajar',
            'order' => 1,
            'is_published' => true,
            'is_required' => true,
        ]);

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

        $this->lastJourney = $journey;
        $this->lastMaterial = $material;

        return $quiz->load('questions.options');
    }

    /** Unlock quiz prerequisites: complete materials + practice + scenario. */
    private function unlockQuizStages(User $user, Journey $journey, Lesson $material): void
    {
        $service = app(ProgressService::class);
        $service->completeLesson($user, $material);
        app(ProgressionService::class)->completePractice($user, $journey);

        $scenario = Scenario::create([
            'journey_id' => $journey->id,
            'title' => 'Simulasi',
            'is_published' => true,
        ]);
        UserScenarioAttempt::create([
            'user_id' => $user->id,
            'scenario_id' => $scenario->id,
            'started_at' => now(),
            'completed_at' => now(),
            'is_completed' => true,
        ]);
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
        $this->unlockQuizStages($user, $this->lastJourney, $this->lastMaterial);

        // Sanity: the gate now allows the attempt.
        $this->actingAs($user)
            ->postJson("/api/quizzes/{$quiz->id}/attempts")
            ->assertCreated();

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

        // Unlock stages awarded lesson (20) + practice (30) XP, plus the
        // journey completion reward (xp_reward = 100) from passing the quiz.
        $expected = 120 + 20 + (int) config('gamification.practice_xp', 30) + 100;
        $user->refresh();
        $this->assertSame($expected, $user->xp_total);

        // Submitting the same attempt again must be rejected.
        $this->actingAs($user)
            ->postJson("/api/quizzes/attempts/{$attemptId}/submit", ['answers' => $answers])
            ->assertStatus(422);

        $this->assertSame($expected, $user->refresh()->xp_total);
    }

    public function test_duplicate_answers_cannot_inflate_a_quiz_score(): void
    {
        $user = $this->learner();
        $quiz = $this->quiz();
        $this->unlockQuizStages($user, $this->lastJourney, $this->lastMaterial);
        $attemptId = $this->actingAs($user)->postJson("/api/quizzes/{$quiz->id}/attempts")->json('data.attemptId');
        $question = $quiz->questions->first();
        $answer = ['questionId' => $question->id, 'optionId' => $question->options->firstWhere('is_correct', true)->id];

        $this->postJson("/api/quizzes/attempts/{$attemptId}/submit", ['answers' => [$answer, $answer]])
            ->assertUnprocessable();
        $this->assertDatabaseHas('quiz_attempts', ['id' => $attemptId, 'completed_at' => null, 'score' => 0]);
        $this->assertDatabaseMissing('quiz_answers', ['attempt_id' => $attemptId]);
    }

    public function test_quiz_option_must_belong_to_the_submitted_question(): void
    {
        $user = $this->learner();
        $quiz = $this->quiz();
        $this->unlockQuizStages($user, $this->lastJourney, $this->lastMaterial);
        $attemptId = $this->actingAs($user)->postJson("/api/quizzes/{$quiz->id}/attempts")->json('data.attemptId');

        $this->postJson("/api/quizzes/attempts/{$attemptId}/submit", ['answers' => [[
            'questionId' => $quiz->questions->first()->id,
            'optionId' => $quiz->questions->last()->options->first()->id,
        ]]])->assertUnprocessable();
        $this->assertDatabaseMissing('quiz_answers', ['attempt_id' => $attemptId]);
        $this->assertDatabaseHas('quiz_attempts', ['id' => $attemptId, 'completed_at' => null]);
    }

    public function test_failing_a_quiz_awards_no_xp(): void
    {
        $user = $this->learner();
        $quiz = $this->quiz();
        $this->unlockQuizStages($user, $this->lastJourney, $this->lastMaterial);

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

        // Unlock stages awarded lesson + practice XP; failing quiz adds none.
        $expected = 20 + (int) config('gamification.practice_xp', 30);
        $this->assertSame($expected, $user->refresh()->xp_total);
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
            'is_published' => true,
            'is_required' => true,
        ]);

        $first = $this->actingAs($user)->postJson("/api/lessons/{$lesson->id}/complete");
        $first->assertOk()
            ->assertJsonPath('data.alreadyCompleted', false)
            // Under the staged flow, finishing materials keeps the journey in
            // progress: practice, scenario, and quiz stages still remain.
            ->assertJsonPath('data.journey.status', 'in_progress');

        // Completing the only material awards lesson XP (journey XP now comes
        // from completing ALL stages, not lessons alone).
        $user->refresh();
        $this->assertSame(20, $user->xp_total);

        $second = $this->actingAs($user)->postJson("/api/lessons/{$lesson->id}/complete");
        $second->assertOk()->assertJsonPath('data.alreadyCompleted', true);

        $this->assertSame(20, $user->refresh()->xp_total);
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
