<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\PassportStamp;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\Scenario;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use App\Models\XpTransaction;
use App\Services\PassportService;
use App\Services\ProgressionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PassportTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
        $this->user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);
    }

    private function country(string $name = 'Japan'): Country
    {
        return Country::create([
            'name' => $name, 'slug' => strtolower(str_replace(' ', '-', $name)),
            'flag_emoji' => '🏳️', 'introduction' => 'Intro', 'is_published' => true,
        ]);
    }

    private function journey(Country $country, int $order = 1): Journey
    {
        $category = Category::firstOrCreate(['slug' => 'greetings'], ['name' => 'Greetings', 'description' => 'D']);

        return Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => "Journey {$order}", 'slug' => "journey-{$country->id}-{$order}",
            'description' => 'D', 'difficulty' => 'beginner', 'sort_order' => $order,
            'is_published' => true, 'is_required' => true, 'xp_reward' => 50,
        ]);
    }

    private function evidence(Journey $journey, bool $passed = true, string $date = '2026-09-10 12:00:00'): array
    {
        $lesson = Lesson::create([
            'journey_id' => $journey->id, 'title' => 'Material', 'order' => 1,
            'is_required' => true, 'is_published' => true,
        ]);
        UserLessonProgress::create(['user_id' => $this->user->id, 'lesson_id' => $lesson->id, 'completed_at' => $date]);
        UserJourneyProgress::create([
            'user_id' => $this->user->id, 'journey_id' => $journey->id,
            'status' => 'in_progress', 'started_at' => $date, 'practice_completed_at' => $date,
        ]);
        $scenario = Scenario::create(['journey_id' => $journey->id, 'title' => 'Mission', 'is_published' => true]);
        $mission = UserScenarioAttempt::create([
            'user_id' => $this->user->id, 'scenario_id' => $scenario->id,
            'started_at' => $date, 'completed_at' => $date, 'is_completed' => true,
        ]);
        $quiz = Quiz::create(['journey_id' => $journey->id, 'title' => 'Quiz', 'is_published' => true]);
        $attempt = QuizAttempt::create([
            'user_id' => $this->user->id, 'quiz_id' => $quiz->id,
            'started_at' => $date, 'completed_at' => $date, 'score' => $passed ? 1 : 0,
            'total' => 1, 'is_passed' => $passed,
        ]);

        return [$lesson, $mission, $attempt];
    }

    public function test_opening_passport_and_starting_culture_do_not_earn_stamp(): void
    {
        $country = $this->country();
        $this->journey($country);
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.summary.culturesExplored', 0)
            ->assertJsonPath('data.countries.0.status', 'not_started')
            ->assertJsonPath('data.countries.0.stamp', null);
        $this->postJson("/api/cultures/{$country->id}/start")->assertOk();
        $this->user->unsetRelation('profile');
        $this->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.countries.0.status', 'in_progress')
            ->assertJsonPath('data.countries.0.isActive', true)
            ->assertJsonPath('data.summary.culturePathsCompleted', 0);
        $this->assertDatabaseCount('passport_stamps', 0);
    }

    public function test_stamp_requires_all_stages_of_all_required_journeys_and_is_idempotent_without_extra_xp(): void
    {
        $this->travelTo(now()->setDate(2026, 10, 18)->startOfDay());
        $country = $this->country();
        $first = $this->journey($country);
        $second = $this->journey($country, 2);
        $optional = $this->journey($country, 3);
        $optional->update(['is_required' => false]);
        $this->evidence($first);
        [, , $quiz] = $this->evidence($second, false);
        $engine = app(ProgressionService::class);
        $this->assertTrue($engine->refreshJourneyCompletion($this->user, $first));
        $this->assertFalse($engine->refreshJourneyCompletion($this->user, $second));
        $this->assertDatabaseCount('passport_stamps', 0);
        $quiz->update(['is_passed' => true, 'score' => 1]);
        $this->assertTrue($engine->refreshJourneyCompletion($this->user, $second));
        $stamp = PassportStamp::sole();
        $this->assertTrue($stamp->earned_at->equalTo(now()));
        $this->assertFalse($engine->refreshJourneyCompletion($this->user, $second));
        $this->assertDatabaseCount('passport_stamps', 1);
        $this->assertSame(100, (int) XpTransaction::where('user_id', $this->user->id)->sum('amount'));
        $this->assertDatabaseCount('xp_transactions', 2);
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.summary.journeysCompleted', 2)
            ->assertJsonPath('data.summary.materialsCompleted', 2)
            ->assertJsonPath('data.summary.missionsCompleted', 2)
            ->assertJsonPath('data.summary.quizzesPassed', 2)
            ->assertJsonPath('data.summary.totalXp', 100)
            ->assertJsonPath('data.countries.0.progress.journeysTotal', 2)
            ->assertJsonPath('data.countries.0.progress.completed', true);
    }

    public function test_every_stage_is_required_before_a_stamp_can_be_earned(): void
    {
        $country = $this->country();
        $journey = $this->journey($country);
        [$lesson, $mission, $quiz] = $this->evidence($journey);
        $engine = app(ProgressionService::class);

        UserLessonProgress::where('lesson_id', $lesson->id)->update(['completed_at' => null]);
        $this->assertFalse($engine->refreshJourneyCompletion($this->user, $journey));
        $this->assertDatabaseCount('passport_stamps', 0);
        UserLessonProgress::where('lesson_id', $lesson->id)->update(['completed_at' => now()]);
        UserJourneyProgress::where('journey_id', $journey->id)->update(['practice_completed_at' => null]);
        $this->assertFalse($engine->refreshJourneyCompletion($this->user, $journey));
        $this->assertDatabaseCount('passport_stamps', 0);
        UserJourneyProgress::where('journey_id', $journey->id)->update(['practice_completed_at' => now()]);
        $mission->update(['is_completed' => false]);
        $this->assertFalse($engine->refreshJourneyCompletion($this->user, $journey));
        $this->assertDatabaseCount('passport_stamps', 0);
        $mission->update(['is_completed' => true]);
        $quiz->update(['is_passed' => false]);
        $this->assertFalse($engine->refreshJourneyCompletion($this->user, $journey));
        $this->assertDatabaseCount('passport_stamps', 0);
        $quiz->update(['is_passed' => true]);
        $this->assertTrue($engine->refreshJourneyCompletion($this->user, $journey));
        $this->assertDatabaseCount('passport_stamps', 1);
    }

    public static function undatedStages(): array
    {
        return ['mission' => ['mission'], 'quiz' => ['quiz']];
    }

    #[DataProvider('undatedStages')]
    public function test_live_award_and_reconciliation_reject_undated_flags_in_another_required_journey(string $stage): void
    {
        $this->travelTo(now()->setDate(2026, 10, 18)->startOfDay());
        $country = $this->country();
        $legacy = $this->journey($country);
        $current = $this->journey($country, 2);
        [, $mission, $quiz] = $this->evidence($legacy);
        $this->evidence($current);
        UserJourneyProgress::where('journey_id', $legacy->id)->update([
            'status' => 'completed', 'completed_at' => '2026-09-11 12:00:00',
        ]);
        $undated = $stage === 'mission' ? $mission : $quiz;
        $undated->update(['completed_at' => null]);
        $engine = app(ProgressionService::class);

        $this->assertFalse($engine->stageAccess($this->user, $legacy)['journeyCompleted']);
        $this->assertTrue($engine->refreshJourneyCompletion($this->user, $current));
        app(PassportService::class)->awardForCompletion($this->user, $country);
        $this->assertDatabaseCount('passport_stamps', 0);
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.countries.0.progress.completed', false)
            ->assertJsonPath('data.countries.0.stamp', null);
        $this->assertDatabaseCount('passport_stamps', 0);
        $this->assertNull($undated->fresh()->completed_at);

        $undated->update(['completed_at' => '2026-09-12 13:00:00']);
        $this->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.countries.0.stamp.earnedAt', '2026-10-18T00:00:00+00:00');
        $this->assertDatabaseCount('passport_stamps', 1);
        $this->assertDatabaseCount('xp_transactions', 1);
    }

    public function test_live_award_does_not_stamp_a_withdrawn_country(): void
    {
        $country = $this->country();
        $journey = $this->journey($country);
        $this->evidence($journey);
        $country->update(['is_published' => false]);

        app(PassportService::class)->awardForCompletion($this->user, $country);

        $this->assertDatabaseCount('passport_stamps', 0);
    }

    public function test_empty_path_never_earns_a_stamp_and_unstarted_countries_are_included(): void
    {
        $this->country();
        $other = $this->country('France');
        $this->journey($other);
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonCount(2, 'data.countries')
            ->assertJsonPath('data.countries.0.progress.completed', false)
            ->assertJsonPath('data.countries.0.progress.journeysTotal', 0)
            ->assertJsonPath('data.countries.1.status', 'not_started')
            ->assertJsonPath('data.countries.1.progress.journeysTotal', 1);
        $this->assertDatabaseCount('passport_stamps', 0);
    }

    public function test_earned_stamp_survives_active_country_and_required_content_changes(): void
    {
        $country = $this->country();
        $journey = $this->journey($country);
        $this->evidence($journey);
        app(ProgressionService::class)->refreshJourneyCompletion($this->user, $journey);
        $earned = PassportStamp::sole()->earned_at->toIso8601String();
        $next = $this->country('South Korea');
        $this->journey($next);
        app(ProgressionService::class)->startCulture($this->user, $next);
        $this->journey($country, 2);
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.summary.culturePathsCompleted', 1)
            ->assertJsonPath('data.countries.0.stamp.earnedAt', $earned)
            ->assertJsonPath('data.countries.0.progress.completed', false)
            ->assertJsonPath('data.countries.0.progress.percent', 50)
            ->assertJsonPath('data.countries.0.isActive', false);
        $country->update(['is_published' => false]);
        $this->getJson('/api/me/passport')->assertOk()->assertJsonPath('data.countries.0.stamp.earnedAt', $earned);
    }

    public function test_summary_counts_only_finished_materials_and_distinct_missions_and_quizzes(): void
    {
        $country = $this->country();
        $journey = $this->journey($country);
        [, $mission, $quiz] = $this->evidence($journey);
        $mission->replicate()->save();
        $quiz->replicate()->save();
        $unfinished = Lesson::create(['journey_id' => $journey->id, 'title' => 'Started', 'order' => 2, 'is_published' => true]);
        UserLessonProgress::create(['user_id' => $this->user->id, 'lesson_id' => $unfinished->id, 'started_at' => now(), 'completed_at' => null]);
        XpTransaction::create(['user_id' => $this->user->id, 'amount' => 27, 'reason' => 'test']);
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.summary', [
                'culturesExplored' => 1, 'culturePathsCompleted' => 0, 'journeysCompleted' => 0,
                'materialsCompleted' => 1, 'missionsCompleted' => 1, 'quizzesPassed' => 1, 'totalXp' => 27,
            ])->assertJsonPath('data.countries.0.counts.materialsCompleted', 1)
            ->assertJsonPath('data.countries.0.counts.missionsCompleted', 1)
            ->assertJsonPath('data.countries.0.counts.quizzesPassed', 1)
            ->assertJsonPath('data.countries.0.reviewUrl', '/explore/japan');
    }

    public function test_historical_reconciliation_uses_latest_verified_evidence_not_now(): void
    {
        $this->travelTo(now()->setDate(2026, 10, 18));
        $country = $this->country();
        $journey = $this->journey($country);
        [, $mission] = $this->evidence($journey);
        $mission->update(['completed_at' => '2026-09-12 13:00:00']);
        UserJourneyProgress::where('user_id', $this->user->id)->update(['status' => 'completed', 'completed_at' => '2026-09-11 12:00:00']);
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.countries.0.stamp.earnedAt', '2026-09-12T13:00:00+00:00');
        $this->getJson('/api/me/passport')->assertOk();
        $this->assertDatabaseCount('passport_stamps', 1);
        $this->assertDatabaseCount('xp_transactions', 0);
    }

    public function test_stale_completed_status_or_missing_dated_evidence_never_reconciles(): void
    {
        $country = $this->country();
        $journey = $this->journey($country);
        [$lesson, , $quiz] = $this->evidence($journey);
        UserJourneyProgress::where('user_id', $this->user->id)->update(['status' => 'completed', 'completed_at' => '2026-09-11 12:00:00']);
        UserLessonProgress::where('lesson_id', $lesson->id)->update(['completed_at' => null]);
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()->assertJsonPath('data.countries.0.stamp', null);
        UserLessonProgress::where('lesson_id', $lesson->id)->update(['completed_at' => '2026-09-10 12:00:00']);
        $quiz->update(['completed_at' => null]);
        $this->getJson('/api/me/passport')->assertOk()->assertJsonPath('data.countries.0.stamp', null);
        $this->assertDatabaseCount('passport_stamps', 0);
    }

    public function test_reconciliation_requires_stored_completed_status_and_retries_never_use_now(): void
    {
        $this->travelTo(now()->setDate(2026, 10, 18));
        $country = $this->country();
        $journey = $this->journey($country);
        $this->evidence($journey);
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.countries.0.progress.completed', true)
            ->assertJsonPath('data.countries.0.stamp', null);
        UserJourneyProgress::where('user_id', $this->user->id)->update(['status' => 'completed', 'completed_at' => '2026-09-11 12:00:00']);
        $this->assertFalse(app(ProgressionService::class)->refreshJourneyCompletion($this->user, $journey));
        $this->assertDatabaseCount('passport_stamps', 0);
        $this->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.countries.0.stamp.earnedAt', '2026-09-11T12:00:00+00:00');
    }

    public function test_admin_must_unpublish_a_country_with_earned_stamps_instead_of_deleting_it(): void
    {
        $country = $this->country();
        PassportStamp::create(['user_id' => $this->user->id, 'country_id' => $country->id, 'earned_at' => now()]);
        $this->actingAs(User::factory()->create(['role' => 'admin']))
            ->deleteJson('/api/admin/countries/'.$country->id)->assertStatus(409);
        $this->assertDatabaseHas('countries', ['id' => $country->id]);
        $this->assertDatabaseCount('passport_stamps', 1);
    }

    public function test_authentication_and_account_isolation(): void
    {
        $this->getJson('/api/me/passport')->assertUnauthorized();
        $country = $this->country();
        $journey = $this->journey($country);
        $this->evidence($journey);
        app(ProgressionService::class)->refreshJourneyCompletion($this->user, $journey);
        $other = User::factory()->create();
        $this->actingAs($other)->getJson('/api/me/passport?user_id='.$this->user->id)->assertOk()
            ->assertJsonPath('data.summary.culturesExplored', 0)
            ->assertJsonPath('data.summary.totalXp', 0)
            ->assertJsonPath('data.summary.culturePathsCompleted', 0)
            ->assertJsonPath('data.countries.0.stamp', null)
            ->assertJsonPath('data.countries.0.counts.materialsCompleted', 0);
    }
}
