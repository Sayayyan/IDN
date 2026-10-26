<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use App\Models\Scenario;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use App\Services\ProgressionService;
use App\Services\ProgressService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Culture Path: one active culture, sequential journey gating, completion.
 */
class CulturePathTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['role' => 'user']);
        $this->user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);
    }

    private function country(string $name): Country
    {
        return Country::create([
            'name' => $name, 'slug' => strtolower($name).'-'.uniqid(), 'flag_emoji' => '🏳️',
            'introduction' => 'Intro', 'sort_order' => 0, 'is_published' => true,
        ]);
    }

    private function journey(Country $country, int $order): Journey
    {
        $category = Category::create([
            'name' => 'Cat '.$country->id.'-'.$order, 'slug' => 'cat-'.$country->id.'-'.$order, 'description' => 'D',
        ]);

        return Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => "Journey {$order}", 'slug' => "j-{$country->id}-{$order}",
            'description' => 'D', 'difficulty' => 'beginner',
            'sort_order' => $order, 'is_published' => true, 'xp_reward' => 50,
        ]);
    }

    /** Mark a journey fully completed for the user (all four stages). */
    private function completeJourney(Journey $journey): void
    {
        $service = app(ProgressionService::class);
        $lesson = Lesson::create([
            'journey_id' => $journey->id, 'title' => 'M', 'order' => 1,
            'is_published' => true, 'is_required' => true,
        ]);
        app(ProgressService::class)->completeLesson($this->user, $lesson);
        $service->completePractice($this->user, $journey);

        $scenario = Scenario::create([
            'journey_id' => $journey->id, 'title' => 'S', 'is_published' => true,
        ]);
        UserScenarioAttempt::create([
            'user_id' => $this->user->id, 'scenario_id' => $scenario->id,
            'started_at' => now(), 'completed_at' => now(), 'is_completed' => true,
        ]);

        $quiz = Quiz::create([
            'journey_id' => $journey->id, 'title' => 'Q', 'xp_reward' => 0,
            'pass_threshold' => 70, 'is_published' => true,
        ]);
        $question = QuizQuestion::create(['quiz_id' => $quiz->id, 'question_text' => 'Q', 'order' => 1]);
        $option = QuizOption::create(['question_id' => $question->id, 'option_text' => 'R', 'is_correct' => true]);
        $attempt = QuizAttempt::create([
            'user_id' => $this->user->id, 'quiz_id' => $quiz->id, 'total' => 1, 'score' => 1,
            'is_passed' => true, 'started_at' => now(), 'completed_at' => now(),
        ]);
        QuizAnswer::create([
            'attempt_id' => $attempt->id, 'question_id' => $question->id,
            'option_id' => $option->id, 'is_correct' => true,
        ]);

        // In the real flow the quiz submission triggers this; replicate it
        // here since the attempt row is created directly.
        $service->refreshJourneyCompletion($this->user, $journey);
    }

    public function test_first_culture_can_be_started(): void
    {
        $japan = $this->country('Japan');
        $this->journey($japan, 1);

        $this->actingAs($this->user)
            ->postJson("/api/cultures/{$japan->id}/start")
            ->assertOk()
            ->assertJsonPath('data.started', true);
    }

    public function test_second_culture_cannot_start_while_active_incomplete(): void
    {
        $japan = $this->country('Japan');
        $korea = $this->country('South Korea');
        $this->journey($japan, 1);
        $this->journey($korea, 1);

        $this->actingAs($this->user)->postJson("/api/cultures/{$japan->id}/start")->assertOk();

        $this->actingAs($this->user)
            ->postJson("/api/cultures/{$korea->id}/start")
            ->assertStatus(403)
            ->assertJsonPath('code', 'ACTIVE_CULTURE_NOT_COMPLETED');
    }

    public function test_other_cultures_remain_previewable(): void
    {
        $korea = $this->country('South Korea');
        $this->journey($korea, 1);

        // Browsing country info is never blocked by the active-culture rule.
        $this->getJson("/api/countries/{$korea->slug}")->assertOk();
        $this->getJson('/api/countries')->assertOk();
    }

    public function test_completing_all_required_journeys_completes_culture_path(): void
    {
        $japan = $this->country('Japan');
        $j1 = $this->journey($japan, 1);
        $j2 = $this->journey($japan, 2);

        $this->actingAs($this->user)->postJson("/api/cultures/{$japan->id}/start")->assertOk();

        $this->completeJourney($j1);
        $this->completeJourney($j2);

        $response = $this->actingAs($this->user)->getJson('/api/me/culture-path')->assertOk();

        $this->assertTrue($response->json('data.activeCulture.progress.completed'));
        $this->assertSame(2, $response->json('data.activeCulture.progress.journeysCompleted'));
        $this->assertTrue($response->json('data.activeCulture.canChooseNextCulture'));
    }

    public function test_optional_journey_does_not_block_culture_completion(): void
    {
        $japan = $this->country('Japan');
        $j1 = $this->journey($japan, 1);
        $optional = $this->journey($japan, 2);
        $optional->update(['is_required' => false]);

        // Mark the optional journey via `is_required`; completing only the
        // required journeys must still complete the culture path.
        $service = app(ProgressionService::class);
        $service->startCulture($this->user, $japan);
        $this->completeJourney($j1);

        $progress = $service->culturePathProgress($this->user, $japan);
        $this->assertTrue($progress['completed'], 'Optional trailing journey should not block completion');
    }

    public function test_cancelling_active_culture_preserves_progress_and_allows_another(): void
    {
        $japan = $this->country('Japan');
        $korea = $this->country('South Korea');
        $japanJourney = $this->journey($japan, 1);
        $this->journey($korea, 1);

        $this->actingAs($this->user)->postJson("/api/cultures/{$japan->id}/start")->assertOk();

        $lesson = Lesson::create([
            'journey_id' => $japanJourney->id, 'title' => 'M', 'order' => 1,
            'is_published' => true, 'is_required' => true,
        ]);
        app(ProgressService::class)->completeLesson($this->user, $lesson);

        $this->actingAs($this->user)
            ->deleteJson('/api/cultures/active')
            ->assertOk()
            ->assertJsonPath('data.cancelled', true)
            ->assertJsonPath('data.previousCulture.id', $japan->id);

        $this->assertNull($this->user->profile()->firstOrFail()->active_country_id);
        $this->assertSame(1, UserJourneyProgress::where('user_id', $this->user->id)
            ->where('journey_id', $japanJourney->id)
            ->count());

        // The cancelled culture is no longer a gate for starting another one.
        $this->actingAs($this->user)
            ->postJson("/api/cultures/{$korea->id}/start")
            ->assertOk();
    }

    public function test_stopping_a_journey_pauses_it_and_preserves_progress(): void
    {
        $japan = $this->country('Japan');
        $korea = $this->country('South Korea');
        $japanJourney = $this->journey($japan, 1);
        $this->journey($korea, 1);

        $this->actingAs($this->user)->postJson("/api/cultures/{$japan->id}/start")->assertOk();

        $lesson = Lesson::create([
            'journey_id' => $japanJourney->id, 'title' => 'M', 'order' => 1,
            'is_published' => true, 'is_required' => true,
        ]);
        app(ProgressService::class)->completeLesson($this->user, $lesson);

        $this->actingAs($this->user)
            ->deleteJson("/api/journeys/{$japanJourney->id}/stop")
            ->assertOk()
            ->assertJsonPath('data.stopped', true)
            ->assertJsonPath('data.status', UserJourneyProgress::STATUS_PAUSED)
            ->assertJsonPath('data.activeCultureCleared', true);

        $progress = UserJourneyProgress::where('user_id', $this->user->id)
            ->where('journey_id', $japanJourney->id)
            ->firstOrFail();

        $this->assertSame(UserJourneyProgress::STATUS_PAUSED, $progress->status);
        $this->assertNotNull($progress->started_at);
        $this->assertSame(1, UserLessonProgress::where('user_id', $this->user->id)
            ->where('lesson_id', $lesson->id)
            ->whereNotNull('completed_at')
            ->count());
        $this->assertNull($this->user->profile()->firstOrFail()->active_country_id);

        // A stopped journey does not block a new culture.
        $this->actingAs($this->user)
            ->postJson("/api/cultures/{$korea->id}/start")
            ->assertOk();

        // Opening the journey again resumes it without losing the old progress.
        app(ProgressionService::class)->touchJourney($this->user, $japanJourney->id);
        $this->assertSame(
            UserJourneyProgress::STATUS_IN_PROGRESS,
            $progress->fresh()->status
        );
    }

    public function test_cancelling_when_no_culture_is_active_is_safe(): void
    {
        $this->actingAs($this->user)
            ->deleteJson('/api/cultures/active')
            ->assertOk()
            ->assertJsonPath('data.cancelled', true)
            ->assertJsonPath('data.previousCulture', null);
    }

    public function test_completion_allows_selection_of_next_culture_and_keeps_history(): void
    {
        $japan = $this->country('Japan');
        $korea = $this->country('South Korea');
        $j1 = $this->journey($japan, 1);
        $this->journey($korea, 1);

        $this->actingAs($this->user)->postJson("/api/cultures/{$japan->id}/start")->assertOk();
        $this->completeJourney($j1);

        // Japan completed ⇒ Korea can now be started.
        $this->actingAs($this->user)
            ->postJson("/api/cultures/{$korea->id}/start")
            ->assertOk();

        // Previous progress on Japan is preserved.
        $this->assertSame(1, UserJourneyProgress::where('user_id', $this->user->id)
            ->where('journey_id', $j1->id)
            ->where('status', UserJourneyProgress::STATUS_COMPLETED)
            ->count());
    }
}
