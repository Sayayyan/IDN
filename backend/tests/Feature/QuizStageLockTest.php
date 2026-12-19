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
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserScenarioAttempt;
use App\Services\ProgressionService;
use App\Services\ProgressService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Quiz stage lock + full journey completion requires every mandatory stage.
 */
class QuizStageLockTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Country $country;

    private Journey $journey;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['role' => 'user']);
        $this->user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);

        $this->country = Country::create([
            'name' => 'Japan', 'slug' => 'japan-'.uniqid(), 'flag_emoji' => '🇯🇵',
            'introduction' => 'Intro', 'sort_order' => 1, 'is_published' => true,
        ]);
        $category = Category::create([
            'name' => 'First Meeting', 'slug' => 'cat-'.uniqid(), 'description' => 'D',
        ]);

        $this->journey = Journey::create([
            'country_id' => $this->country->id, 'category_id' => $category->id,
            'title' => 'Meeting New People', 'slug' => 'mnp-'.uniqid(),
            'description' => 'D', 'difficulty' => 'beginner',
            'sort_order' => 1, 'is_published' => true, 'xp_reward' => 100,
        ]);
    }

    private function material(): Lesson
    {
        static $i = 0;

        return Lesson::create([
            'journey_id' => $this->journey->id,
            'title' => 'Material '.(++$i), 'order' => $i,
            'is_published' => true, 'is_required' => true,
        ]);
    }

    private function quiz(): Quiz
    {
        $quiz = Quiz::create([
            'journey_id' => $this->journey->id,
            'title' => 'Checkpoint', 'xp_reward' => 120,
            'pass_threshold' => 70, 'is_published' => true,
        ]);
        $q = QuizQuestion::create(['quiz_id' => $quiz->id, 'question_text' => 'Q1', 'order' => 1]);
        QuizOption::create(['question_id' => $q->id, 'option_text' => 'Right', 'is_correct' => true]);
        QuizOption::create(['question_id' => $q->id, 'option_text' => 'Wrong', 'is_correct' => false]);

        return $quiz;
    }

    private function unlockThroughScenario(): Quiz
    {
        $quiz = $this->quiz();
        $m = $this->material();

        $service = app(ProgressionService::class);
        app(ProgressService::class)->completeLesson($this->user, $m);
        $service->completePractice($this->user, $this->journey);

        $scenario = Scenario::create([
            'journey_id' => $this->journey->id, 'title' => 'Simulasi', 'is_published' => true,
        ]);
        UserScenarioAttempt::create([
            'user_id' => $this->user->id, 'scenario_id' => $scenario->id,
            'started_at' => now(), 'completed_at' => now(), 'is_completed' => true,
        ]);

        return $quiz;
    }

    public function test_user_cannot_start_quiz_before_prerequisites(): void
    {
        $quiz = $this->quiz();
        $this->material(); // incomplete materials

        $this->actingAs($this->user)
            ->postJson("/api/quizzes/{$quiz->id}/attempts")
            ->assertStatus(403)
            ->assertJsonPath('code', 'PREREQUISITE_NOT_COMPLETED')
            ->assertJsonPath('required_stage', 'materials');
    }

    public function test_user_cannot_start_quiz_with_only_materials_done(): void
    {
        $quiz = $this->quiz();
        $m = $this->material();
        app(ProgressService::class)->completeLesson($this->user, $m);

        $this->actingAs($this->user)
            ->postJson("/api/quizzes/{$quiz->id}/attempts")
            ->assertStatus(403);
    }

    public function test_user_can_start_quiz_after_all_stages_complete(): void
    {
        $quiz = $this->unlockThroughScenario();

        $this->actingAs($this->user)
            ->postJson("/api/quizzes/{$quiz->id}/attempts")
            ->assertCreated();
    }

    public function test_quiz_failure_does_not_complete_journey_and_passing_does(): void
    {
        $quiz = $this->unlockThroughScenario();
        $question = $quiz->questions->first();

        // Fail: pick the wrong option.
        $failAttemptId = $this->actingAs($this->user)
            ->postJson("/api/quizzes/{$quiz->id}/attempts")
            ->json('data.attemptId');

        $this->actingAs($this->user)
            ->postJson("/api/quizzes/attempts/{$failAttemptId}/submit", [
                'answers' => [['questionId' => $question->id, 'optionId' => $question->options->firstWhere('is_correct', false)->id]],
            ])
            ->assertOk()
            ->assertJsonPath('data.passed', false);

        $journeyProgress = UserJourneyProgress::where('user_id', $this->user->id)
            ->where('journey_id', $this->journey->id)->first();
        $this->assertNotSame('completed', $journeyProgress?->status ?? 'not_started');

        // Pass: pick the correct option.
        $passAttemptId = $this->actingAs($this->user)
            ->postJson("/api/quizzes/{$quiz->id}/attempts")
            ->json('data.attemptId');

        $this->actingAs($this->user)
            ->postJson("/api/quizzes/attempts/{$passAttemptId}/submit", [
                'answers' => [['questionId' => $question->id, 'optionId' => $question->options->firstWhere('is_correct', true)->id]],
            ])
            ->assertOk()
            ->assertJsonPath('data.passed', true);

        // Quiz passed ⇒ every mandatory stage done ⇒ journey completed.
        $journeyProgress->refresh();
        $this->assertSame('completed', $journeyProgress->status);
        $this->assertNotNull($journeyProgress->completed_at);
    }

    public function test_repeated_quiz_passing_does_not_duplicate_rewards(): void
    {
        $quiz = $this->unlockThroughScenario();
        $question = $quiz->questions->first();
        $correctOption = $question->options->firstWhere('is_correct', true)->id;
        $answers = ['answers' => [['questionId' => $question->id, 'optionId' => $correctOption]]];

        $firstXp = $this->actingAs($this->user)
            ->postJson("/api/quizzes/attempts/{$this->newAttempt($quiz)}/submit", $answers)
            ->json('data.xpTotal');

        // Retake and pass again.
        $secondXp = $this->actingAs($this->user)
            ->postJson("/api/quizzes/attempts/{$this->newAttempt($quiz)}/submit", $answers)
            ->json('data.xpTotal');

        $this->assertSame($firstXp, $secondXp);
    }

    private function newAttempt(Quiz $quiz): int
    {
        return $this->actingAs($this->user)
            ->postJson("/api/quizzes/{$quiz->id}/attempts")
            ->json('data.attemptId');
    }
}
